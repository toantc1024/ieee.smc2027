import { NextResponse } from "next/server";
import { storageService } from "@/services";
import { requireAdminRequest, apiError } from "@/lib";
import {
  isAllowedMediaFile,
  MAX_MEDIA_FILE_SIZE_BYTES,
  resolveMimeType,
} from "@/lib/media-types";
import type { StorageFolder } from "@/types";

export async function POST(request: Request) {
  const { user, errorResponse } = await requireAdminRequest();
  if (errorResponse) return errorResponse;

  try {
    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return apiError("Invalid multipart form-data upload request", 400);
    }
    const rawFile = formData.get("file");
    const folder = (formData.get("folder") as StorageFolder | null) || "public/uploads";

    if (
      !rawFile ||
      typeof rawFile === "string" ||
      typeof (rawFile as File).arrayBuffer !== "function"
    ) {
      return apiError("No file provided", 400);
    }
    const file = rawFile as File;

    if (file.size === 0) {
      return apiError("Uploaded file cannot be empty", 400);
    }

    if (file.size > MAX_MEDIA_FILE_SIZE_BYTES) {
      return apiError("File size exceeds 50MB limit", 400);
    }

    const mimeType = resolveMimeType(file.name, file.type);
    if (!isAllowedMediaFile(file.name, file.type)) {
      return apiError(
        "Unsupported file format. Allowed: ZIP, PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, LaTeX, JPG, PNG, WEBP, GIF, SVG",
        400
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const isRasterImage =
      mimeType.startsWith("image/") && mimeType !== "image/svg+xml";

    const result = await storageService.uploadFile({
      buffer,
      filename: file.name,
      mimeType,
      folder,
      generateBlur: isRasterImage,
      uploadedById: user.id,
    });

    return NextResponse.json({
      success: true,
      url: result.url,
      proxyUrl: result.proxyUrl,
      data: {
        id: result.id,
        key: result.key,
        bucket: result.bucket,
        url: result.url,
        proxyUrl: result.proxyUrl,
        blurDataURL: result.blurDataURL || "",
        width: result.width || 0,
        height: result.height || 0,
        size: result.size,
        storageDriver: result.storageDriver,
      },
    });
  } catch (error: unknown) {
    console.error("MinIO Upload error:", error);
    return apiError(error, 500, "Upload failed");
  }
}
