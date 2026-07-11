import jsPDF from "jspdf";
import "jspdf-autotable";

interface InvoiceData {
  invoiceNumber: string;
  customerName: string;
  customerPhone: string;
  createdAt: string | Date;
  items: Array<{
    productName: string;
    quantity: number;
    price: number;
    discountAmount: number;
    total: number;
    fabric?: string;
    color?: string;
    designNumber?: string;
    category?: string;
  }>;
  subtotal: number;
  discountTotal: number;
  taxRate: number;
  taxAmount: number;
  couponDiscount: number;
  grandTotal: number;
  amountPaid?: number;
  balanceAmount?: number;
  paymentMethod: string;
  notes: string | null;
}

interface BusinessData {
  businessName: string;
  address: string;
  phone: string;
  email: string;
  gstNumber: string;
  logoUrl: string;
}

export function generatePDF(
  invoice: InvoiceData,
  business: BusinessData
): jsPDF {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  // Brand Colors
  const violet = [139, 92, 246] as [number, number, number];
  const pink = [236, 72, 153] as [number, number, number];
  const dark = [31, 41, 55] as [number, number, number];
  const gray = [107, 114, 128] as [number, number, number];
  const lightBg = [249, 245, 255] as [number, number, number];

  // ======== HEADER ========
  // Top decorative line
  doc.setDrawColor(violet[0], violet[1], violet[2]);
  doc.setLineWidth(1.5);
  doc.line(margin, 10, pageWidth - margin, 10);

  // Brand section — VIBHASHI Logo
  const logoCenter = pageWidth / 2;
  const logoVY = 24;

  // Calculate total "VIBHASHI" width to center it
  doc.setFontSize(18);
  doc.setFont("helvetica", "bolditalic");
  const vW = doc.getTextWidth("V");
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  const ibhashi = "IBHASHI";
  const fixedAdvance = 6;
  const ibhashiTotalWidth = ibhashi.length * fixedAdvance;
  const totalLogoWidth = vW + ibhashiTotalWidth;
  const logoStartX = logoCenter - totalLogoWidth / 2;

  // Large "V" (calligraphic style)
  doc.setFontSize(18);
  doc.setFont("helvetica", "bolditalic");
  doc.setTextColor(violet[0], violet[1], violet[2]);
  doc.text("V", logoStartX, logoVY);

  // "IBHASHI" with fixed letter spacing
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  let currentX = logoStartX + vW;
  for (let i = 0; i < ibhashi.length; i++) {
    doc.text(ibhashi[i], currentX, logoVY);
    currentX += fixedAdvance;
  }

  // Tagline: GRACE IN EVERY DRAPE with thin lines
  const taglineY = logoVY + 7;
  const tagline = "GRACE IN EVERY DRAPE";
  doc.setFontSize(6);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(gray[0], gray[1], gray[2]);
  const taglineWidth = doc.getTextWidth(tagline);
  const lineLength = 10;
  const taglineStartX = logoCenter - taglineWidth / 2;
  const lineStartX = taglineStartX - lineLength - 4;
  const lineEndX = taglineStartX + taglineWidth + 4;
  doc.setDrawColor(gray[0], gray[1], gray[2]);
  doc.setLineWidth(0.2);
  doc.line(lineStartX, taglineY, lineStartX + lineLength, taglineY);
  doc.text(tagline, logoCenter, taglineY, { align: "center" });
  doc.line(lineEndX, taglineY, lineEndX + lineLength, taglineY);

  // Business address & contact below logo
  const bizInfoY = taglineY + 8;
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(gray[0], gray[1], gray[2]);
  if (business.address) {
    doc.text(business.address, pageWidth / 2, bizInfoY, { align: "center" });
  }
  const contactParts: string[] = [];
  if (business.phone) contactParts.push(`Tel: ${business.phone}`);
  if (business.email) contactParts.push(`Email: ${business.email}`);
  if (contactParts.length > 0) {
    doc.text(contactParts.join(" | "), pageWidth / 2, bizInfoY + 6, { align: "center" });
  }
  if (business.gstNumber) {
    doc.text(`GSTIN: ${business.gstNumber}`, pageWidth / 2, bizInfoY + 12, { align: "center" });
  }

  // Separator
  doc.setDrawColor(220, 210, 240);
  doc.setLineWidth(0.3);
  doc.line(margin, bizInfoY + 16, pageWidth - margin, bizInfoY + 16);

  // ======== INVOICE TITLE ========
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(dark[0], dark[1], dark[2]);
  doc.text("TAX INVOICE", pageWidth / 2, bizInfoY + 25, { align: "center" });

  // ======== INVOICE INFO & CUSTOMER ========
  const infoY = bizInfoY + 33;

  // Left side - Invoice details
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(gray[0], gray[1], gray[2]);
  doc.text("Invoice Number", margin, infoY);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(dark[0], dark[1], dark[2]);
  doc.setFontSize(10);
  doc.text(invoice.invoiceNumber, margin, infoY + 5);

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(gray[0], gray[1], gray[2]);
  doc.text("Date", margin, infoY + 14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(dark[0], dark[1], dark[2]);
  doc.setFontSize(9);
  doc.text(
    new Date(invoice.createdAt).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    margin,
    infoY + 19
  );

  // Right side - Customer details
  const rightCol = pageWidth - margin - 70;
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(violet[0], violet[1], violet[2]);
  doc.text("BILL TO", rightCol, infoY);

  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(dark[0], dark[1], dark[2]);
  doc.text(invoice.customerName || "Walk-in Customer", rightCol, infoY + 6);

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(gray[0], gray[1], gray[2]);
  if (invoice.customerPhone) {
    doc.text(`Phone: ${invoice.customerPhone}`, rightCol, infoY + 12);
  }

  // ======== ITEMS TABLE ========
  const tableHead = [["#", "Product Details", "Qty", "Price", "Disc", "Amount"]];
  const tableBody = invoice.items.map((item, index) => {
    const details = [item.productName];
    const attrs = [item.fabric, item.color, item.designNumber ? `#${item.designNumber}` : ""].filter(Boolean);
    if (attrs.length > 0) details.push(attrs.join(" | "));
    return [
      (index + 1).toString(),
      details.join("\n"),
      item.quantity.toString(),
      `\u20B9${Number(item.price).toFixed(2)}`,
      item.discountAmount > 0 ? `\u20B9${Number(item.discountAmount).toFixed(2)}` : "-",
      `\u20B9${Number(item.total).toFixed(2)}`,
    ] as string[];
  });

  (doc as any).autoTable({
    startY: infoY + 28,
    head: tableHead,
    body: tableBody,
    theme: "grid",
    headStyles: {
      fillColor: violet,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8,
      halign: "center",
    },
    bodyStyles: {
      fontSize: 8,
      textColor: dark,
    },
    alternateRowStyles: {
      fillColor: lightBg,
    },
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      1: { cellWidth: 70 },
      2: { cellWidth: 14, halign: "center" },
      3: { cellWidth: 24, halign: "right" },
      4: { cellWidth: 20, halign: "right" },
      5: { cellWidth: 24, halign: "right" },
    },
    margin: { left: margin, right: margin },
  });

  // ======== TOTALS ========
  const finalY = (doc as any).lastAutoTable.finalY + 8;
  const totalsX = pageWidth - margin - 75;

  const totals = [
    { label: "Subtotal", value: `\u20B9${Number(invoice.subtotal).toFixed(2)}`, bold: false },
    ...(Number(invoice.discountTotal) > 0
      ? [{ label: "Discount", value: `-\u20B9${Number(invoice.discountTotal).toFixed(2)}`, bold: false }]
      : []),
    ...(Number(invoice.couponDiscount) > 0
      ? [{ label: "Coupon Discount", value: `-\u20B9${Number(invoice.couponDiscount).toFixed(2)}`, bold: false }]
      : []),
    ...(Number(invoice.taxAmount) > 0
      ? [{ label: `GST (${invoice.taxRate}%)`, value: `\u20B9${Number(invoice.taxAmount).toFixed(2)}`, bold: false }]
      : []),
    { label: "Grand Total", value: `\u20B9${Number(invoice.grandTotal).toFixed(2)}`, bold: true },
    ...(Number(invoice.amountPaid) > 0
      ? [{ label: "Paid", value: `\u20B9${Number(invoice.amountPaid).toFixed(2)}`, bold: false }]
      : []),
    ...(Number(invoice.balanceAmount) > 0
      ? [{ label: "Balance Due", value: `\u20B9${Number(invoice.balanceAmount).toFixed(2)}`, bold: true }]
      : []),
  ];

  totals.forEach((item, index) => {
    const y = finalY + index * 7;
    if (item.bold) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(violet[0], violet[1], violet[2]);
    } else {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(dark[0], dark[1], dark[2]);
    }
    doc.text(item.label, totalsX, y);
    doc.text(item.value, pageWidth - margin, y, { align: "right" });
  });

  // ======== PAYMENT INFO ========
  const paymentY = finalY + totals.length * 7 + 10;
  doc.setDrawColor(220, 210, 240);
  doc.setLineWidth(0.3);
  doc.line(margin, paymentY - 3, pageWidth - margin, paymentY - 3);

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(gray[0], gray[1], gray[2]);
  doc.text(`Payment Method: ${invoice.paymentMethod.toUpperCase()}`, margin, paymentY + 3);
  if (invoice.notes) {
    doc.text(`Notes: ${invoice.notes}`, margin, paymentY + 9);
  }

  // ======== FOOTER ========
  const footerY = Math.max(paymentY + 20, pageHeight - 55);

  // Thank you message
  doc.setFontSize(12);
  doc.setFont("helvetica", "italic");
  doc.setTextColor(violet[0], violet[1], violet[2]);
  doc.text("✨ Thank you for your purchase! ✨", pageWidth / 2, footerY, { align: "center" });

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(gray[0], gray[1], gray[2]);
  doc.text(`Visit Again - ${business.businessName || "Vibhashi Boutique"}`, pageWidth / 2, footerY + 7, { align: "center" });

  // Return policy
  doc.setFontSize(7);
  doc.setTextColor(156, 163, 175);
  doc.text("Returns & Exchange: Items may be exchanged within 7 days with original bill. Items must be unused with tags intact.", pageWidth / 2, footerY + 15, { align: "center" });

  // Signature line
  const sigY = footerY + 22;
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.5);
  doc.line(pageWidth - margin - 40, sigY, pageWidth - margin, sigY);
  doc.setFontSize(8);
  doc.setTextColor(gray[0], gray[1], gray[2]);
  doc.text("Authorized Signature", pageWidth - margin, sigY + 4, { align: "right" });

  // Bottom decorative line
  doc.setDrawColor(violet[0], violet[1], violet[2]);
  doc.setLineWidth(0.5);
  const bottomY = sigY + 12;
  doc.line(margin, bottomY, pageWidth - margin, bottomY);

  // Invoice number at bottom
  doc.setFontSize(6);
  doc.setTextColor(200, 200, 200);
  doc.text(`#${invoice.invoiceNumber} | Generated on ${new Date().toLocaleString("en-IN")}`, pageWidth / 2, bottomY + 5, { align: "center" });

  return doc;
}
