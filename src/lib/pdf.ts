import PDFDocument from "pdfkit";
import { formatMinorCurrency } from "./money";

export interface PdfFinancialDocument {
  kind: "INVOICE" | "QUOTATION";
  documentNumber: string;
  status: string;
  issueDate: string;
  dueOrValidDate: string;
  currency: string;
  businessName: string;
  businessEmail: string;
  businessAddress?: string;
  clientName: string;
  clientCompany?: string;
  clientEmail: string;
  clientAddress?: string;
  projectTitle?: string;
  items: Array<{
    description: string;
    quantity: number;
    unitPriceMinor: number;
    lineTotalMinor: number;
  }>;
  subtotalMinor: number;
  discountMinor: number;
  taxMinor: number;
  totalMinor: number;
  amountPaidMinor?: number;
  balanceMinor?: number;
  notes?: string;
  terms?: string;
  paymentInstructions?: string;
}

/**
 * Lightweight, pure-Node PDFKit generator — 100% compatible with Vercel serverless functions
 * (requires zero headless Chrome / Puppeteer binary).
 */
export async function generateFinancialPdfBuffer(data: PdfFinancialDocument): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Header
    doc.fillColor("#080808").fontSize(20).font("Helvetica-Bold").text(data.businessName, 50, 50);
    doc.fillColor("#52525b").fontSize(10).font("Helvetica").text(data.businessEmail, 50, 76);
    if (data.businessAddress) doc.text(data.businessAddress, 50, 90);

    doc.fillColor("#080808").fontSize(22).font("Helvetica-Bold").text(data.kind, 350, 50, { align: "right" });
    doc.fillColor("#801CFF").fontSize(12).font("Helvetica-Bold").text(data.documentNumber, 350, 78, { align: "right" });
    doc.fillColor("#52525b").fontSize(9).font("Helvetica").text(`STATUS: ${data.status.toUpperCase()}`, 350, 95, { align: "right" });

    doc.moveTo(50, 120).lineTo(545, 120).strokeColor("#080808").lineWidth(1.5).stroke();

    // Billed To & Dates
    doc.fillColor("#71717a").fontSize(9).font("Helvetica-Bold").text("BILLED TO", 50, 138);
    doc.fillColor("#080808").fontSize(12).font("Helvetica-Bold").text(data.clientName, 50, 152);
    doc.fillColor("#3f3f46").fontSize(10).font("Helvetica");
    let clientY = 168;
    if (data.clientCompany) {
      doc.text(data.clientCompany, 50, clientY);
      clientY += 14;
    }
    doc.text(data.clientEmail, 50, clientY);
    if (data.clientAddress) doc.text(data.clientAddress, 50, clientY + 14);

    doc.fillColor("#3f3f46").fontSize(10);
    if (data.projectTitle) {
      doc.text(`Project: ${data.projectTitle}`, 320, 138, { align: "right" });
    }
    doc.text(`Issue Date: ${data.issueDate}`, 320, 154, { align: "right" });
    doc.text(
      `${data.kind === "INVOICE" ? "Due Date" : "Valid Until"}: ${data.dueOrValidDate}`,
      320,
      170,
      { align: "right" }
    );
    doc.text(`Currency: ${data.currency}`, 320, 186, { align: "right" });

    // Table Header
    let y = 230;
    doc.rect(50, y, 495, 24).fill("#080808");
    doc.fillColor("#FFFFFF").fontSize(9).font("Helvetica-Bold");
    doc.text("DESCRIPTION", 60, y + 7);
    doc.text("QTY", 320, y + 7, { width: 45, align: "right" });
    doc.text("UNIT PRICE", 375, y + 7, { width: 80, align: "right" });
    doc.text("TOTAL", 460, y + 7, { width: 75, align: "right" });

    y += 32;
    doc.font("Helvetica").fontSize(10).fillColor("#080808");
    for (const item of data.items) {
      doc.text(item.description, 60, y, { width: 250 });
      doc.text(String(item.quantity), 320, y, { width: 45, align: "right" });
      doc.text(formatMinorCurrency(item.unitPriceMinor, data.currency), 375, y, {
        width: 80,
        align: "right",
      });
      doc.font("Helvetica-Bold").text(formatMinorCurrency(item.lineTotalMinor, data.currency), 460, y, {
        width: 75,
        align: "right",
      });
      doc.font("Helvetica");
      y += 24;
      doc.moveTo(50, y - 5).lineTo(545, y - 5).strokeColor("#e4e4e7").lineWidth(0.5).stroke();
    }

    // Totals
    y += 16;
    const drawTotalRow = (label: string, val: string, bold = false, accent = false) => {
      doc.font(bold ? "Helvetica-Bold" : "Helvetica").fontSize(bold ? 12 : 10);
      doc.fillColor("#3f3f46").text(label, 330, y, { width: 120, align: "right" });
      doc.fillColor(accent ? "#801CFF" : "#080808").text(val, 455, y, { width: 85, align: "right" });
      y += bold ? 22 : 18;
    };

    drawTotalRow("Subtotal", formatMinorCurrency(data.subtotalMinor, data.currency));
    if (data.discountMinor > 0) {
      drawTotalRow("Discount", `-${formatMinorCurrency(data.discountMinor, data.currency)}`);
    }
    if (data.taxMinor > 0) {
      drawTotalRow("Tax / VAT", formatMinorCurrency(data.taxMinor, data.currency));
    }
    drawTotalRow("Grand Total", formatMinorCurrency(data.totalMinor, data.currency), true, true);
    if (typeof data.amountPaidMinor === "number") {
      drawTotalRow("Amount Paid", formatMinorCurrency(data.amountPaidMinor, data.currency));
    }
    if (typeof data.balanceMinor === "number") {
      drawTotalRow("Balance Due", formatMinorCurrency(data.balanceMinor, data.currency), true);
    }

    // Footer Notes
    y += 24;
    doc.font("Helvetica").fontSize(9).fillColor("#52525b");
    if (data.paymentInstructions) {
      doc.text(`Payment Instructions: ${data.paymentInstructions}`, 50, y, { width: 495 });
      y += 24;
    }
    if (data.notes) {
      doc.text(`Notes: ${data.notes}`, 50, y, { width: 495 });
      y += 24;
    }
    if (data.terms) {
      doc.text(`Terms: ${data.terms}`, 50, y, { width: 495 });
    }

    doc.end();
  });
}
