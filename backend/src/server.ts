import express from "express";
import cors from "cors";
import multer from "multer";
import { PrismaClient } from "@prisma/client";
import { authenticate, authorize } from "./middlewares/auth.middleware";
import { createChallan, exportChallanPDF } from "./controllers/challan.controller";
import { uploadToS3 } from "./utils/s3.util";
import jwt from "jsonwebtoken";

const app = express();
const prisma = new PrismaClient();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json());

// === AUTHENTICATION API ===
app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  // (In production, use bcrypt.compare(password, user.password))
  if (!user || password !== user.password) return res.status(401).json({ error: "Invalid credentials" });
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET!, { expiresIn: "1d" });
  res.json({ token, role: user.role });
});

// === CUSTOMER CRM APIs ===
app.get("/customers", authenticate, async (req, res) => {
  const { page = 1, limit = 10, search = "" } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const where = { customerName: { contains: String(search), mode: "insensitive" as const } };
  
  const [data, total] = await Promise.all([
    prisma.customer.findMany({ where, skip, take: Number(limit) }),
    prisma.customer.count({ where })
  ]);
  res.json({ data, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
});

app.post("/customers", authenticate, async (req, res) => {
  const customer = await prisma.customer.create({ data: req.body });
  res.status(201).json(customer);
});

// === PRODUCT & INVENTORY APIs ===
app.get("/products", authenticate, async (req, res) => {
  const products = await prisma.product.findMany();
  res.json(products);
});

app.post("/products", authenticate, authorize(["ADMIN", "WAREHOUSE"]), async (req, res) => {
  const product = await prisma.product.create({ data: req.body });
  res.status(201).json(product);
});

app.post("/products/:id/image", authenticate, upload.single("image"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  try {
    const imageUrl = await uploadToS3(req.file);
    const product = await prisma.product.update({
      where: { id: Number(req.params.id) },
      data: { imageUrl }
    });
    res.json(product);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.get("/inventory/movements", authenticate, async (req, res) => {
  const movements = await prisma.stockMovement.findMany({
    include: { product: true, createdBy: { select: { email: true } } },
    orderBy: { timestamp: 'desc' }
  });
  res.json(movements);
});

// === SALES CHALLAN APIs ===
app.post("/challans", authenticate, authorize(["ADMIN", "SALES"]), createChallan);
app.get("/challans/:id/pdf", authenticate, exportChallanPDF);

app.use((err: any, req: any, res: any, next: any) => {
  res.status(500).json({ error: err.message || "Internal Server Error" });
});

app.listen(process.env.PORT, () => console.log(`Server running on port ${process.env.PORT}`));