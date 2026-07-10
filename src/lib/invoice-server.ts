import { prisma } from "./db";

export async function generateInvoiceNumber(): Promise<string> {
  const settings = await prisma.businessSetting.findUnique({
    where: { id: "default" },
  });

  if (!settings) {
    return "INV-000001";
  }

  const prefix = settings.invoicePrefix || "INV";
  const nextNum = settings.invoiceNextNumber || 1;
  const padded = String(nextNum).padStart(6, "0");

  return `${prefix}-${padded}`;
}

export async function incrementInvoiceNumber(): Promise<void> {
  await prisma.businessSetting.update({
    where: { id: "default" },
    data: { invoiceNextNumber: { increment: 1 } },
  });
}
