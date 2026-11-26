import { connectDB, withTransaction } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { ClientModel, LeadActivityModel, LeadModel } from "@/models/Crm";
import { ClientProjectModel } from "@/models/ClientProject";

export const runtime = "nodejs";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const actor = await requirePermission("crm:write", request);
    const { id } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    await connectDB();

    const lead = await LeadModel.findByIdAndUpdate(id, body, { new: true });
    if (!lead) throw AppApiError.notFound("Lead not found");
    await LeadActivityModel.create({
      leadId: lead._id,
      actorId: actor.id,
      type: "updated",
      note: `Lead updated (status: ${lead.status})`,
    });
    return apiOk(lead, "Lead updated");
  } catch (err) {
    return handleRouteError(err);
  }
}

// POST /api/leads/[id] performs transactional idempotent Lead -> Client + Project conversion
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const actor = await requirePermission("crm:write", request);
    const { id } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { projectTitle?: string };

    const result = await withTransaction(async (session) => {
      const lead = await LeadModel.findById(id).session(session ?? null);
      if (!lead) throw AppApiError.notFound("Lead not found");

      if (lead.status === "converted" && lead.convertedClientId) {
        return { lead, alreadyConverted: true };
      }

      let client = await ClientModel.findOne({ email: lead.email }).session(session ?? null);
      if (!client) {
        const [created] = await ClientModel.create(
          [{ name: lead.name, company: lead.company, email: lead.email, phone: lead.phone }],
          session ? { session } : undefined
        );
        if (!created) throw new Error("Failed to create client");
        client = created;
      }

      const [project] = await ClientProjectModel.create(
        [
          {
            clientId: client._id,
            title: body.projectTitle || `${lead.projectType || "Custom Project"} — ${lead.company || lead.name}`,
            requirements: lead.requirements,
            budgetMinor: lead.budget ? Math.round(lead.budget * 100) : 0,
            currency: lead.currency || "USD",
            status: "planning",
          },
        ],
        session ? { session } : undefined
      );

      lead.status = "converted";
      lead.convertedClientId = client._id;
      lead.convertedProjectId = project!._id;
      await lead.save(session ? { session } : undefined);

      await LeadActivityModel.create(
        [
          {
            leadId: lead._id,
            actorId: actor.id,
            type: "converted",
            note: `Converted into Client ${client._id.toString()} and Project ${project!._id.toString()}`,
          },
        ],
        session ? { session } : undefined
      );

      return { lead, client, project, alreadyConverted: false };
    });

    return apiOk(result, result.alreadyConverted ? "Lead already converted" : "Lead converted successfully");
  } catch (err) {
    return handleRouteError(err);
  }
}
