"use client";

import { useEffect, useMemo, useState } from "react";

import {
  Cloud,
  CloudFog,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  MapPin,
  Zap,
} from "lucide-react";

type WeatherVisual = "sunny" | "cloudy" | "rainy" | "storm" | "snow" | "fog";

type WeatherMiniCardClientProps = {
  cityLabel: string;
  condition: string;
  temperature: number;
  initialEpochSeconds: number;
  visual: WeatherVisual;
  festivals: string;
  dayLuck: string;
  solarTerm: string;
  lunarYear: string;
  lunarMonth: string;
  lunarDay: string;
  dayElement: string;
};

const visualMap = {
  sunny: {
    Icon: CloudSun,
    shell:
      "border-sky-300/14 bg-[radial-gradient(circle_at_top_right,rgba(125,211,252,0.22),transparent_28%),linear-gradient(145deg,rgba(255,255,255,0.07),rgba(255,255,255,0.03))] shadow-[0_18px_40px_rgba(8,22,48,0.3)]",
    badge: "border-cyan-300/20 bg-cyan-300/10 text-cyan-100 shadow-[0_0_24px_rgba(103,232,249,0.18)]",
    accent: "text-sky-200",
    luck: "from-emerald-300/28 to-sky-300/10 text-emerald-50 border-emerald-300/24",
  },
  cloudy: {
    Icon: Cloud,
    shell:
      "border-slate-300/14 bg-[radial-gradient(circle_at_top_right,rgba(148,163,184,0.22),transparent_28%),linear-gradient(145deg,rgba(255,255,255,0.06),rgba(255,255,255,0.025))] shadow-[0_18px_40px_rgba(6,14,30,0.32)]",
    badge: "border-slate-300/20 bg-slate-200/10 text-slate-100 shadow-[0_0_24px_rgba(148,163,184,0.18)]",
    accent: "text-slate-200",
    luck: "from-slate-200/24 to-sky-100/8 text-slate-50 border-slate-200/20",
  },
  rainy: {
    Icon: CloudRain,
    shell:
      "border-cyan-400/14 bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.18),transparent_26%),linear-gradient(145deg,rgba(19,42,74,0.66),rgba(255,255,255,0.03))] shadow-[0_18px_40px_rgba(3,16,36,0.36)]",
    badge: "border-cyan-300/20 bg-cyan-300/10 text-cyan-100 shadow-[0_0_24px_rgba(34,211,238,0.2)]",
    accent: "text-cyan-200",
    luck: "from-cyan-300/24 to-sky-300/8 text-cyan-50 border-cyan-300/22",
  },
  storm: {
    Icon: Zap,
    shell:
      "border-violet-300/14 bg-[radial-gradient(circle_at_top_right,rgba(167,139,250,0.2),transparent_26%),linear-gradient(145deg,rgba(29,20,63,0.7),rgba(255,255,255,0.03))] shadow-[0_18px_42px_rgba(10,8,30,0.42)]",
    badge:
      "border-violet-300/20 bg-violet-300/10 text-violet-100 shadow-[0_0_24px_rgba(167,139,250,0.2)]",
    accent: "text-violet-200",
    luck: "from-violet-300/24 to-fuchsia-300/8 text-violet-50 border-violet-300/22",
  },
  snow: {
    Icon: CloudSnow,
    shell:
      "border-sky-200/16 bg-[radial-gradient(circle_at_top_right,rgba(224,242,254,0.18),transparent_26%),linear-gradient(145deg,rgba(36,48,74,0.66),rgba(255,255,255,0.035))] shadow-[0_18px_40px_rgba(8,20,40,0.34)]",
    badge: "border-sky-100/20 bg-sky-100/10 text-sky-50 shadow-[0_0_24px_rgba(224,242,254,0.18)]",
    accent: "text-sky-100",
    luck: "from-sky-100/24 to-white/8 text-sky-50 border-sky-100/22",
  },
  fog: {
    Icon: CloudFog,
    shell:
      "border-zinc-300/12 bg-[radial-gradient(circle_at_top_right,rgba(161,161,170,0.16),transparent_28%),linear-gradient(145deg,rgba(46,46,58,0.68),rgba(255,255,255,0.025))] shadow-[0_18px_38px_rgba(8,12,22,0.34)]",
    badge: "border-zinc-300/18 bg-zinc-100/8 text-zinc-100 shadow-[0_0_20px_rgba(161,161,170,0.18)]",
    accent: "text-zinc-200",
    luck: "from-zinc-200/20 to-white/6 text-zinc-50 border-zinc-200/18",
  },
} satisfies Record<
  WeatherVisual,
  {
    Icon: typeof CloudMoon;
    shell: string;
    badge: string;
    accent: string;
    luck: string;
  }
>;

function formatClock(epochSeconds: number) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date(epochSeconds * 1000));
}

export function WeatherMiniCardClient({
  cityLabel,
  condition,
  temperature,
  initialEpochSeconds,
  visual,
  festivals,
  dayLuck,
  solarTerm,
  lunarYear,
  lunarMonth,
  lunarDay,
  dayElement,
}: WeatherMiniCardClientProps) {
  const [epochSeconds, setEpochSeconds] = useState(initialEpochSeconds);

  useEffect(() => {
    setEpochSeconds(initialEpochSeconds);
  }, [initialEpochSeconds]);

  useEffect(() => {
    const browserEpochSeconds = Math.floor(Date.now() / 1000);

    if (Math.abs(browserEpochSeconds - initialEpochSeconds) > 0) {
      setEpochSeconds(browserEpochSeconds);
    }
  }, [initialEpochSeconds]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setEpochSeconds(Math.floor(Date.now() / 1000));
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const theme = visualMap[visual];
  const formattedClock = useMemo(() => formatClock(epochSeconds), [epochSeconds]);
  const lunarLabel = `${lunarYear}年 ${lunarMonth}${lunarDay}`;

  return (
    <div
      className={`w-full max-w-[38rem] overflow-hidden rounded-[28px] border p-4 shadow-[0_12px_30px_rgba(4,12,28,0.22)] backdrop-blur-xl transition-colors ${theme.shell}`}
    >
      <div className="grid gap-4 md:grid-cols-[1fr_18rem]">
        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className={`text-[12px] tracking-[0.28em] uppercase ${theme.accent}`}>天气状态</p>
              <div className="mt-2 flex items-end gap-3">
                <span className="text-4xl font-semibold tracking-[-0.05em] text-white">{temperature}°</span>
                <span className="pb-1 text-lg text-zinc-200">{condition}</span>
              </div>
            </div>

            <div className={`rounded-2xl border p-2.5 ${theme.badge}`}>
              <theme.Icon className="size-5" />
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 text-base text-zinc-300">
            <MapPin className="size-4" />
            <span className="truncate">{cityLabel}</span>
          </div>

          <div className="mt-5 max-w-[16.5rem] rounded-[22px] border border-white/8 bg-black/10 px-4 py-3">
            <p className="text-[11px] tracking-[0.24em] text-zinc-500 uppercase">农历信息</p>
            <p className="mt-2 text-[1.15rem] font-medium text-zinc-100">{lunarLabel}</p>
            <p className="mt-1 text-base text-zinc-300">日五行：{dayElement}</p>
          </div>
        </div>

        <div>
          <div className="rounded-[24px] border border-white/8 bg-black/10 px-4 py-3">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] tracking-[0.24em] text-zinc-500 uppercase">今日节律</p>
                <p className="mt-2 text-base leading-7 text-zinc-200">{festivals}</p>
              </div>

              <div
                className={`shrink-0 rounded-2xl border bg-gradient-to-br px-4 py-2 text-center ${theme.luck}`}
              >
                <p className="text-[11px] tracking-[0.22em] uppercase text-white/70">吉日</p>
                <p className="mt-1 text-3xl font-semibold tracking-[0.18em] text-white">{dayLuck}</p>
              </div>
            </div>
          </div>

          <div className="mt-3 rounded-[22px] border border-white/8 bg-white/[0.03] px-4 py-3.5">
            <p className="text-[11px] tracking-[0.22em] text-zinc-500 uppercase">节气信息</p>
            <p className="mt-2 text-sm leading-7 text-zinc-100">{solarTerm}</p>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-[24px] border border-white/8 bg-black/10 px-4 py-3">
        <div className="flex flex-wrap items-start gap-4">
          <div>
            <p className="text-[11px] tracking-[0.24em] text-zinc-500 uppercase">当前时间</p>
            <p className="mt-1 text-[1.75rem] font-semibold tracking-[0.03em] text-zinc-100">
              {formattedClock}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
