import { URLS, WEATHER_THEME_CLASSES } from "./constants.js";
import { state } from "./state.js";

export function buildWeatherIcon(iconCode) {
  return `${URLS.icon}${iconCode}@2x.png`;
}

export function formatReadableDate(unixTime, timezoneOffsetInSeconds) {
  const localTime = new Date((unixTime + timezoneOffsetInSeconds) * 1000);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC"
  }).format(localTime);
}

export function formatClockTime(unixTime, timezoneOffsetInSeconds) {
  const localTime = new Date((unixTime + timezoneOffsetInSeconds) * 1000);
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC"
  }).format(localTime);
}

export function formatForecastDay(dateText) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC"
  }).format(new Date(dateText));
}

export function formatHourlyTime(dateText) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    hour12: true
  }).format(new Date(dateText));
}

export function formatTemperature(value) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "--";
  }
  return `${Math.round(value)}${state.currentUnit === "imperial" ? "\u00B0F" : "\u00B0C"}`;
}

export function formatWindSpeed(value) {
  return `${Math.round(value)} ${state.currentUnit === "imperial" ? "mph" : "m/s"}`;
}

export function getDateKeyFromUnix(unixTime, timezoneOffsetInSeconds) {
  const localTime = new Date((unixTime + timezoneOffsetInSeconds) * 1000);
  const year = localTime.getUTCFullYear();
  const month = String(localTime.getUTCMonth() + 1).padStart(2, "0");
  const day = String(localTime.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function normalizeConditionLabel(description) {
  return description
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function getAqiLabel(index) {
  if (index === 1) return "Good";
  if (index === 2) return "Fair";
  if (index === 3) return "Moderate";
  if (index === 4) return "Poor";
  if (index === 5) return "Very Poor";
  return "Unavailable";
}

export function estimateDewPoint(tempCelsius, humidityPercent) {
  const a = 17.27;
  const b = 237.7;
  const alpha = ((a * tempCelsius) / (b + tempCelsius)) + Math.log(humidityPercent / 100);
  return (b * alpha) / (a - alpha);
}

export function applyWeatherTheme(mainCondition) {
  document.body.classList.remove(...WEATHER_THEME_CLASSES);
  if (mainCondition) {
    document.body.classList.add(`weather-${mainCondition.toLowerCase()}`);
  }
}
