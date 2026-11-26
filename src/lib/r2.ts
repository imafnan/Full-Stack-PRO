import crypto from "node:crypto";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env, isR2Configured } from "./env";
import { AppApiError } from "./api-response";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/svg+xml",
  "video/mp4",
  "video/webm",
  "application/pdf",
  "model/gltf-binary",
  "model/gltf+json",
  "application/octet-stream",
]);

function getR2Client(): S3Client {
  if (!isR2Configured) {
    throw AppApiError.badRequest(
      "Cloudflare R2 storage is not configured. Set R2_* variables in .env.local.",
      undefined,
      "R2_UNCONFIGURED"
    );
  }
  return new S3Client({
    region: "auto",
    endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: env.R2_ACCESS_KEY_ID!,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY!,
    },
  });
}

function resolveBucket(visibility: "public" | "private"): string {
  return visibility === "private"
    ? env.R2_PRIVATE_BUCKET || env.R2_PUBLIC_BUCKET || "private"
    : env.R2_PUBLIC_BUCKET || "public";
}

export async function createPresignedUpload(params: {
  fileName: string;
  mimeType: string;
  size: number;
  visibility: "public" | "private";
  folder: string;
  entityId?: string;
}) {
  if (!ALLOWED_MIME_TYPES.has(params.mimeType)) {
    throw AppApiError.badRequest(`Unsupported MIME type: ${params.mimeType}`);
  }
  const client = getR2Client();
  const bucket = resolveBucket(params.visibility);
  const safe = params.fileName.toLowerCase().replace(/[^a-z0-9._-]/g, "-");
  const entitySeg = params.entityId ? `${params.entityId}/` : "";
  const objectKey = `${params.visibility}/${params.folder}/${entitySeg}${Date.now()}-${crypto.randomBytes(6).toString("hex")}-${safe}`;

  const uploadUrl = await getSignedUrl(
    client,
    new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      ContentType: params.mimeType,
      ContentLength: params.size,
    }),
    { expiresIn: 300 }
  );

  const publicUrl =
    params.visibility === "public" && env.R2_PUBLIC_URL
      ? `${env.R2_PUBLIC_URL.replace(/\/$/, "")}/${objectKey}`
      : null;

  return { uploadUrl, bucket, objectKey, publicUrl, expiresInSeconds: 300 };
}

export async function verifyUploadedObject(bucket: string, objectKey: string) {
  const client = getR2Client();
  const res = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: objectKey }));
  return {
    contentType: res.ContentType ?? "application/octet-stream",
    contentLength: res.ContentLength ?? 0,
  };
}

export async function createPresignedDownload(bucket: string, objectKey: string, expiresIn = 300) {
  const client = getR2Client();
  const downloadUrl = await getSignedUrl(
    client,
    new GetObjectCommand({ Bucket: bucket, Key: objectKey }),
    { expiresIn }
  );
  return { downloadUrl, expiresInSeconds: expiresIn };
}

export async function deleteStorageObject(bucket: string, objectKey: string) {
  if (!isR2Configured) return;
  const client = getR2Client();
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: objectKey }));
}
