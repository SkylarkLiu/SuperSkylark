"use client";

import {
  useCallback,
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { hasMinimumRole, normalizeRole, type AppRole } from "@/lib/auth/roles";
import type { MusicTrack } from "@/lib/music/types";

type BgmPlayerContextValue = {
  title: string;
  artist: string;
  src: string;
  isPlaying: boolean;
  duration: number;
  currentTime: number;
  volume: number;
  hasEngaged: boolean;
  autoplayReady: boolean;
  currentTrackIndex: number;
  tracks: MusicTrack[];
  userRole: AppRole;
  canUploadTracks: boolean;
  togglePlayback: () => Promise<void>;
  seekTo: (value: number) => void;
  setVolumeLevel: (value: number) => void;
  playTrackAt: (index: number) => Promise<void>;
  refreshLibrary: () => Promise<void>;
};

const DEFAULT_TRACK: MusicTrack = {
  id: "space-lion.mp3",
  title: "Space Lion",
  artist: "Seatbelts",
  src: "/music/Space%20Lion.mp3",
  filename: "Space Lion.mp3",
};

const BgmPlayerContext = createContext<BgmPlayerContextValue | null>(null);

export function BgmPlayerProvider({
  children,
  initialUserRole,
}: {
  children: ReactNode;
  initialUserRole?: string | null;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const autoplayAttemptedRef = useRef(false);
  const currentTrackFilenameRef = useRef(DEFAULT_TRACK.filename);
  const trackCountRef = useRef(1);

  const userRole = normalizeRole(initialUserRole);
  const canUploadTracks = hasMinimumRole(userRole, "admin");

  const [tracks, setTracks] = useState<MusicTrack[]>([DEFAULT_TRACK]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [autoplayReady, setAutoplayReady] = useState(false);
  const [volume, setVolume] = useState(() => {
    if (typeof window === "undefined") {
      return 20;
    }

    const savedVolume = window.localStorage.getItem("superskylark-bgm-volume");
    const numericVolume = Number(savedVolume);

    return Number.isFinite(numericVolume) ? Math.min(Math.max(numericVolume, 0), 100) : 20;
  });
  const [hasEngaged, setHasEngaged] = useState(false);

  const currentTrack = tracks[currentTrackIndex] ?? DEFAULT_TRACK;

  useEffect(() => {
    currentTrackFilenameRef.current = currentTrack.filename;
  }, [currentTrack.filename]);

  useEffect(() => {
    trackCountRef.current = tracks.length;
  }, [tracks.length]);

  const refreshLibrary = useCallback(async () => {
    try {
      const response = await fetch("/api/music-library", { cache: "no-store" });

      if (!response.ok) {
        return;
      }

      const payload = (await response.json()) as { tracks?: MusicTrack[] };
      const nextTracks = payload.tracks?.length ? payload.tracks : [DEFAULT_TRACK];
      const currentFilename = currentTrackFilenameRef.current;
      const nextIndex = nextTracks.findIndex((track) => track.filename === currentFilename);

      setTracks(nextTracks);
      setCurrentTrackIndex(nextIndex >= 0 ? nextIndex : 0);
    } catch {
      setTracks((current) => (current.length ? current : [DEFAULT_TRACK]));
    }
  }, []);

  useEffect(() => {
    const refreshTimer = window.setTimeout(() => {
      void refreshLibrary();
    }, 0);

    return () => {
      window.clearTimeout(refreshTimer);
    };
  }, [refreshLibrary]);

  useEffect(() => {
    const audio = audioRef.current;

    if (!audio) {
      return;
    }

    audio.volume = volume / 100;
  }, [volume]);

  useEffect(() => {
    window.localStorage.setItem("superskylark-bgm-volume", String(volume));
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;

    if (!audio) {
      return;
    }

    const syncDuration = () => {
      const nextDuration = Number.isFinite(audio.duration) ? audio.duration : 0;
      setDuration(nextDuration);
      setAutoplayReady(nextDuration > 0);
    };

    const syncTime = () => {
      setCurrentTime(audio.currentTime);
    };

    const handlePlay = () => {
      setHasEngaged(true);
      setIsPlaying(true);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handleEnded = () => {
      setCurrentTime(0);
      setCurrentTrackIndex((currentIndex) => {
        const total = trackCountRef.current || 1;
        return (currentIndex + 1) % total;
      });
    };

    audio.addEventListener("loadedmetadata", syncDuration);
    audio.addEventListener("loadeddata", syncDuration);
    audio.addEventListener("durationchange", syncDuration);
    audio.addEventListener("canplay", syncDuration);
    audio.addEventListener("timeupdate", syncTime);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("ended", handleEnded);

    syncDuration();
    syncTime();

    return () => {
      audio.removeEventListener("loadedmetadata", syncDuration);
      audio.removeEventListener("loadeddata", syncDuration);
      audio.removeEventListener("durationchange", syncDuration);
      audio.removeEventListener("canplay", syncDuration);
      audio.removeEventListener("timeupdate", syncTime);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("ended", handleEnded);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;

    if (!audio) {
      return;
    }

    audio.src = currentTrack.src;
    audio.load();
    queueMicrotask(() => {
      setCurrentTime(0);
      setDuration(0);
      setAutoplayReady(false);
    });

    if (hasEngaged || autoplayAttemptedRef.current) {
      void audio.play().catch(() => {
        setIsPlaying(false);
      });
    }
  }, [currentTrack.src, hasEngaged]);

  useEffect(() => {
    const audio = audioRef.current;

    if (!audio || autoplayAttemptedRef.current) {
      return;
    }

    autoplayAttemptedRef.current = true;

    void audio.play().then(() => {
      setHasEngaged(true);
      setIsPlaying(true);
    }).catch(() => {
      setIsPlaying(false);
    });
  }, []);

  async function togglePlayback() {
    const audio = audioRef.current;

    if (!audio) {
      return;
    }

    setHasEngaged(true);

    if (audio.paused) {
      await audio.play();
      setIsPlaying(true);
      return;
    }

    audio.pause();
    setIsPlaying(false);
  }

  function seekTo(value: number) {
    const audio = audioRef.current;

    if (!audio) {
      return;
    }

    const safeDuration = Number.isFinite(audio.duration) ? audio.duration : duration;

    if (!Number.isFinite(safeDuration) || safeDuration <= 0) {
      return;
    }

    const nextTime = Math.min(Math.max(value, 0), safeDuration);
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  }

  function setVolumeLevel(value: number) {
    setVolume(Math.min(Math.max(value, 0), 100));
  }

  async function playTrackAt(index: number) {
    if (!tracks[index]) {
      return;
    }

    setCurrentTrackIndex(index);
    setHasEngaged(true);
  }

  return (
    <BgmPlayerContext.Provider
      value={{
        title: currentTrack.title,
        artist: currentTrack.artist,
        src: currentTrack.src,
        isPlaying,
        duration,
        currentTime,
        volume,
        hasEngaged,
        autoplayReady,
        currentTrackIndex,
        tracks,
        userRole,
        canUploadTracks,
        togglePlayback,
        seekTo,
        setVolumeLevel,
        playTrackAt,
        refreshLibrary,
      }}
    >
      {children}
      <audio ref={audioRef} src={currentTrack.src} preload="auto" />
    </BgmPlayerContext.Provider>
  );
}

export function useBgmPlayer() {
  const context = useContext(BgmPlayerContext);

  if (!context) {
    throw new Error("useBgmPlayer must be used within BgmPlayerProvider");
  }

  return context;
}
