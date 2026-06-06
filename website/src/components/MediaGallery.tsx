"use client";

import { X } from "lucide-react";
import { useMemo, useState } from "react";

type Asset = {
  source: string;
  target: string;
  bytes: number;
};

export function MediaGallery({ assets }: { assets: Asset[] }) {
  const [selected, setSelected] = useState<Asset | null>(null);
  const media = useMemo(
    () =>
      assets
        .filter((asset) => /\.(png|jpg|jpeg|webp|gif|mp4|webm|mov)$/i.test(asset.target))
        .filter((asset) => asset.target.includes("/assets/images/") || asset.target.includes("/assets/videos/"))
        .slice(0, 18),
    [assets]
  );

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {media.map((asset) => {
          const isVideo = /\.(mp4|webm|mov)$/i.test(asset.target);
          return (
            <button
              key={asset.target}
              onClick={() => setSelected(asset)}
              className="group overflow-hidden rounded-lg border border-white/10 bg-signal-panel/60 text-left transition hover:border-cyan-300/45"
            >
              <div className="aspect-video bg-black">
                {isVideo ? (
                  <video className="h-full w-full object-cover" src={asset.target} muted playsInline preload="metadata" />
                ) : (
                  <img className="h-full w-full object-cover transition duration-500 group-hover:scale-105" src={asset.target} alt={asset.source} />
                )}
              </div>
              <div className="p-3">
                <p className="line-clamp-1 text-sm font-medium text-white">{labelFromSource(asset.source)}</p>
                <p className="mt-1 text-xs text-slate-400">{isVideo ? "Video asset" : "Image asset"}</p>
              </div>
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/82 p-4" onClick={() => setSelected(null)}>
          <div className="relative w-full max-w-5xl rounded-lg border border-cyan-300/20 bg-signal-black p-3" onClick={(event) => event.stopPropagation()}>
            <button
              className="absolute right-3 top-3 z-10 rounded-md border border-white/10 bg-black/60 p-2 text-white"
              onClick={() => setSelected(null)}
              aria-label="Close media preview"
            >
              <X size={18} />
            </button>
            {/\.(mp4|webm|mov)$/i.test(selected.target) ? (
              <video className="max-h-[78vh] w-full rounded-md object-contain" src={selected.target} controls autoPlay />
            ) : (
              <img className="max-h-[78vh] w-full rounded-md object-contain" src={selected.target} alt={selected.source} />
            )}
            <p className="px-1 pt-3 text-sm text-slate-300">{selected.source}</p>
          </div>
        </div>
      )}
    </>
  );
}

function labelFromSource(source: string) {
  return source
    .replace(/^.*\//, "")
    .replace(/\.(png|jpg|jpeg|webp|gif|mp4|webm|mov)$/i, "")
    .replace(/[-_]+/g, " ");
}
