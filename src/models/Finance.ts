import { Schema } from "mongoose";
import { getModel } from "@/lib/mongodb";

const lineItemSubSchema = new Schema(
  {
    description: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0.01 },
    unitPriceMinor: { type: Number, required: true, min: 0 },
    lineTotalMinor: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const invoiceCounterSchema = new Schema({
  key: { type: String, required: true, unique: true },
  seq: { type: Number, default: 0 },
});

const invoiceSchema = new Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, index: true },
    clientId: { type: Schema.Types.ObjectId, ref: "Client", required: true, index: true },
    projectId: { type: Schema.Types.ObjectId, ref: "ClientProject", default: null },
    clientSnapshot: {
      name: { type: String, required: true },
      company: { type: String, default: "" },
      email: { type: String, required: true },
      address: { type: String, default: "" },
    },
    businessSnapshot: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      address: { type: String, default: "" },
    },
    items: { type: [lineItemSubSchema], required: true },
    currency: { type: String, required: true, default: "BDT" },
    subtotalMinor: { type: Number, required: true },
    discountMinor: { type: Number, default: 0 },
    taxRateBps: { type: Number, default: 0 },
    taxMinor: { type: Number, default: 0 },
    totalMinor: { type: Number, required: true },
    amountPaidMinor: { type: Number, default: 0 },
    balanceMinor: { type: Number, required: true },
    status: {
      type: String,
      enum: ["draft", "sent", "partially_paid", "paid", "overdue", "cancelled"],
      default: "draft",
      index: true,
    },
    issueDate: { type: Date, required: true },
    dueDate: { type: Date, required: true },
    paymentInstructions: { type: String, default: "" },
    notes: { type: String, default: "" },
    terms: { type: String, default: "" },
    shareTokenHash: { type: String, unique: true, sparse: true },
    shareTokenExpiresAt: { type: Date, default: null },
    sentAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const quotationSchema = new Schema(
  {
    quotationNumber: { type: String, required: true, unique: true, index: true },
    clientId: { type: Schema.Types.ObjectId, ref: "Client", required: true, index: true },
    clientSnapshot: {
      name: { type: String, required: true },
      company: { type: String, default: "" },
      email: { type: String, required: true },
    },
    projectTitle: { type: String, required: true },
    projectScope: { type: String, required: true },
    deliverables: { type: [String], default: [] },
    timeline: { type: String, default: "" },
    items: { type: [lineItemSubSchema], required: true },
    currency: { type: String, required: true, default: "USD" },
    subtotalMinor: { type: Number, required: true },
    discountMinor: { type: Number, default: 0 },
    taxRateBps: { type: Number, default: 0 },
    taxMinor: { type: Number, default: 0 },
    totalMinor: { type: Number, required: true },
    paymentMilestones: {
      type: [{ title: String, percentage: Number, dueTrigger: String }],
      default: [],
    },
    validUntil: { type: Date, required: true },
    terms: { type: String, default: "" },
    notes: { type: String, default: "" },
    status: {
      type: String,
      enum: ["draft", "sent", "accepted", "rejected", "expired", "converted"],
      default: "draft",
      index: true,
    },
    shareTokenHash: { type: String, unique: true, sparse: true },
    shareTokenExpiresAt: { type: Date, default: null },
    acceptedAt: { type: Date, default: null },
    rejectedAt: { type: Date, default: null },
    rejectionReason: { type: String, default: "" },
    convertedProjectId: { type: Schema.Types.ObjectId, ref: "ClientProject", default: null },
    convertedInvoiceId: { type: Schema.Types.ObjectId, ref: "Invoice", default: null },
  },
  { timestamps: true }
);

const paymentSchema = new Schema(
  {
    invoiceId: { type: Schema.Types.ObjectId, ref: "Invoice", required: true, index: true },
    clientId: { type: Schema.Types.ObjectId, ref: "Client", required: true, index: true },
    amountMinor: { type: Number, required: true, min: 1 },
    currency: { type: String, required: true },
    method: {
      type: String,
      enum: ["bank_transfer", "cash", "bkash", "nagad", "card_manual", "other"],
      required: true,
    },
    verificationType: {
      type: String,
      enum: ["manual_recorded", "gateway_verified"],
      default: "manual_recorded",
    },
    transactionReference: { type: String, default: "" },
    notes: { type: String, default: "" },
    paidAt: { type: Date, default: Date.now },
    recordedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

const expenseSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, index: true },
    amountMinor: { type: Number, required: true, min: 1 },
    currency: { type: String, required: true, default: "BDT" },
    date: { type: Date, required: true, index: true },
    paymentMethod: { type: String, required: true },
    receiptKey: { type: String, default: "" },
    description: { type: String, default: "" },
    recordedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export const InvoiceCounterModel = getModel("InvoiceCounter", invoiceCounterSchema);
export const InvoiceModel = getModel("Invoice", invoiceSchema);
export const QuotationModel = getModel("Quotation", quotationSchema);
export const PaymentModel = getModel("Payment", paymentSchema);
export const ExpenseModel = getModel("Expense", expenseSchema);

export async function nextSequentialNumber(prefix: "INV" | "QUO"): Promise<string> {
  const year = new Date().getUTCFullYear();
  const key = `${prefix}-${year}`;
  const doc = await InvoiceCounterModel.findOneAndUpdate(
    { key },
    { $inc: { seq: 1 } },
    { upsert: true, new: true }
  );
  return `${key}-${String(doc.seq).padStart(4, "0")}`;
}
