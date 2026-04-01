import { LIMITS } from "./constants.js";
import { dom } from "./dom.js";
import { state } from "./state.js";
import {
  applyWeatherTheme,
  buildWeatherIcon,
  estimateDewPoint,
  formatClockTime,
  formatForecastDay,
  formatHourlyTime,
  formatReadableDate,
  formatTemperature,
  formatWindSpeed,
  getAqiLabel,
  getDateKeyFromUnix,
  normalizeConditionLabel
} from "./utils.js";

export function setStatus(message, type = "info") {
  dom.statusMessage.textContent = message;
  dom.statusMessage.classList.toggle("is-error", type === "error");
}

export function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  dom.themeToggle.setAttribute("aria-pressed", String(isDark));
}

export function updateUnitToggle() {
  const showingFahrenheit = state.currentUnit === "imperial";
  dom.unitToggle.textContent = showingFahrenheit ? "Show \u00B0C" : "Show \u00B0F";
  dom.unitToggle.setAttribute("aria-pressed", String(showingFahrenheit));
}

export function hideSuggestions() {
  dom.suggestionList.hidden = true;
  dom.suggestionList.innerHTML = "";
  dom.cityInput.setAttribute("aria-expanded", "false");
  state.activeSuggestions = [];
  state.activeSuggestionIndex = -1;
}

export function renderSuggestions(suggestions, onSelect) {
  dom.suggestionList.innerHTML = "";
  state.activeSuggestionIndex = -1;

  if (suggestions.length === 0) {
    hideSuggestions();
    return;
  }

  state.activeSuggestions = suggestions;
  suggestions.forEach((city, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = city;
    button.addEventListener("click", () => onSelect(city));
    button.addEventListener("mouseenter", () => {
      state.activeSuggestionIndex = index;
      updateActiveSuggestion();
    });
    dom.suggestionList.appendChild(button);
  });

  dom.suggestionList.hidden = false;
  dom.cityInput.setAttribute("aria-expanded", "true");
}

export function updateActiveSuggestion() {
  const buttons = [...dom.suggestionList.querySelectorAll("button")];
  buttons.forEach((button, index) => {
    button.classList.toggle("is-active", index === state.activeSuggestionIndex);
  });
}

export function renderRecentSearches(searches, handlers) {
  dom.recentSearchList.innerHTML = "";
  dom.clearRecentButton.hidden = searches.length === 0;

  if (searches.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "recent-searches__empty";
    emptyState.textContent = "No recent searches yet.";
    dom.recentSearchList.appendChild(emptyState);
    return;
  }

  searches.forEach((city) => {
    const chip = document.createElement("div");
    const button = document.createElement("button");
    const removeButton = document.createElement("button");

    chip.className = "recent-chip";
    button.type = "button";
    button.textContent = city;
    removeButton.type = "button";
    removeButton.className = "recent-chip__remove";
    removeButton.setAttribute("aria-label", `Remove ${city} from recent searches`);
    removeButton.textContent = "x";

    button.addEventListener("click", () => handlers.onSelect(city));
    removeButton.addEventListener("click", () => handlers.onRemove(city));

    chip.append(button, removeButton);
    dom.recentSearchList.appendChild(chip);
  });
}

export function renderFavorites(favorites, handlers) {
  dom.favoriteCityList.innerHTML = "";

  if (favorites.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "recent-searches__empty";
    emptyState.textContent = "No favorite cities yet.";
    dom.favoriteCityList.appendChild(emptyState);
    return;
  }

  favorites.forEach((city) => {
    const chip = document.createElement("div");
    const button = document.createElement("button");
    const removeButton = document.createElement("button");

    chip.className = "favorite-chip";
    button.type = "button";
    button.textContent = city;
    removeButton.type = "button";
    removeButton.className = "favorite-chip__remove";
    removeButton.setAttribute("aria-label", `Remove ${city} from favorites`);
    removeButton.textContent = "x";

    button.addEventListener("click", () => handlers.onSelect(city));
    removeButton.addEventListener("click", () => handlers.onRemove(city));

    chip.append(button, removeButton);
    dom.favoriteCityList.appendChild(chip);
  });
}

export function clearWeatherView() {
  state.currentWeatherData = null;
  state.currentForecastData = null;
  state.currentAirQualityData = null;
  state.currentExtendedData = null;
  dom.weatherCard.hidden = true;
  dom.hourlySection.hidden = true;
  dom.insightsSection.hidden = true;
  dom.chartSection.hidden = true;
  dom.sunCycleSection.hidden = true;
  dom.forecastSection.hidden = true;
  dom.hourlyStrip.innerHTML = "";
  dom.forecastGrid.innerHTML = "";
  dom.chartLabels.innerHTML = "";
  dom.chartPlot.innerHTML = "";
}

export function renderWeatherResults(bundle) {
  state.currentWeatherData = bundle.currentWeather;
  state.currentForecastData = bundle.forecastData;
  state.currentAirQualityData = bundle.airData;
  state.currentExtendedData = bundle.extendedData;

  renderCurrentWeather(bundle.currentWeather, bundle.extendedData);
  renderHourlyForecast(bundle.forecastData);
  renderAirQuality(bundle.airData);
  renderTemperatureChart(bundle.forecastData);
  renderSunCycle(bundle.currentWeather);
  renderForecast(bundle.forecastData);
}

function renderCurrentWeather(currentWeather, extendedData = null) {
  const primaryWeather = currentWeather.weather[0];
  const visibilityKm = currentWeather.visibility ? (currentWeather.visibility / 1000).toFixed(1) : "--";
  const derivedDewPointMetric = estimateDewPoint(currentWeather.main.temp, currentWeather.main.humidity);
  const dewPointValue = extendedData?.current?.dew_point ?? derivedDewPointMetric;
  const uvValue = extendedData?.current?.uvi;

  dom.locationName.textContent = `${currentWeather.name}, ${currentWeather.sys.country}`;
  dom.currentDate.textContent = formatReadableDate(currentWeather.dt, currentWeather.timezone);
  dom.temperature.textContent = formatTemperature(currentWeather.main.temp);
  dom.condition.textContent = normalizeConditionLabel(primaryWeather.description);
  dom.humidity.textContent = `${currentWeather.main.humidity}%`;
  dom.windSpeed.textContent = formatWindSpeed(currentWeather.wind.speed);
  dom.feelsLike.textContent = formatTemperature(currentWeather.main.feels_like);
  dom.pressure.textContent = `${currentWeather.main.pressure} hPa`;
  dom.sunrise.textContent = formatClockTime(currentWeather.sys.sunrise, currentWeather.timezone);
  dom.sunset.textContent = formatClockTime(currentWeather.sys.sunset, currentWeather.timezone);
  dom.visibility.textContent = `${visibilityKm} km`;
  dom.uvIndex.textContent = uvValue === undefined || uvValue === null ? "N/A" : `${Math.round(uvValue * 10) / 10}`;
  dom.dewPoint.textContent = formatTemperature(dewPointValue);
  dom.weatherIcon.src = buildWeatherIcon(primaryWeather.icon);
  dom.weatherIcon.alt = normalizeConditionLabel(primaryWeather.description);
  applyWeatherTheme(primaryWeather.main);
  dom.weatherCard.hidden = false;
}

function renderForecast(forecastData) {
  const selectedDays = selectForecastDays(forecastData);
  dom.forecastGrid.innerHTML = "";

  selectedDays.forEach((entry) => {
    const forecastCard = document.createElement("article");
    const day = document.createElement("p");
    const icon = document.createElement("img");
    const temp = document.createElement("p");
    const summary = document.createElement("p");

    day.className = "forecast__day";
    icon.className = "forecast__icon";
    temp.className = "forecast__temp";
    summary.className = "forecast__condition";

    day.textContent = formatForecastDay(entry.dt_txt);
    icon.src = buildWeatherIcon(entry.weather[0].icon);
    icon.alt = normalizeConditionLabel(entry.weather[0].description);
    temp.textContent = formatTemperature(entry.main.temp);
    summary.textContent = normalizeConditionLabel(entry.weather[0].description);

    forecastCard.append(day, icon, temp, summary);
    dom.forecastGrid.appendChild(forecastCard);
  });

  dom.forecastSection.hidden = selectedDays.length === 0;
}

function renderHourlyForecast(forecastData) {
  const nextHours = forecastData.list.slice(0, LIMITS.hourlyEntries);
  dom.hourlyStrip.innerHTML = "";

  nextHours.forEach((entry) => {
    const card = document.createElement("article");
    const time = document.createElement("p");
    const icon = document.createElement("img");
    const temp = document.createElement("p");
    const summary = document.createElement("p");
    const rain = document.createElement("p");

    card.className = "hourly__item";
    time.className = "hourly__time";
    icon.className = "hourly__icon";
    temp.className = "hourly__temp";
    summary.className = "hourly__condition";
    rain.className = "hourly__rain";

    time.textContent = formatHourlyTime(entry.dt_txt);
    icon.src = buildWeatherIcon(entry.weather[0].icon);
    icon.alt = normalizeConditionLabel(entry.weather[0].description);
    temp.textContent = formatTemperature(entry.main.temp);
    summary.textContent = normalizeConditionLabel(entry.weather[0].description);
    rain.textContent = `Rain ${Math.round((entry.pop || 0) * 100)}%`;

    card.append(time, icon, temp, summary, rain);
    dom.hourlyStrip.appendChild(card);
  });

  dom.hourlySection.hidden = nextHours.length === 0;
}

function renderAirQuality(airData) {
  const firstEntry = airData.list?.[0];
  if (!firstEntry) {
    dom.insightsSection.hidden = true;
    return;
  }

  dom.aqiLevel.textContent = getAqiLabel(firstEntry.main.aqi);
  dom.aqiMarker.style.left = `${(firstEntry.main.aqi - 0.5) * 20}%`;
  dom.pm25.textContent = `${Math.round(firstEntry.components.pm2_5)} ug/m3`;
  dom.pm10.textContent = `${Math.round(firstEntry.components.pm10)} ug/m3`;
  dom.insightsSection.hidden = false;
}

function renderTemperatureChart(forecastData) {
  const entries = forecastData.list.slice(0, LIMITS.hourlyEntries);
  dom.chartLabels.innerHTML = "";
  dom.chartPlot.innerHTML = "";

  if (entries.length === 0) {
    dom.chartSection.hidden = true;
    return;
  }

  const temps = entries.map((entry) => entry.main.temp);
  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const tempRange = Math.max(maxTemp - minTemp, 1);

  entries.forEach((entry) => {
    const label = document.createElement("div");
    label.className = "chart-card__label";
    label.textContent = formatHourlyTime(entry.dt_txt);
    dom.chartLabels.appendChild(label);

    const bar = document.createElement("div");
    const fill = document.createElement("div");
    const value = document.createElement("div");

    bar.className = "chart-bar";
    fill.className = "chart-bar__fill";
    value.className = "chart-bar__value";
    fill.style.height = `${25 + ((entry.main.temp - minTemp) / tempRange) * 75}%`;
    value.textContent = formatTemperature(entry.main.temp);

    bar.append(fill, value);
    dom.chartPlot.appendChild(bar);
  });

  dom.chartSection.hidden = false;
}

function renderSunCycle(currentWeather) {
  dom.sunriseDisplay.textContent = formatClockTime(currentWeather.sys.sunrise, currentWeather.timezone);
  dom.sunsetDisplay.textContent = formatClockTime(currentWeather.sys.sunset, currentWeather.timezone);
  dom.sunCycleSection.hidden = false;
}

function selectForecastDays(forecastData) {
  const groupedByDay = new Map();

  for (const item of forecastData.list) {
    const [dayKey, time] = item.dt_txt.split(" ");
    if (!groupedByDay.has(dayKey)) {
      groupedByDay.set(dayKey, []);
    }
    groupedByDay.get(dayKey).push({ ...item, forecastTime: time });
  }

  const todayKey = getDateKeyFromUnix(forecastData.city.sunrise, forecastData.city.timezone);
  return [...groupedByDay.entries()]
    .filter(([dayKey]) => dayKey > todayKey)
    .slice(0, LIMITS.forecastDays)
    .map(([, entries]) => entries.find((entry) => entry.forecastTime === "12:00:00") || entries[Math.floor(entries.length / 2)]);
}
