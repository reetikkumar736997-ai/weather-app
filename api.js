import { API_KEY, URLS } from "./constants.js";
import { state } from "./state.js";

export async function fetchJson(url, queryParams) {
  const params = new URLSearchParams({
    appid: API_KEY,
    units: state.currentUnit,
    ...queryParams
  });

  let response;
  try {
    response = await fetch(`${url}?${params.toString()}`);
  } catch {
    throw new Error("NETWORK_ERROR");
  }

  const data = await response.json();
  if (!response.ok) {
    if (response.status === 401) throw new Error("INVALID_API_KEY");
    if (response.status === 404) throw new Error("CITY_NOT_FOUND");
    throw new Error(data.message || "REQUEST_FAILED");
  }

  return data;
}

export async function fetchOptionalOneCall(lat, lon) {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    units: state.currentUnit,
    exclude: "minutely,daily,alerts",
    appid: API_KEY
  });

  try {
    const response = await fetch(`${URLS.oneCall}?${params.toString()}`);
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

export async function fetchWeatherBundleByCity(city) {
  const [currentWeather, forecastData] = await Promise.all([
    fetchJson(URLS.currentWeather, { q: city }),
    fetchJson(URLS.forecast, { q: city })
  ]);

  const [airData, extendedData] = await Promise.all([
    fetchJson(URLS.airQuality, { lat: currentWeather.coord.lat, lon: currentWeather.coord.lon }),
    fetchOptionalOneCall(currentWeather.coord.lat, currentWeather.coord.lon)
  ]);

  return { currentWeather, forecastData, airData, extendedData };
}

export async function fetchWeatherBundleByCoords(latitude, longitude) {
  const [currentWeather, forecastData] = await Promise.all([
    fetchJson(URLS.currentWeather, { lat: latitude, lon: longitude }),
    fetchJson(URLS.forecast, { lat: latitude, lon: longitude })
  ]);

  const [airData, extendedData] = await Promise.all([
    fetchJson(URLS.airQuality, { lat: currentWeather.coord.lat, lon: currentWeather.coord.lon }),
    fetchOptionalOneCall(currentWeather.coord.lat, currentWeather.coord.lon)
  ]);

  return { currentWeather, forecastData, airData, extendedData };
}
