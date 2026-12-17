export type VideoSource =
  | { kind: "youtube"; embed: string; original: string }
  | { kind: "drive"; embed: string; original: string }
  | { kind: "file"; src: string; original: string }
  | { kind: "external"; original: string };

/** Only YouTube, Google Drive previews and direct video files can be played inline. */
export function parseVideo(url?: string): VideoSource | null {
  if (!url) return null;
  const u = url.trim();
  try {
    const parsed = new URL(u);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = parsed.pathname.slice(1);
      if (id) return { kind: "youtube", embed: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`, original: u };
    }
    if (host.endsWith("youtube.com")) {
      let id = parsed.searchParams.get("v");
      if (!id) {
        const m = parsed.pathname.match(/\/(embed|shorts|live)\/([\w-]{6,})/);
        id = m?.[2] ?? null;
      }
      if (id) return { kind: "youtube", embed: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`, original: u };
    }
    if (host === "drive.google.com") {
      const m = parsed.pathname.match(/\/file\/d\/([\w-]+)/) ?? null;
      const id = m?.[1] ?? parsed.searchParams.get("id");
      if (id) return { kind: "drive", embed: `https://drive.google.com/file/d/${id}/preview`, original: u };
    }
    if (/\.(mp4|webm|ogg|m3u8)(\?|$)/i.test(parsed.pathname + parsed.search) || host.includes("firebasestorage.googleapis.com")) {
      return { kind: "file", src: u, original: u };
    }
    return { kind: "external", original: u };
  } catch {
    return null;
  }
}

/** Convert a Drive "view" link to a PDF-previewable link; leave others alone. */
export function pdfEmbedUrl(url: string): string {
  try {
    const p = new URL(url);
    if (p.hostname === "drive.google.com") {
      const m = p.pathname.match(/\/file\/d\/([\w-]+)/);
      if (m) return `https://drive.google.com/file/d/${m[1]}/preview`;
    }
  } catch {
    /* ignore */
  }
  return url;
}

export const whatsappLink = (number: string | undefined, text: string) =>
  number ? `https://wa.me/${number.replace(/[^\d]/g, "")}?text=${encodeURIComponent(text)}` : "";
