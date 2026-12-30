"use client";
import { useState } from "react";

async function shrink(file: File): Promise<Blob> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject()), "image/webp", 0.85));
}

export function ImageField({ value, name = "imageUrl", label = "Image" }: { value: string; name?: string; label?: string }) {
  const [url, setUrl] = useState(value);
  const [status, setStatus] = useState("");

  async function upload(file?: File) {
    if (!file) return;
    setStatus("Uploading…");
    try {
      const form = new FormData();
      form.set("file", await shrink(file), "image");
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const body = await res.json();
      if (!res.ok) return setStatus(body.error);
      setUrl(body.url);
      setStatus("Uploaded. Save to keep it.");
    } catch {
      setStatus("The upload failed. Try a JPG, PNG or WebP image.");
    }
  }

  return (
    <div>
      <label className="label" htmlFor="image-file">{label}</label>
      <input type="hidden" name={name} value={url} />
      {url && <img src={url} alt="Current image" className="mb-3 max-h-56 border border-line" />}
      <div className="flex flex-wrap items-center gap-3">
        <input id="image-file" type="file" accept="image/jpeg,image/png,image/webp" className="max-w-full text-sm file:mr-3 file:min-h-11 file:border file:border-line file:bg-paper file:px-4 file:font-semibold file:text-ink" onChange={(e) => upload(e.target.files?.[0])} />
        {url && <button type="button" className="min-h-11 px-3 text-sm font-semibold" onClick={() => { setUrl(""); setStatus("Image removed. Save to confirm."); }}>Remove image</button>}
      </div>
      <p className="mt-1 text-sm text-muted" aria-live="polite">{status}</p>
    </div>
  );
}
