import { useState } from "react";
import { uploadCloudinaryImage } from "@/lib/cloudinary";

export type UploadedImage = {
  url: string;
  publicId: string;
};

type CloudinaryImageUploadProps = {
  label: string;
  folder: "products" | "categories" | "hero" | "banners" | "branding";
  value: UploadedImage;
  onChange: (value: UploadedImage) => void;
};

export function CloudinaryImageUpload({
  label,
  folder,
  value,
  onChange,
}: CloudinaryImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const upload = async (file?: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be 5 MB or smaller.");
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPEG, PNG, or WebP image.");
      return;
    }
    setUploading(true);
    setProgress(0);
    setError("");
    try {
      const uploaded = await uploadCloudinaryImage(file, folder, setProgress);
      onChange(uploaded);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="grid gap-2 text-xs font-bold uppercase tracking-widest">
      <span>{label}</span>
      {value.url && (
        <div className="flex items-center gap-3">
          <img src={value.url} alt="" className="h-16 w-16 rounded border object-cover" />
          <button
            type="button"
            onClick={() => onChange({ url: "", publicId: "" })}
            className="border border-red-300 px-3 py-2 text-[10px] text-red-800"
          >
            Remove
          </button>
        </div>
      )}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        disabled={uploading}
        onChange={(event) => {
          void upload(event.currentTarget.files?.[0]);
          event.currentTarget.value = "";
        }}
        className="border border-neutral-300 rounded-xl bg-white px-3 py-2 text-sm normal-case"
      />
      {uploading && (
        <span className="normal-case text-neutral-500 font-sans">Uploading image… {progress}%</span>
      )}
      {error && (
        <span role="alert" className="normal-case text-red-800">
          {error}
        </span>
      )}
    </div>
  );
}
