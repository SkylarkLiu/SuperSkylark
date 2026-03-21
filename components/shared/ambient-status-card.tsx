import { headers } from "next/headers";

import { CloudMoon, MapPin, Orbit } from "lucide-react";

import { BgmControlCard } from "@/components/shared/bgm-control-card";

type GeoResult = {
  city?: string;
  region?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  source: "ip" | "fallback";
};

type WeatherResult = {
  temperature: number;
  weatherCode: number;
  cityLabel: string;
  source: "live" | "fallback";
};

const FALLBACK_GEO: GeoResult = {
  city: "Shanghai",
  region: "Shanghai",
  country: "China",
  latitude: 31.2304,
  longitude: 121.4737,
  source: "fallback",
};

function isPublicIp(ip: string) {
  if (!ip) return false;
  if (ip === "::1" || ip === "127.0.0.1") return false;
  if (ip.startsWith("10.") || ip.startsWith("192.168.") || ip.startsWith("127.")) return false;
  if (ip.startsWith("172.")) {
    const second = Number(ip.split(".")[1]);
    if (second >= 16 && second <= 31) return false;
  }
  if (ip.startsWith("::ffff:")) {
    return isPublicIp(ip.replace("::ffff:", ""));
  }
  if (ip.startsWith("fc") || ip.startsWith("fd")) return false;
  return true;
}

function weatherLabel(code: number) {
  const mapping: Record<number, string> = {
    0: "Clear",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Dense Fog",
    51: "Light Drizzle",
    53: "Drizzle",
    55: "Heavy Drizzle",
    61: "Light Rain",
    63: "Rain",
    65: "Heavy Rain",
    71: "Light Snow",
    73: "Snow",
    75: "Heavy Snow",
    80: "Rain Showers",
    81: "Heavy Showers",
    82: "Violent Showers",
    95: "Thunderstorm",
    96: "Storm + Hail",
    99: "Extreme Storm",
  };

  return mapping[code] ?? "Atmospheric Shift";
}

async function resolveGeoFromIp(): Promise<GeoResult> {
  const headerStore = await headers();
  const forwardedFor = headerStore.get("x-forwarded-for");
  const realIp = headerStore.get("x-real-ip");
  const ip = (forwardedFor?.split(",")[0] ?? realIp ?? "").trim();

  if (!isPublicIp(ip)) {
    return FALLBACK_GEO;
  }

  try {
    const response = await fetch(`https://ipwho.is/${ip}`, {
      next: { revalidate: 1800 },
    });

    if (!response.ok) {
      return FALLBACK_GEO;
    }

    const data = (await response.json()) as {
      success?: boolean;
      city?: string;
      region?: string;
      country?: string;
      latitude?: number;
      longitude?: number;
    };

    if (!data.success || typeof data.latitude !== "number" || typeof data.longitude !== "number") {
      return FALLBACK_GEO;
    }

    return {
      city: data.city,
      region: data.region,
      country: data.country,
      latitude: data.latitude,
      longitude: data.longitude,
      source: "ip",
    };
  } catch {
    return FALLBACK_GEO;
  }
}

async function resolveWeather(): Promise<WeatherResult> {
  const geo = await resolveGeoFromIp();

  try {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${geo.latitude}&longitude=${geo.longitude}&current=temperature_2m,weather_code`,
      {
        next: { revalidate: 1800 },
      },
    );

    if (!response.ok) {
      throw new Error("weather fetch failed");
    }

    const data = (await response.json()) as {
      current?: {
        temperature_2m?: number;
        weather_code?: number;
      };
    };

    if (
      typeof data.current?.temperature_2m !== "number" ||
      typeof data.current?.weather_code !== "number"
    ) {
      throw new Error("weather payload invalid");
    }

    return {
      temperature: Math.round(data.current.temperature_2m),
      weatherCode: data.current.weather_code,
      cityLabel: [geo.city, geo.region, geo.country].filter(Boolean).join(", "),
      source: geo.source === "ip" ? "live" : "fallback",
    };
  } catch {
    return {
      temperature: 23,
      weatherCode: 1,
      cityLabel: [geo.city, geo.region, geo.country].filter(Boolean).join(", "),
      source: "fallback",
    };
  }
}

export async function AmbientStatusCard() {
  const weather = await resolveWeather();

  return (
    <div className="rounded-[28px] border border-white/10 bg-gradient-to-br from-white/7 via-white/[0.045] to-transparent p-6 shadow-[0_0_40px_rgba(56,189,248,0.08)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium tracking-[0.22em] text-zinc-400 uppercase">
            Atmosphere Node
          </p>
          <h3 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-white">
            环境状态卡
          </h3>
        </div>

        <div className="rounded-full border border-sky-300/16 bg-sky-300/10 p-3 text-sky-100">
          <Orbit className="size-5" />
        </div>
      </div>

      <div className="mt-6 grid gap-4">
        <div className="rounded-3xl border border-white/8 bg-black/16 p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs tracking-[0.24em] text-sky-200 uppercase">IP Weather</p>
              <div className="mt-3 flex items-end gap-3">
                <span className="text-4xl font-semibold tracking-[-0.05em] text-white">
                  {weather.temperature}°
                </span>
                <span className="pb-1 text-sm text-zinc-300">{weatherLabel(weather.weatherCode)}</span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/8 bg-white/5 p-3 text-cyan-200">
              <CloudMoon className="size-6" />
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-sm text-zinc-400">
            <MapPin className="size-4" />
            <span>{weather.cityLabel || "Location Signal Pending"}</span>
          </div>

          <p className="mt-3 text-xs leading-6 text-zinc-500">
            {weather.source === "live"
              ? "Weather is inferred from the current access IP and refreshed periodically."
              : "Local preview or geo lookup fallback is active. Live IP weather will resume in deployment."}
          </p>
        </div>

        <BgmControlCard
          title="Space Lion"
          artist="Seatbelts"
          src="/music/Space%20Lion.mp3"
        />
      </div>
    </div>
  );
}
