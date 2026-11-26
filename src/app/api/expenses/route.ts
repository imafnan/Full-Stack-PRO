import { createExpenseSchema } from "@/validations";
import { connectDB } from "@/lib/mongodb";
import { apiOk, handleRouteError, parseAndValidate } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { ExpenseModel } from "@/models/Finance";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    await requirePermission("finance:read", request);
    await connectDB();
    const expenses = await ExpenseModel.find().sort({ date: -1 }).lean();
    return apiOk(expenses);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requirePermission("finance:write", request);
    const body = await parseAndValidate(request, createExpenseSchema);
    await connectDB();
    const expense = await ExpenseModel.create({
      ...body,
      date: new Date(body.date),
      recordedBy: actor.id,
    });
    return apiOk(expense, "Expense recorded", 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
