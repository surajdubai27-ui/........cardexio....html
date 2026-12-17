"use client";
import { useEffect, useRef, useState } from "react";
import { parseVideo } from "@/lib/media";

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function VideoPlayer({ url, title }: { url?: string; title: string }) {
  const src = parseVideo(url);
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  useEffect(() => { setLoading(true); setFailed(false); setPlaying(false); setSpeed(1); }, [url]);
  // iframes give no error event: stop the spinner after a grace period
  useEffect(() => {
    if (src && src.kind !== "file") { const t = setTimeout(() => setLoading(false), 6000); return () => clearTimeout(t); }
  }, [src]);

  if (!src) return <Fallback title="No video for this lesson yet." />;
  if (src.kind === "external" || failed) return <Fallback title="This video cannot be played inside the website." link={src.original} />;

  const fullscreen = () => {
    const el = wrap.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void (el.requestFullscreen?.() ?? Promise.resolve());
  };

  return (
    <div>
      <div ref={wrap} className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-black">
        {loading && <div className="absolute inset-0 z-10 flex items-center justify-center bg-black"><div className="spinner" /></div>}
        {src.kind === "file" ? (
          <video
            ref={video} src={src.src} title={title} playsInline controls controlsList="nodownload" preload="metadata"
            className="h-full w-full" onLoadedData={() => setLoading(false)} onError={() => setFailed(true)}
            onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          />
        ) : (
          <iframe
            src={src.embed} title={title} className="h-full w-full" loading="lazy" onLoad={() => setLoading(false)}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        )}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {src.kind === "file" && (
          <>
            <button className="btn btn-ghost btn-sm" onClick={() => (video.current?.paused ? void video.current.play() : video.current?.pause())}>{playing ? "❚❚ Pause" : "▶ Play"}</button>
            <label className="flex items-center gap-1 text-xs text-white/60">Speed
              <select className="input !min-h-9 !w-auto !py-1 text-sm" value={speed} onChange={(e) => { const s = Number(e.target.value); setSpeed(s); if (video.current) video.current.playbackRate = s; }}>
                {SPEEDS.map((s) => <option key={s} value={s}>{s}x</option>)}
              </select>
            </label>
          </>
        )}
        <button className="btn btn-ghost btn-sm" onClick={fullscreen}>⛶ Fullscreen</button>
        <a className="btn btn-ghost btn-sm" href={src.original} target="_blank" rel="noopener noreferrer">↗ Open externally</a>
        {src.kind !== "file" && <span className="text-[11px] text-white/40">Speed controls are available inside the YouTube/Drive player menu.</span>}
      </div>
    </div>
  );
}

function Fallback({ title, link }: { title: string; link?: string }) {
  return (
    <div className="flex aspect-video flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-panel2 p-4 text-center">
      <span className="text-3xl" aria-hidden>🎬</span>
      <p className="text-sm text-white/70">{title}</p>
      {link && <a href={link} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">Open video in new tab ↗</a>}
    </div>
  );
}
