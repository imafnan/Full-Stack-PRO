import crypto from "node:crypto";
import { NextResponse } from "next/server";
import type { ZodTypeAny } from "zod";
import type { ApiMeta } from "@/types";

export class AppApiError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly errors?: Array<{ field?: string; message: string }>;

  constructor(
    statusCode: number,
    message: string,
    code = "API_ERROR",
    errors?: Array<{ field?: string; message: string }>
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
  }

  static badRequest(message: string, errors?: Array<{ field?: string; message: string }>, code = "BAD_REQUEST") {
    return new AppApiError(400, message, code, errors);
  }
  static unauthorized(message = "Authentication required", code = "UNAUTHORIZED") {
    return new AppApiError(401, message, code);
  }
  static forbidden(message = "Insufficient permissions", code = "FORBIDDEN") {
    return new AppApiError(403, message, code);
  }
  static notFound(message = "Resource not found", code = "NOT_FOUND") {
    return new AppApiError(404, message, code);
  }
  static conflict(message: string, code = "CONFLICT") {
    return new AppApiError(409, message, code);
  }
}

export function apiOk<T>(data: T, message = "Operation completed successfully", status = 200, meta?: ApiMeta) {
  return NextResponse.json(
    {
      success: true as const,
      message,
      data,
      ...(meta ? { meta } : {}),
    },
    { status }
  );
}

export async function parseAndValidate<T extends ZodTypeAny>(
  request: Request,
  schema: T
): Promise<T["_output"]> {
  const raw = await request.json().catch(() => {
    throw AppApiError.badRequest("Invalid JSON request body", undefined, "INVALID_JSON");
  });
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw AppApiError.badRequest(
      "Request validation failed",
      parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      "VALIDATION_ERROR"
    );
  }
  return parsed.data;
}

export function handleRouteError(err: unknown) {
  const requestId = `req_${crypto.randomUUID().slice(0, 12)}`;

  if (err instanceof AppApiError) {
    return NextResponse.json(
      {
        success: false as const,
        message: err.message,
        code: err.code,
        ...(err.errors ? { errors: err.errors } : {}),
        requestId,
      },
      { status: err.statusCode }
    );
  }

  if (typeof err === "object" && err !== null && "code" in err && (err as { code?: number }).code === 11000) {
    return NextResponse.json(
      {
        success: false as const,
        message: "A record with this unique value already exists",
        code: "DUPLICATE_RESOURCE",
        requestId,
      },
      { status: 409 }
    );
  }

  if (err instanceof Error && err.name === "CastError") {
    return NextResponse.json(
      {
        success: false as const,
        message: "Invalid resource identifier",
        code: "INVALID_ID",
        requestId,
      },
      { status: 400 }
    );
  }

  console.error("[API Error]", requestId, err);
  return NextResponse.json(
    {
      success: false as const,
      message: err instanceof Error && err.message.includes("MONGODB_URI")
        ? "Database is not configured. Set MONGODB_URI in .env.local."
        : "An unexpected server error occurred",
      code: "INTERNAL_SERVER_ERROR",
      requestId,
    },
    { status: 500 }
  );
}
