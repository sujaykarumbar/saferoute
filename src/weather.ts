// Procedural weather generator tied to the current date.
// This gives the UI a live, deterministic feed without external APIs.

export interface WeatherSnapshot {
  current: {
    temp: number;
    condition: string;
    humidity: number;
    wind: number;
    visibility: number;
    iconKey: string;
  };
  forecast: { day: string; high: number; low: number; rain: number; iconKey: string }[];
  floodRisk: "Low" | "Moderate" | "High";
  heatAlert: boolean;
}

function seeded(min: number, max: number, seed: number) {
  const t = Math.sin(seed) * 10000;
  const r = t - Math.floor(t);
  return Math.floor(min + r * (max - min));
}

function dayName(offset: number) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString(undefined, { weekday: "short" });
}

export function getWeather(date: Date = new Date()): WeatherSnapshot {
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  const baseTemp = 26 + Math.sin(dayOfYear / 30) * 4;
  const temp = seeded(baseTemp - 1, baseTemp + 3, dayOfYear);
  const humidity = seeded(55, 88, dayOfYear + 7);
  const wind = seeded(6, 18, dayOfYear + 13);
  const visibility = seeded(3, 9, dayOfYear + 19);

  const rainNow = humidity > 75 && temp < 30;
  const condition = rainNow ? (humidity > 85 ? "Heavy rain" : "Light rain") : humidity > 80 ? "Cloudy" : "Mostly clear";
  const iconKey = rainNow ? "rain" : humidity > 80 ? "cloud" : "clear";

  const forecast = Array.from({ length: 5 }, (_, i) => {
    const high = seeded(baseTemp - 1 + i, baseTemp + 4 + i, dayOfYear + i * 5);
    const low = high - seeded(4, 7, dayOfYear + i * 3);
    const rain = seeded(10, 95, dayOfYear + i * 11);
    const fIcon = rain > 70 ? "rain" : rain > 30 ? "cloud" : "clear";
    return { day: dayName(i), high, low, rain, iconKey: fIcon };
  });

  const floodRisk: "Low" | "Moderate" | "High" = humidity > 85 ? "High" : humidity > 75 ? "Moderate" : "Low";
  const heatAlert = temp > 33;

  return {
    current: { temp, condition, humidity, wind, visibility, iconKey },
    forecast,
    floodRisk,
    heatAlert,
  };
}