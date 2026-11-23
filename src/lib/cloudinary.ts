import { api } from "@/lib/api";

export type CloudinaryUpload = {
  url: string;
  publicId: string;
  width: number;
  height: number;
  bytes: number;
  format: string;
};

export async function uploadCloudinaryImage(
  file: File,
  folder: "products" | "categories" | "hero" | "banners" | "branding",
  onProgress?: (progress: number) => void,
): Promise<CloudinaryUpload> {
  if (file.size > 5 * 1024 * 1024) throw new Error("Image must be 5 MB or smaller.");
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Choose a JPEG, PNG, or WebP image.");
  }

  const signed = await api.post<{
    cloudName: string;
    apiKey: string;
    timestamp: number;
    signature: string;
    publicId: string;
  }>("/api/admin/media/signature", {
    folder,
    bytes: file.size,
    format: file.type.split("/")[1],
  });
  const body = new FormData();
  body.append("file", file);
  body.append("api_key", signed.apiKey);
  body.append("timestamp", String(signed.timestamp));
  body.append("public_id", signed.publicId);
  body.append("signature", signed.signature);

  try {
    await new Promise<void>((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.upload.onprogress = (event) => {
        if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100));
      };
      request.onload = () => {
        if (request.status >= 200 && request.status < 300) resolve();
        else reject(new Error("Cloudinary rejected the image upload."));
      };
      request.onerror = () => reject(new Error("Network error while uploading the image."));
      request.onabort = () => reject(new Error("Image upload was cancelled."));
      request.open(
        "POST",
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(signed.cloudName)}/image/upload`,
      );
      request.send(body);
    });
    return await api.post<CloudinaryUpload>("/api/admin/media/verify", {
      publicId: signed.publicId,
    });
  } catch (error) {
    try {
      await api.delete("/api/admin/media", { body: JSON.stringify({ publicId: signed.publicId }) });
    } catch {
      throw new Error(
        `${error instanceof Error ? error.message : "Image upload failed."} Cleanup of the unlinked Cloudinary image also failed.`,
      );
    }
    throw error;
  }
}

export async function deleteCloudinaryImages(publicIds: Array<string | null | undefined>) {
  const ids = [...new Set(publicIds.filter((id): id is string => Boolean(id)))];
  const results = await Promise.allSettled(
    ids.map((publicId) => api.delete("/api/admin/media", { body: JSON.stringify({ publicId }) })),
  );
  const failures = results.filter((result) => result.status === "rejected");
  if (failures.length) {
    throw new Error(`${failures.length} Cloudinary image(s) could not be deleted.`);
  }
}
