import { presignMediaSchema } from "@/validations";
import { connectDB } from "@/lib/mongodb";
import { apiOk, AppApiError, handleRouteError, parseAndValidate } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth";
import { createPresignedUpload, verifyUploadedObject } from "@/lib/r2";
import { MediaAssetModel } from "@/models/Cms";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    await requirePermission("media:read", request);
    await connectDB();
    const assets = await MediaAssetModel.find().sort({ createdAt: -1 }).lean();
    return apiOk(assets);
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requirePermission("media:write", request);
    const url = new URL(request.url);
    await connectDB();

    if (url.searchParams.get("action") === "complete") {
      const body = (await request.json()) as { assetId?: string; altText?: string };
      const asset = await MediaAssetModel.findById(body.assetId);
      if (!asset) throw AppApiError.notFound("Media asset not found");
      const head = await verifyUploadedObject(asset.bucket, asset.objectKey);
      asset.size = head.contentLength || asset.size;
      asset.validationStatus = "verified";
      if (body.altText) asset.altText = body.altText;
      await asset.save();
      return apiOk(asset, "Upload verified");
    }

    const body = await parseAndValidate(request, presignMediaSchema);
    const presigned = await createPresignedUpload(body);
    const asset = await MediaAssetModel.create({
      ownerId: actor.id,
      fileName: body.fileName,
      bucket: presigned.bucket,
      objectKey: presigned.objectKey,
      publicUrl: presigned.publicUrl ?? "",
      mimeType: body.mimeType,
      size: body.size,
      category: body.folder,
      visibility: body.visibility,
      validationStatus: "pending",
    });

    return apiOk({ assetId: asset._id.toString(), ...presigned }, "Presigned upload generated", 201);
  } catch (err) {
    return handleRouteError(err);
  }
}
