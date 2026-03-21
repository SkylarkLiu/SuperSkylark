"use client";

import { useState } from "react";

import { usePathname } from "next/navigation";

import { BgmControlCard } from "@/components/shared/bgm-control-card";
import { useBgmPlayer } from "@/components/shared/bgm-player-provider";

export function BgmSideDock() {
  const pathname = usePathname();
  const { hasEngaged, isPlaying } = useBgmPlayer();
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const isOpen = openPathname === pathname;

  if (pathname === "/" || !hasEngaged) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-y-0 left-0 z-40 flex items-end pb-8">
      <button
        type="button"
        onClick={() => setOpenPathname((current) => (current === pathname ? null : pathname))}
        className={`bgm-dock-disc pointer-events-auto absolute bottom-8 left-0 h-[7.5rem] w-[7.5rem] rounded-full border border-white/10 ${
          isPlaying ? "bgm-dock-disc-playing" : ""
        } ${isOpen ? "opacity-0 pointer-events-none -translate-x-[56%]" : ""}`}
        aria-label={isOpen ? "收起播放器" : "展开播放器"}
      >
        <div
          className="absolute inset-[10%] rounded-full border border-white/6"
          style={{
            animation: "spin 5.2s linear infinite",
            animationPlayState: isPlaying ? "running" : "paused",
          }}
        />
        <div className="absolute inset-[24%] rounded-full border border-white/5" />
        <div className="absolute inset-[37%] rounded-full bg-[radial-gradient(circle,rgba(251,113,133,0.96),rgba(239,68,68,0.9)_50%,rgba(127,29,29,0.94)_100%)]" />
        <div className="absolute inset-[46%] rounded-full bg-black/90 ring-2 ring-white/10" />
      </button>

      <div
        className={`bgm-dock-panel pointer-events-auto absolute bottom-8 left-3 w-[34rem] ${
          isOpen ? "translate-x-0 opacity-100" : "-translate-x-[115%] opacity-0"
        }`}
      >
        <BgmControlCard compact onClose={() => setOpenPathname(null)} />
      </div>
    </div>
  );
}
