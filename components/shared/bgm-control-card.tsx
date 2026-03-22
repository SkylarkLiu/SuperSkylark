"use client";

import type { CSSProperties, FormEvent } from "react";
import { useEffect, useRef, useState } from "react";

import { ListMusic, Pause, Play, SkipBack, SkipForward, Upload, Volume2, X } from "lucide-react";

import { useBgmPlayer } from "@/components/shared/bgm-player-provider";

type BgmControlCardProps = {
  className?: string;
  onClose?: () => void;
  compact?: boolean;
  title?: string;
  artist?: string;
  src?: string;
};

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "00:00";
  }

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function shortName(name: string) {
  if (name.length <= 28) {
    return name;
  }

  return `${name.slice(0, 25)}...`;
}

export function BgmControlCard({ className = "", onClose, compact = false }: BgmControlCardProps) {
  const {
    title,
    artist,
    isPlaying,
    currentTime,
    duration,
    volume,
    autoplayReady,
    tracks,
    currentTrackIndex,
    canUploadTracks,
    togglePlayback,
    seekTo,
    setVolumeLevel,
    playTrackAt,
    refreshLibrary,
  } = useBgmPlayer();

  const [playlistOpen, setPlaylistOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [selectedFileName, setSelectedFileName] = useState("");
  const [highlightedTrackId, setHighlightedTrackId] = useState<string | null>(null);
  const clickTimesRef = useRef<number[]>([]);
  const uploadFormRef = useRef<HTMLFormElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const highlightedTrackRef = useRef<HTMLButtonElement | null>(null);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const sheetBaseClass = compact
    ? "absolute inset-0 z-30 rounded-[30px] border border-white/10 bg-[linear-gradient(180deg,rgba(7,12,22,0.97),rgba(10,17,32,0.98))] p-4 backdrop-blur-2xl transition-opacity duration-300"
    : "absolute inset-y-0 right-0 z-30 border-l border-white/10 bg-[linear-gradient(180deg,rgba(7,12,22,0.97),rgba(10,17,32,0.98))] p-4 backdrop-blur-2xl transition-transform duration-300";
  const playlistClass = compact
    ? `${sheetBaseClass} ${playlistOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`
    : `${sheetBaseClass} w-[18rem] ${playlistOpen ? "translate-x-0" : "translate-x-full"}`;
  const uploadClass = compact
    ? `${sheetBaseClass} ${uploadOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`
    : `${sheetBaseClass} flex w-[24rem] flex-col ${uploadOpen ? "translate-x-0" : "translate-x-full"}`;

  useEffect(() => {
    if (playlistOpen) {
      setUploadOpen(false);
    }
  }, [playlistOpen]);

  useEffect(() => {
    if (uploadOpen) {
      setPlaylistOpen(false);
    }
  }, [uploadOpen]);

  useEffect(() => {
    if (!playlistOpen || !highlightedTrackId || !highlightedTrackRef.current) {
      return;
    }

    highlightedTrackRef.current.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }, [playlistOpen, highlightedTrackId, tracks]);

  useEffect(() => {
    if (!highlightedTrackId) {
      return;
    }

    const timer = window.setTimeout(() => {
      setHighlightedTrackId(null);
    }, 3600);

    return () => {
      window.clearTimeout(timer);
    };
  }, [highlightedTrackId]);

  function handleDiscClick() {
    if (!canUploadTracks) {
      return;
    }

    const now = Date.now();
    clickTimesRef.current = [...clickTimesRef.current.filter((time) => now - time < 700), now];

    if (clickTimesRef.current.length >= 3) {
      clickTimesRef.current = [];
      setUploadMessage("");
      setSelectedFileName("");
      setUploadOpen(true);
    }
  }

  async function handleUploadSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const file = uploadInputRef.current?.files?.[0];

    if (!file) {
      setUploadMessage("请选择要上传的音乐文件。");
      return;
    }

    try {
      setUploading(true);
      setUploadMessage("正在上传到曲库...");

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/music-library", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json().catch(() => null)) as
        | { error?: string; track?: { id?: string; title?: string } }
        | null;

      if (!response.ok) {
        if (payload?.error === "FORBIDDEN") {
          setUploadMessage("当前账号无权上传曲目。");
        } else if (payload?.error === "UNSUPPORTED_AUDIO_TYPE") {
          setUploadMessage("上传失败：暂不支持该音频格式。");
        } else if (payload?.error === "INVALID_FILENAME") {
          setUploadMessage("上传失败：文件名不可用，请修改后重试。");
        } else {
          setUploadMessage("上传失败，请稍后重试。");
        }
        return;
      }

      uploadFormRef.current?.reset();
      setSelectedFileName("");
      setHighlightedTrackId(payload?.track?.id ?? null);
      setUploadMessage(
        payload?.track?.title
          ? `上传成功，${payload.track.title} 已加入 BGM 曲库。`
          : "上传成功，已加入 BGM 曲库。",
      );
      setUploadOpen(false);
      setPlaylistOpen(true);

      void refreshLibrary();
    } catch {
      setUploadMessage("上传失败，请检查网络连接或文件格式。");
    } finally {
      setUploading(false);
    }
  }

  function handlePreviousTrack() {
    const total = tracks.length;

    if (!total) {
      return;
    }

    const previousIndex = (currentTrackIndex - 1 + total) % total;
    void playTrackAt(previousIndex);
  }

  function handleNextTrack() {
    const total = tracks.length;

    if (!total) {
      return;
    }

    const nextIndex = (currentTrackIndex + 1) % total;
    void playTrackAt(nextIndex);
  }

  return (
    <div
      className={`bgm-shell ${isPlaying ? "bgm-shell-playing" : ""} relative overflow-hidden rounded-[30px] border border-white/10 p-4 backdrop-blur-2xl ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(255,255,255,0.34),transparent_24%),radial-gradient(circle_at_82%_22%,rgba(148,163,184,0.16),transparent_28%),linear-gradient(180deg,rgba(255,255,255,0.08),transparent_32%)]" />
      <div className="pointer-events-none absolute -left-8 top-8 h-32 w-32 rounded-full bg-sky-300/10 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-0 h-full w-[52%] bg-[radial-gradient(circle_at_center,rgba(147,197,253,0.08),transparent_66%)]" />

      <div className="absolute right-4 top-4 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setPlaylistOpen((current) => !current)}
          className="inline-flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/8 text-zinc-200 transition-all hover:bg-white/14 hover:text-white"
          aria-label="打开播放列表"
        >
          <ListMusic className="size-4" />
        </button>

        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/8 text-zinc-200 transition-all hover:bg-white/14 hover:text-white"
            aria-label="收起播放器"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </div>

      <div
        className={`relative z-10 grid items-center gap-5 ${
          compact ? "grid-cols-[10rem_1fr]" : "lg:grid-cols-[11rem_1fr]"
        }`}
      >
        <button
          type="button"
          onClick={handleDiscClick}
          className="flex justify-center"
          aria-label={canUploadTracks ? "连续点击唱片三次可打开音乐上传面板" : "当前播放唱片"}
        >
          <div className={`relative aspect-square w-full ${compact ? "max-w-[10rem]" : "max-w-[11rem]"}`}>
            <div
              className={`absolute inset-0 rounded-full border border-white/10 bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.24),rgba(255,255,255,0.04)_16%,rgba(3,7,18,0.98)_43%,rgba(6,10,20,1)_100%)] shadow-[inset_0_0_55px_rgba(255,255,255,0.05),0_18px_35px_rgba(0,0,0,0.4)] ${isPlaying ? "bgm-disc-glow" : ""}`}
              style={{
                animation: "spin 5.2s linear infinite",
                animationPlayState: isPlaying ? "running" : "paused",
              }}
            >
              <div className="absolute inset-[8%] rounded-full border border-white/6" />
              <div className="absolute inset-[15%] rounded-full border border-white/6" />
              <div className="absolute inset-[22%] rounded-full border border-white/5" />
              <div className="absolute inset-[29%] rounded-full border border-white/5" />
              <div className="absolute inset-[36%] rounded-full border border-white/5" />
              <div className="absolute inset-[43%] rounded-full border border-white/5" />
              <div className="absolute left-[13%] top-[15%] h-[26%] w-[44%] rounded-full bg-white/12 blur-xl" />
            </div>

            <div className="absolute inset-[32%] rounded-full border border-rose-200/18 bg-[radial-gradient(circle,rgba(251,113,133,0.96),rgba(239,68,68,0.9)_48%,rgba(127,29,29,0.94)_100%)] shadow-[0_0_26px_rgba(248,113,113,0.22)]" />
            <div className="absolute inset-[45%] rounded-full bg-black/90 ring-2 ring-white/10" />
            <div className="absolute right-[6%] top-[4%] h-[52%] w-[8%] -rotate-[16deg] rounded-full bg-[linear-gradient(180deg,rgba(226,232,240,0.92),rgba(71,85,105,0.95))] shadow-[0_0_12px_rgba(255,255,255,0.1)]" />
            <div className="absolute right-[10%] top-[41%] h-[26%] w-[5%] -rotate-[38deg] rounded-full bg-slate-200 shadow-[0_0_10px_rgba(255,255,255,0.12)]" />
            <div className="absolute right-[2%] top-[58%] h-[6%] w-[14%] -rotate-[32deg] rounded-full bg-slate-300 shadow-[0_0_8px_rgba(255,255,255,0.12)]" />
          </div>
        </button>

        <div className="flex min-w-0 flex-col justify-center">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-[11px] tracking-[0.24em] text-sky-100/80 uppercase">网站背景音乐</p>
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] tracking-[0.18em] uppercase ${
                  isPlaying
                    ? "border-cyan-300/20 bg-cyan-300/10 text-cyan-100"
                    : "border-white/10 bg-white/6 text-zinc-300"
                }`}
              >
                {isPlaying ? "播放中" : autoplayReady ? "待机" : "载入中"}
              </span>
            </div>
            <h3
              className={`mt-2 truncate font-semibold tracking-[-0.04em] text-white ${
                compact ? "text-[1.75rem]" : "text-[2rem]"
              }`}
            >
              {title}
            </h3>
            <p className="mt-1 text-sm text-zinc-300">艺术家：{artist}</p>
          </div>

          <div className="mt-5 min-w-0">
            <input
              type="range"
              min="0"
              max={duration > 0 ? duration : 1}
              step="0.1"
              value={Math.min(currentTime, duration > 0 ? duration : 1)}
              onInput={(event) => seekTo(Number((event.target as HTMLInputElement).value))}
              onChange={(event) => seekTo(Number(event.target.value))}
              className="bgm-progress-range block w-full"
              style={{ "--range-progress": `${progress}%` } as CSSProperties}
              aria-label="播放进度"
              disabled={!autoplayReady}
            />

            <div className="mt-2 flex items-center justify-between text-xs text-zinc-400">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handlePreviousTrack}
                className="inline-flex size-10 items-center justify-center rounded-full border border-white/12 bg-white/10 text-zinc-100 transition-all hover:bg-white/16 hover:text-white"
                aria-label="上一首"
              >
                <SkipBack className="size-4.5" />
              </button>

              <button
                type="button"
                onClick={() => void togglePlayback()}
                className={`inline-flex size-14 items-center justify-center rounded-full border text-white transition-all hover:scale-[1.03] ${
                  isPlaying
                    ? "border-cyan-300/24 bg-[linear-gradient(180deg,rgba(207,250,254,0.28),rgba(34,211,238,0.18))] shadow-[0_0_28px_rgba(34,211,238,0.22)]"
                    : "border-white/18 bg-[linear-gradient(180deg,rgba(255,255,255,0.26),rgba(125,211,252,0.18))] shadow-[0_10px_24px_rgba(96,165,250,0.2)]"
                }`}
                aria-label={isPlaying ? "暂停" : "播放"}
              >
                {isPlaying ? <Pause className="size-7" /> : <Play className="ml-0.5 size-7" />}
              </button>

              <button
                type="button"
                onClick={handleNextTrack}
                className="inline-flex size-10 items-center justify-center rounded-full border border-white/12 bg-white/10 text-zinc-100 transition-all hover:bg-white/16 hover:text-white"
                aria-label="下一首"
              >
                <SkipForward className="size-4.5" />
              </button>
            </div>

            <div className="flex min-w-[9rem] items-center gap-2.5 rounded-full border border-white/10 bg-white/7 px-3 py-2">
              <Volume2 className="size-4 shrink-0 text-zinc-300" />
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onInput={(event) => setVolumeLevel(Number((event.target as HTMLInputElement).value))}
                onChange={(event) => setVolumeLevel(Number(event.target.value))}
                className="bgm-volume-range block w-full"
                style={{ "--range-progress": `${volume}%` } as CSSProperties}
                aria-label="音量"
              />
            </div>
          </div>
        </div>
      </div>

      <div className={playlistClass}>
        <div className="flex h-full min-h-0 flex-col">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] tracking-[0.24em] text-sky-100/80 uppercase">播放列表</p>
              <h4 className="mt-2 text-lg font-semibold text-white">全部曲目</h4>
            </div>
            <button
              type="button"
              onClick={() => setPlaylistOpen(false)}
              className="inline-flex size-8 items-center justify-center rounded-full border border-white/10 bg-white/6 text-zinc-200 transition-all hover:bg-white/12"
              aria-label="关闭播放列表"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="scrollbar-hidden mt-4 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
            {tracks.map((track, index) => {
              const isCurrent = index === currentTrackIndex;
              const isNewlyUploaded = track.id === highlightedTrackId;

              return (
                <button
                  key={track.id}
                  ref={isNewlyUploaded ? highlightedTrackRef : null}
                  type="button"
                  onClick={() => {
                    void playTrackAt(index);
                    setPlaylistOpen(false);
                  }}
                  className={`w-full rounded-2xl border px-4 py-3 text-left transition-all ${
                    isCurrent
                      ? "border-cyan-300/20 bg-cyan-300/10 text-white shadow-[0_0_24px_rgba(34,211,238,0.12)]"
                      : isNewlyUploaded
                        ? "border-emerald-300/25 bg-emerald-300/10 text-white shadow-[0_0_24px_rgba(16,185,129,0.16)]"
                        : "border-white/8 bg-white/4 text-zinc-200 hover:bg-white/8"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">{track.title}</p>
                    {isNewlyUploaded ? (
                      <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2 py-0.5 text-[10px] tracking-[0.18em] text-emerald-100 uppercase">
                        New
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{track.artist}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className={uploadClass}>
        <div className="flex h-full min-h-0 flex-col">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] tracking-[0.24em] text-sky-100/80 uppercase">音乐上传</p>
              <h4 className="mt-2 text-lg font-semibold text-white">加入 BGM 曲库</h4>
            </div>
            <button
              type="button"
              onClick={() => setUploadOpen(false)}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/6 text-zinc-200 transition-all hover:bg-white/12"
              aria-label="关闭音乐上传面板"
            >
              <X className="size-4" />
            </button>
          </div>

          <p className="mt-4 text-sm leading-7 text-zinc-400">
            管理员或超级管理员可连续点击唱片三次打开上传面板。支持 mp3、wav、ogg、m4a、flac、aac。
          </p>

          <form ref={uploadFormRef} onSubmit={handleUploadSubmit} className="mt-5 flex min-h-0 flex-1 flex-col gap-4">
            <div className="scrollbar-hidden min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
              <label className="block">
                <span className="mb-2 block text-sm text-zinc-200">选择音乐文件</span>
                <input
                  ref={uploadInputRef}
                  name="file"
                  type="file"
                  accept=".mp3,.wav,.ogg,.m4a,.flac,.aac,audio/*"
                  onChange={(event) => {
                    setUploadMessage("");
                    setSelectedFileName(event.target.files?.[0]?.name ?? "");
                  }}
                  className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-zinc-200 file:mr-4 file:rounded-full file:border-0 file:bg-sky-300/14 file:px-3 file:py-2 file:text-sky-100"
                />
              </label>

              <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                <p className="text-xs tracking-[0.2em] text-zinc-500 uppercase">当前选择</p>
                <p className="mt-2 break-all text-sm text-zinc-200">
                  {selectedFileName ? shortName(selectedFileName) : "尚未选择音乐文件"}
                </p>
              </div>

              {uploadMessage ? (
                <div className="rounded-2xl border border-white/10 bg-white/6 px-4 py-3 text-sm text-zinc-200">
                  {uploadMessage}
                </div>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={uploading || !selectedFileName}
              className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-sky-300/20 bg-sky-300/12 px-4 py-3 text-sm font-medium text-sky-100 transition-colors hover:bg-sky-300/18 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Upload className="size-4" />
              {uploading ? "上传中..." : "上传到曲库"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
