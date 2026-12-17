import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { getFirebase } from "./firebase/config";

export type UploadKind = "image" | "pdf";

const RULES: Record<UploadKind, { types: string[]; max: number; label: string }> = {
  image: { types: ["image/jpeg", "image/png", "image/webp"], max: 5 * 1024 * 1024, label: "JPG, PNG or WebP up to 5 MB" },
  pdf: { types: ["application/pdf"], max: 25 * 1024 * 1024, label: "PDF up to 25 MB" },
};

export const uploadHint = (k: UploadKind) => RULES[k].label;

export function validateFile(file: File, kind: UploadKind): string | null {
  const r = RULES[kind];
  if (!r.types.includes(file.type)) return `Invalid file type. Allowed: ${r.label}.`;
  if (file.size > r.max) return `File is too large (${(file.size / 1048576).toFixed(1)} MB). Allowed: ${r.label}.`;
  if (file.size === 0) return "File is empty.";
  return null;
}

const safeName = (n: string) => n.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "file";

/** Resumable upload with progress. `folder` examples: thumbnails, banners, resources, avatars/{uid} */
export function uploadFile(
  file: File,
  kind: UploadKind,
  folder: string,
  onProgress?: (pct: number) => void,
): Promise<{ url: string; path: string }> {
  return new Promise((resolve, reject) => {
    const err = validateFile(file, kind);
    if (err) return reject(new Error(err));
    const { storage } = getFirebase();
    const path = `${folder}/${Date.now()}-${safeName(file.name)}`;
    const task = uploadBytesResumable(ref(storage, path), file, { contentType: file.type });
    task.on(
      "state_changed",
      (s) => onProgress?.(Math.round((s.bytesTransferred / s.totalBytes) * 100)),
      (e) => reject(new Error(e.code === "storage/unauthorized" ? "Upload blocked by Storage rules (admin only)." : e.message)),
      async () => resolve({ url: await getDownloadURL(task.snapshot.ref), path }),
    );
  });
}
