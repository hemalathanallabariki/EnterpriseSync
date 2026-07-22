import PDFDocument from "pdfkit";

export const generateInvoicePDF = (challan: any, res: any) => {
  const doc = new PDFDocument();
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=Invoice-${challan.challanNumber}.pdf`);
  doc.pipe(res);

  doc.fontSize(20).text("TAX INVOICE / CHALLAN", { align: "center" }).moveDown();
  doc.fontSize(12).text(`Challan Number: ${challan.challanNumber}`);
  doc.text(`Date: ${new Date(challan.createdDate).toLocaleDateString()}`);
  doc.text(`Status: ${challan.status}`).moveDown();
  
  doc.text(`Customer: ${challan.customer.customerName}`);
  doc.text(`Business: ${challan.customer.businessName}`);
  doc.text(`GST: ${challan.customer.gstNumber || "N/A"}`).moveDown();

  doc.text("Items:", { underline: true }).moveDown(0.5);
  let total = 0;

  challan.items.forEach((item: any) => {
    const lineTotal = item.quantity * item.unitPrice;
    total += lineTotal;
    doc.text(`${item.productName} (SKU: ${item.sku}) - Qty: ${item.quantity} x $${item.unitPrice} = $${lineTotal}`);
  });

  doc.moveDown().text(`Total Items: ${challan.totalQuantity}`);
  doc.text(`Grand Total: $${total}`, { bold: true });
  doc.end();
};