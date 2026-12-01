export function themeFromHour(h = new Date().getHours()) {
  if (h >= 5 && h < 11) return "morning";
  if (h >= 11 && h < 17) return "afternoon";
  if (h >= 17 && h < 19) return "evening";
  return "night";
}

const ICON_DIR = "./src/assets/icons";
export const FALLBACK_ICON = "cloudy";

export function getWeatherIcon(iconId) {
  return `${ICON_DIR}/${iconId || FALLBACK_ICON}.svg`;
}

export function formatWeekday(dateStr) {
  return new Date(`${dateStr}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    timeZone: "UTC",
  });
}

export function formatHour(epochSeconds, timeZone) {
  return new Date(epochSeconds * 1000).toLocaleTimeString("en-US", {
    hour: "2-digit",
    hour12: true,
    timeZone,
  });
}

export function nextHours(days, nowEpoch, count = 24) {
  return days
    .flatMap((d) => d.hours)
    .filter((h) => h.epoch > nowEpoch)
    .slice(0, count);
}

export function lastHours(yesterdayHours, days, nowEpoch, count = 24) {
  return [...yesterdayHours, ...(days[0]?.hours ?? [])].filter((h) => h.epoch <= nowEpoch).slice(-count);
}
