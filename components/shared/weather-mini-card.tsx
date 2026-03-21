import { headers } from "next/headers";

import { WeatherMiniCardClient } from "@/components/shared/weather-mini-card-client";

type WeatherVisual = "sunny" | "cloudy" | "rainy" | "storm" | "snow" | "fog";

type WeatherPayload = {
  temperature: number;
  condition: string;
  cityLabel: string;
  localEpochSeconds: number;
  visual: WeatherVisual;
};

type AlmanacPayload = {
  festivals: string;
  dayLuck: string;
  solarTerm: string;
  lunarYear: string;
  lunarMonth: string;
  lunarDay: string;
  dayElement: string;
};

const DEFAULT_CITY_LABEL = "中国，广东，珠海，香洲区";
const DEFAULT_QUERY = "Xiangzhou, Zhuhai, Guangdong, China";

const DEFAULT_WEATHER: WeatherPayload = {
  temperature: 23,
  condition: "晴朗",
  cityLabel: DEFAULT_CITY_LABEL,
  localEpochSeconds: Math.floor(Date.now() / 1000),
  visual: "sunny",
};

const DEFAULT_ALMANAC: AlmanacPayload = {
  festivals: "世界森林日 世界睡眠日 国际消除种族歧视日",
  dayLuck: "吉",
  solarTerm: "春分 第2天 （距下一个节气“清明”，还有15天）",
  lunarYear: "二零二六",
  lunarMonth: "二月",
  lunarDay: "初三",
  dayElement: "沙中金",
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

function resolveVisual(conditionCode: number): WeatherVisual {
  if (conditionCode === 1000) return "sunny";
  if ([1003, 1006, 1009].includes(conditionCode)) return "cloudy";
  if (
    [
      1063, 1072, 1150, 1153, 1168, 1171, 1180, 1183, 1186, 1189, 1192, 1195, 1240, 1243,
      1246,
    ].includes(conditionCode)
  ) {
    return "rainy";
  }
  if ([1087, 1273, 1276, 1279, 1282].includes(conditionCode)) return "storm";
  if ([1066, 1069, 1114, 1117, 1210, 1213, 1216, 1219, 1222, 1225, 1255, 1258].includes(conditionCode)) {
    return "snow";
  }
  if ([1030, 1135, 1147].includes(conditionCode)) return "fog";
  return "sunny";
}

function translateCondition(conditionCode: number, fallbackText?: string) {
  const labels: Record<number, string> = {
    1000: "晴朗",
    1003: "局部多云",
    1006: "多云",
    1009: "阴天",
    1030: "轻雾",
    1063: "可能有小雨",
    1066: "可能有小雪",
    1069: "可能有雨夹雪",
    1072: "可能有冻雨",
    1087: "可能有雷暴",
    1114: "风吹雪",
    1117: "暴风雪",
    1135: "雾",
    1147: "冻雾",
    1150: "零星毛毛雨",
    1153: "毛毛雨",
    1168: "冻毛毛雨",
    1171: "强冻毛毛雨",
    1180: "零星小雨",
    1183: "小雨",
    1186: "间歇中雨",
    1189: "中雨",
    1192: "间歇大雨",
    1195: "大雨",
    1210: "零星小雪",
    1213: "小雪",
    1216: "间歇中雪",
    1219: "中雪",
    1222: "间歇大雪",
    1225: "大雪",
    1240: "阵雨",
    1243: "较大阵雨",
    1246: "暴雨",
    1255: "阵雪",
    1258: "强阵雪",
    1273: "雷阵雨",
    1276: "强雷阵雨",
    1279: "雷阵雪",
    1282: "强雷阵雪",
  };

  return labels[conditionCode] ?? fallbackText ?? DEFAULT_WEATHER.condition;
}

function formatLocation(name?: string, region?: string, country?: string) {
  const pieces = [country, region, name].filter(Boolean);
  return pieces.length > 0 ? pieces.join("，") : DEFAULT_CITY_LABEL;
}

async function resolveWeather(): Promise<WeatherPayload> {
  const apiKey = process.env.WEATHERAPI_KEY;

  if (!apiKey) {
    return DEFAULT_WEATHER;
  }

  const headerStore = await headers();
  const forwardedFor = headerStore.get("x-forwarded-for");
  const realIp = headerStore.get("x-real-ip");
  const rawIp = (forwardedFor?.split(",")[0] ?? realIp ?? "").trim();
  const query = isPublicIp(rawIp) ? rawIp : DEFAULT_QUERY;

  try {
    const response = await fetch(
      `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${encodeURIComponent(query)}&aqi=no`,
      { cache: "no-store" },
    );

    if (!response.ok) {
      throw new Error("weatherapi request failed");
    }

    const data = (await response.json()) as {
      location?: {
        name?: string;
        region?: string;
        country?: string;
        localtime_epoch?: number;
      };
      current?: {
        temp_c?: number;
        condition?: {
          text?: string;
          code?: number;
        };
      };
    };

    const location = data.location;
    const current = data.current;

    if (
      typeof current?.temp_c !== "number" ||
      typeof location?.localtime_epoch !== "number" ||
      typeof current.condition?.code !== "number"
    ) {
      throw new Error("weatherapi payload invalid");
    }

    return {
      temperature: Math.round(current.temp_c),
      condition: translateCondition(current.condition.code, current.condition.text),
      cityLabel: formatLocation(location.name, location.region, location.country),
      localEpochSeconds: location.localtime_epoch,
      visual: resolveVisual(current.condition.code),
    };
  } catch {
    return DEFAULT_WEATHER;
  }
}

async function resolveAlmanac(): Promise<AlmanacPayload> {
  try {
    const response = await fetch(
      "https://cn.apihz.cn/api/time/getday.php?id=10014277&key=466228bb596d73af8d55a8c550ed3e35",
      { cache: "no-store" },
    );

    if (!response.ok) {
      throw new Error("almanac request failed");
    }

    const data = (await response.json()) as {
      jieri?: string;
      DAYTIANSHENLUCK?: string;
      jieqimsg?: string;
      nnian?: string;
      nyue?: string;
      nri?: string;
      riwuxing?: string;
    };

    return {
      festivals: data.jieri?.trim() || DEFAULT_ALMANAC.festivals,
      dayLuck: data.DAYTIANSHENLUCK?.trim() || DEFAULT_ALMANAC.dayLuck,
      solarTerm: data.jieqimsg?.trim() || DEFAULT_ALMANAC.solarTerm,
      lunarYear: data.nnian?.trim() || DEFAULT_ALMANAC.lunarYear,
      lunarMonth: data.nyue?.trim() || DEFAULT_ALMANAC.lunarMonth,
      lunarDay: data.nri?.trim() || DEFAULT_ALMANAC.lunarDay,
      dayElement: data.riwuxing?.trim() || DEFAULT_ALMANAC.dayElement,
    };
  } catch {
    return DEFAULT_ALMANAC;
  }
}

export async function WeatherMiniCard() {
  const [weather, almanac] = await Promise.all([resolveWeather(), resolveAlmanac()]);

  return (
    <WeatherMiniCardClient
      cityLabel={weather.cityLabel}
      condition={weather.condition}
      temperature={weather.temperature}
      initialEpochSeconds={weather.localEpochSeconds}
      visual={weather.visual}
      festivals={almanac.festivals}
      dayLuck={almanac.dayLuck}
      solarTerm={almanac.solarTerm}
      lunarYear={almanac.lunarYear}
      lunarMonth={almanac.lunarMonth}
      lunarDay={almanac.lunarDay}
      dayElement={almanac.dayElement}
    />
  );
}
