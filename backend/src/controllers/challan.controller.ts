import { PrismaClient } from "@prisma/client";
import { AuthRequest } from "../middlewares/auth.middleware";
import { generateInvoicePDF } from "../utils/pdf.util";
import { Response } from "express";

const prisma = new PrismaClient();

export const createChallan = async (req: AuthRequest, res: Response) => {
  const { customerId, products, status } = req.body;
  try {
    const result = await prisma.$transaction(async (tx) => {
      let totalQuantity = 0;
      const itemsData = [];

      for (const item of products) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product) throw new Error(`Product ID ${item.productId} not found`);

        if (status === "CONFIRMED" && product.currentStock < item.quantity) {
          throw new Error(`Insufficient stock for ${product.productName}. Available: ${product.currentStock}`);
        }

        if (status === "CONFIRMED") {
          await tx.product.update({
            where: { id: product.id },
            data: { currentStock: product.currentStock - item.quantity },
          });

          await tx.stockMovement.create({
            data: {
              productId: product.id,
              quantityChanged: item.quantity,
              movementType: "OUT",
              reason: "Sales Challan Generation",
              createdById: req.user.id,
            },
          });
        }

        itemsData.push({
          productId: product.id,
          productName: product.productName,
          sku: product.sku,
          unitPrice: product.unitPrice,
          quantity: item.quantity,
        });
        totalQuantity += item.quantity;
      }

      const challan = await tx.challan.create({
        data: {
          challanNumber: `CHL-${Date.now()}`,
          customerId,
          status,
          createdById: req.user.id,
          totalQuantity,
          items: { create: itemsData },
        },
        include: { items: true },
      });
      return challan;
    });

    res.status(201).json({ message: "Challan created successfully", data: result });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const exportChallanPDF = async (req: AuthRequest, res: Response) => {
  const challan = await prisma.challan.findUnique({
    where: { id: Number(req.params.id) },
    include: { items: true, customer: true }
  });
  if (!challan) return res.status(404).json({ error: "Challan not found" });
  generateInvoicePDF(challan, res);
};