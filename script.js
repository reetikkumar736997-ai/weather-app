const API_KEY = "YOUR_OPENWEATHER_API_KEY";

const URLS = {
  currentWeather: "https://api.openweathermap.org/data/2.5/weather",
  forecast: "https://api.openweathermap.org/data/2.5/forecast",
  airQuality: "https://api.openweathermap.org/data/2.5/air_pollution",
  oneCall: "https://api.openweathermap.org/data/3.0/onecall",
  icon: "https://openweathermap.org/img/wn/"
};

const API_KEY_PLACEHOLDERS = new Set([
  "YOUR_API_KEY_HERE",
  "YOUR_OPENWEATHER_API_KEY"
]);

const STORAGE_KEYS = {
  theme: "weather-app-theme",
  unit: "weather-app-unit",
  recentSearches: "weather-app-recent-searches",
  favorites: "weather-app-favorites"
};

const LIMITS = {
  recentSearches: 5,
  favorites: 5,
  suggestions: 6,
  hourlyEntries: 8,
  forecastDays: 5
};

const DEFAULT_CITY_SUGGESTIONS = [
  "Bhopal", "Delhi", "Mumbai", "Pune", "Lucknow",
  "Kanpur", "Jaipur", "Indore", "Patna", "Hyderabad",
  "Bengaluru", "Chennai", "Kolkata", "Ahmedabad", "Surat",
  "Varanasi", "Nagpur", "Goa", "Dubai", "London"
];

const WEATHER_THEME_CLASSES = [
  "weather-clear",
  "weather-clouds",
  "weather-rain",
  "weather-drizzle",
  "weather-thunderstorm",
  "weather-mist",
  "weather-haze",
  "weather-fog"
];

const state = {
  currentUnit: "metric",
  currentWeatherData: null,
  currentForecastData: null,
  currentAirQualityData: null,
  currentExtendedData: null,
  lastSearchContext: null,
  activeSuggestions: [],
  activeSuggestionIndex: -1
};

const dom = {
  weatherForm: document.getElementById("weatherForm"),
  cityInput: document.getElementById("cityInput"),
  suggestionList: document.getElementById("suggestionList"),
  statusMessage: document.getElementById("statusMessage"),
  weatherCard: document.getElementById("weatherCard"),
  hourlySection: document.getElementById("hourlySection"),
  hourlyStrip: document.getElementById("hourlyStrip"),
  insightsSection: document.getElementById("insightsSection"),
  forecastSection: document.getElementById("forecastSection"),
  forecastGrid: document.getElementById("forecastGrid"),
  themeToggle: document.getElementById("themeToggle"),
  locationButton: document.getElementById("locationButton"),
  unitToggle: document.getElementById("unitToggle"),
  favoriteButton: document.getElementById("favoriteButton"),
  clearRecentButton: document.getElementById("clearRecentButton"),
  recentSearchList: document.getElementById("recentSearchList"),
  favoriteCityList: document.getElementById("favoriteCityList"),
  locationName: document.getElementById("locationName"),
  currentDate: document.getElementById("currentDate"),
  weatherIcon: document.getElementById("weatherIcon"),
  temperature: document.getElementById("temperature"),
  condition: document.getElementById("condition"),
  humidity: document.getElementById("humidity"),
  windSpeed: document.getElementById("windSpeed"),
  feelsLike: document.getElementById("feelsLike"),
  pressure: document.getElementById("pressure"),
  sunrise: document.getElementById("sunrise"),
  sunset: document.getElementById("sunset"),
  visibility: document.getElementById("visibility"),
  uvIndex: document.getElementById("uvIndex"),
  dewPoint: document.getElementById("dewPoint"),
  aqiLevel: document.getElementById("aqiLevel"),
  aqiMarker: document.getElementById("aqiMarker"),
  pm25: document.getElementById("pm25"),
  pm10: document.getElementById("pm10"),
  chartSection: document.getElementById("chartSection"),
  chartLabels: document.getElementById("chartLabels"),
  chartPlot: document.getElementById("chartPlot"),
  sunCycleSection: document.getElementById("sunCycleSection"),
  sunriseDisplay: document.getElementById("sunriseDisplay"),
  sunsetDisplay: document.getElementById("sunsetDisplay")
};

function setStatus(message, type = "info") {
  dom.statusMessage.textContent = message;
  dom.statusMessage.classList.toggle("is-error", type === "error");
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  dom.themeToggle.setAttribute("aria-pressed", String(isDark));
}

function updateUnitToggle() {
  const showingFahrenheit = state.currentUnit === "imperial";
  dom.unitToggle.textContent = showingFahrenheit ? "Show \u00B0C" : "Show \u00B0F";
  dom.unitToggle.setAttribute("aria-pressed", String(showingFahrenheit));
}

function buildWeatherIcon(iconCode) {
  return `${URLS.icon}${iconCode}@2x.png`;
}

function isApiKeyConfigured() {
  return API_KEY && !API_KEY_PLACEHOLDERS.has(API_KEY);
}

function formatReadableDate(unixTime, timezoneOffsetInSeconds) {
  const localTime = new Date((unixTime + timezoneOffsetInSeconds) * 1000);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC"
  }).format(localTime);
}

function formatClockTime(unixTime, timezoneOffsetInSeconds) {
  const localTime = new Date((unixTime + timezoneOffsetInSeconds) * 1000);
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC"
  }).format(localTime);
}

function formatForecastDay(dateText) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC"
  }).format(new Date(dateText));
}

function formatHourlyTime(dateText) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    hour12: true
  }).format(new Date(dateText));
}

function formatTemperature(value) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "--";
  }
  return `${Math.round(value)}${state.currentUnit === "imperial" ? "\u00B0F" : "\u00B0C"}`;
}

function formatWindSpeed(value) {
  return `${Math.round(value)} ${state.currentUnit === "imperial" ? "mph" : "m/s"}`;
}

function getDateKeyFromUnix(unixTime, timezoneOffsetInSeconds) {
  const localTime = new Date((unixTime + timezoneOffsetInSeconds) * 1000);
  const year = localTime.getUTCFullYear();
  const month = String(localTime.getUTCMonth() + 1).padStart(2, "0");
  const day = String(localTime.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function normalizeConditionLabel(description) {
  return description
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getAqiLabel(index) {
  if (index === 1) return "Good";
  if (index === 2) return "Fair";
  if (index === 3) return "Moderate";
  if (index === 4) return "Poor";
  if (index === 5) return "Very Poor";
  return "Unavailable";
}

function estimateDewPoint(tempCelsius, humidityPercent) {
  const a = 17.27;
  const b = 237.7;
  const alpha = ((a * tempCelsius) / (b + tempCelsius)) + Math.log(humidityPercent / 100);
  return (b * alpha) / (a - alpha);
}

function applyWeatherTheme(mainCondition) {
  document.body.classList.remove(...WEATHER_THEME_CLASSES);
  if (mainCondition) {
    document.body.classList.add(`weather-${mainCondition.toLowerCase()}`);
  }
}

function readList(key) {
  try {
    const stored = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function writeList(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getStoredTheme() {
  return localStorage.getItem(STORAGE_KEYS.theme);
}

function setStoredTheme(theme) {
  localStorage.setItem(STORAGE_KEYS.theme, theme);
}

function getStoredUnit() {
  return localStorage.getItem(STORAGE_KEYS.unit);
}

function setStoredUnit(unit) {
  localStorage.setItem(STORAGE_KEYS.unit, unit);
}

function getRecentSearches() {
  return readList(STORAGE_KEYS.recentSearches);
}

function saveRecentSearch(city) {
  const normalizedCity = city.trim();
  if (!normalizedCity) return getRecentSearches();

  const nextSearches = [
    normalizedCity,
    ...getRecentSearches().filter((item) => item.toLowerCase() !== normalizedCity.toLowerCase())
  ].slice(0, LIMITS.recentSearches);

  writeList(STORAGE_KEYS.recentSearches, nextSearches);
  return nextSearches;
}

function removeRecentSearch(city) {
  const nextSearches = getRecentSearches().filter((item) => item.toLowerCase() !== city.toLowerCase());
  writeList(STORAGE_KEYS.recentSearches, nextSearches);
  return nextSearches;
}

function clearRecentSearches() {
  writeList(STORAGE_KEYS.recentSearches, []);
  return [];
}

function getFavorites() {
  return readList(STORAGE_KEYS.favorites);
}

function saveFavorite(city) {
  const normalizedCity = city.trim();
  if (!normalizedCity) {
    return { added: false, favorites: getFavorites() };
  }

  const favorites = getFavorites();
  if (favorites.some((item) => item.toLowerCase() === normalizedCity.toLowerCase())) {
    return { added: false, favorites };
  }

  const nextFavorites = [normalizedCity, ...favorites].slice(0, LIMITS.favorites);
  writeList(STORAGE_KEYS.favorites, nextFavorites);
  return { added: true, favorites: nextFavorites };
}

function removeFavorite(city) {
  const nextFavorites = getFavorites().filter((item) => item.toLowerCase() !== city.toLowerCase());
  writeList(STORAGE_KEYS.favorites, nextFavorites);
  return nextFavorites;
}

function getSuggestionPool() {
  return [...new Set([
    ...getFavorites(),
    ...getRecentSearches(),
    ...DEFAULT_CITY_SUGGESTIONS
  ])];
}

function hideSuggestions() {
  dom.suggestionList.hidden = true;
  dom.suggestionList.innerHTML = "";
  dom.cityInput.setAttribute("aria-expanded", "false");
  state.activeSuggestions = [];
  state.activeSuggestionIndex = -1;
}

function renderSuggestions(suggestions, onSelect) {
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
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
    });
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

function updateActiveSuggestion() {
  const buttons = [...dom.suggestionList.querySelectorAll("button")];
  buttons.forEach((button, index) => {
    button.classList.toggle("is-active", index === state.activeSuggestionIndex);
  });
}

function renderRecentSearches(searches, handlers) {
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

function renderFavorites(favorites, handlers) {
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

async function fetchJson(url, queryParams) {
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

async function fetchOptionalJson(url, queryParams) {
  try {
    return await fetchJson(url, queryParams);
  } catch {
    return null;
  }
}

async function fetchOptionalOneCall(lat, lon) {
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

async function fetchWeatherBundleByCity(city) {
  const currentWeather = await fetchJson(URLS.currentWeather, { q: city });

  const [forecastData, airData, extendedData] = await Promise.all([
    fetchOptionalJson(URLS.forecast, { q: city }),
    fetchOptionalJson(URLS.airQuality, { lat: currentWeather.coord.lat, lon: currentWeather.coord.lon }),
    fetchOptionalOneCall(currentWeather.coord.lat, currentWeather.coord.lon)
  ]);

  return { currentWeather, forecastData, airData, extendedData };
}

async function fetchWeatherBundleByCoords(latitude, longitude) {
  const currentWeather = await fetchJson(URLS.currentWeather, { lat: latitude, lon: longitude });

  const [forecastData, airData, extendedData] = await Promise.all([
    fetchOptionalJson(URLS.forecast, { lat: latitude, lon: longitude }),
    fetchOptionalJson(URLS.airQuality, { lat: currentWeather.coord.lat, lon: currentWeather.coord.lon }),
    fetchOptionalOneCall(currentWeather.coord.lat, currentWeather.coord.lon)
  ]);

  return { currentWeather, forecastData, airData, extendedData };
}

function clearWeatherView() {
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

function renderWeatherResults(bundle) {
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

function renderForecast(forecastData) {
  if (!forecastData?.list?.length) {
    dom.forecastGrid.innerHTML = "";
    dom.forecastSection.hidden = true;
    return;
  }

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
  if (!forecastData?.list?.length) {
    dom.hourlyStrip.innerHTML = "";
    dom.hourlySection.hidden = true;
    return;
  }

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
  if (!airData?.list?.length) {
    dom.insightsSection.hidden = true;
    return;
  }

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
  if (!forecastData?.list?.length) {
    dom.chartLabels.innerHTML = "";
    dom.chartPlot.innerHTML = "";
    dom.chartSection.hidden = true;
    return;
  }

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

function getErrorMessage(errorCode) {
  if (errorCode === "INVALID_API_KEY") return "API key invalid hai ya abhi activate nahi hui. Thoda wait karke dobara try karo.";
  if (errorCode === "CITY_NOT_FOUND") return "City not found. Spelling check karke dobara try karo.";
  if (errorCode === "NETWORK_ERROR") return "Internet ya browser request issue aaya. Agar file se open kiya hai to local server par run karo.";
  return "Unable to load weather data right now. Please try again.";
}

function initializeTheme() {
  const storedTheme = getStoredTheme();
  if (storedTheme === "dark" || storedTheme === "light") {
    applyTheme(storedTheme);
    return;
  }

  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(prefersDark ? "dark" : "light");
}

function initializeUnit() {
  state.currentUnit = getStoredUnit() === "imperial" ? "imperial" : "metric";
  updateUnitToggle();
}

function selectSuggestedCity(city) {
  dom.cityInput.value = city;
  hideSuggestions();
  handleCitySearch(city);
}

function getSuccessMessage(bundle) {
  const cityName = bundle.currentWeather.name;
  const missingParts = [];

  if (!bundle.forecastData?.list?.length) {
    missingParts.push("forecast");
  }

  if (!bundle.airData?.list?.length) {
    missingParts.push("air quality");
  }

  if (missingParts.length === 0) {
    return `Weather updated for ${cityName}.`;
  }

  return `Current weather updated for ${cityName}. ${missingParts.join(" and ")} data is temporarily unavailable.`;
}

function syncRecentSearches() {
  renderRecentSearches(getRecentSearches(), {
    onSelect: selectSuggestedCity,
    onRemove: (city) => {
      removeRecentSearch(city);
      syncRecentSearches();
      setStatus(`${city} removed from recent searches.`);
    }
  });
}

function syncFavorites() {
  renderFavorites(getFavorites(), {
    onSelect: selectSuggestedCity,
    onRemove: (city) => {
      removeFavorite(city);
      syncFavorites();
      setStatus(`${city} removed from favorites.`);
    }
  });
}

function renderQuerySuggestions(query) {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    hideSuggestions();
    return;
  }

  const suggestions = getSuggestionPool()
    .filter((city) => city.toLowerCase().includes(normalizedQuery))
    .slice(0, LIMITS.suggestions);

  renderSuggestions(suggestions, selectSuggestedCity);
}

async function handleCitySearch(city) {
  if (!isApiKeyConfigured()) {
    clearWeatherView();
    setStatus("Add your OpenWeather API key before searching.", "error");
    return;
  }

  setStatus("Loading weather data...");
  clearWeatherView();

  try {
    const bundle = await fetchWeatherBundleByCity(city);
    state.lastSearchContext = { type: "city", city: bundle.currentWeather.name };
    renderWeatherResults(bundle);
    saveRecentSearch(bundle.currentWeather.name);
    syncRecentSearches();
    setStatus(getSuccessMessage(bundle));
  } catch (error) {
    clearWeatherView();
    setStatus(getErrorMessage(error.message), "error");
  }
}

async function handleLocationSearch(latitude, longitude) {
  if (!isApiKeyConfigured()) {
    clearWeatherView();
    setStatus("Add your OpenWeather API key before searching.", "error");
    return;
  }

  setStatus("Fetching weather for your current location...");
  clearWeatherView();

  try {
    const bundle = await fetchWeatherBundleByCoords(latitude, longitude);
    state.lastSearchContext = { type: "coords", latitude, longitude };
    renderWeatherResults(bundle);
    saveRecentSearch(bundle.currentWeather.name);
    syncRecentSearches();
    dom.cityInput.value = bundle.currentWeather.name;
    setStatus(getSuccessMessage(bundle));
  } catch (error) {
    clearWeatherView();
    setStatus(getErrorMessage(error.message), "error");
  }
}

function toggleUnit() {
  state.currentUnit = state.currentUnit === "metric" ? "imperial" : "metric";
  setStoredUnit(state.currentUnit);
  updateUnitToggle();

  if (!state.lastSearchContext) return;
  if (state.lastSearchContext.type === "city") {
    handleCitySearch(state.lastSearchContext.city);
    return;
  }

  handleLocationSearch(state.lastSearchContext.latitude, state.lastSearchContext.longitude);
}

function toggleTheme() {
  const nextTheme = document.body.classList.contains("dark") ? "light" : "dark";
  applyTheme(nextTheme);
  setStoredTheme(nextTheme);
}

function addCurrentCityToFavorites() {
  const city = state.currentWeatherData?.name || dom.cityInput.value.trim();
  if (!city) {
    setStatus("Search a city first, then add it to favorites.", "error");
    return;
  }

  const result = saveFavorite(city);
  syncFavorites();
  setStatus(result.added ? `${city} added to favorites.` : `${city} is already in favorites.`);
}

dom.weatherForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const city = dom.cityInput.value.trim();

  if (!city) {
    clearWeatherView();
    setStatus("Please enter a city name.", "error");
    dom.cityInput.focus();
    return;
  }

  hideSuggestions();
  handleCitySearch(city);
});

dom.cityInput.addEventListener("input", () => {
  renderQuerySuggestions(dom.cityInput.value);
});

dom.cityInput.addEventListener("focus", () => {
  renderQuerySuggestions(dom.cityInput.value);
});

dom.cityInput.addEventListener("keydown", (event) => {
  if (dom.suggestionList.hidden || state.activeSuggestions.length === 0) return;

  if (event.key === "ArrowDown") {
    event.preventDefault();
    state.activeSuggestionIndex = (state.activeSuggestionIndex + 1) % state.activeSuggestions.length;
    updateActiveSuggestion();
    return;
  }

  if (event.key === "ArrowUp") {
    event.preventDefault();
    state.activeSuggestionIndex = (state.activeSuggestionIndex - 1 + state.activeSuggestions.length) % state.activeSuggestions.length;
    updateActiveSuggestion();
    return;
  }

  if (event.key === "Enter" && state.activeSuggestionIndex >= 0) {
    event.preventDefault();
    selectSuggestedCity(state.activeSuggestions[state.activeSuggestionIndex]);
    return;
  }

  if (event.key === "Escape") {
    hideSuggestions();
  }
});

dom.cityInput.addEventListener("blur", () => {
  window.setTimeout(hideSuggestions, 180);
});

dom.locationButton.addEventListener("click", () => {
  if (!navigator.geolocation) {
    setStatus("Geolocation is not supported in this browser.", "error");
    return;
  }

  setStatus("Requesting your location...");
  navigator.geolocation.getCurrentPosition(
    (position) => handleLocationSearch(position.coords.latitude, position.coords.longitude),
    () => setStatus("Location access denied. Please allow location permission and try again.", "error"),
    { enableHighAccuracy: true, timeout: 10000 }
  );
});

dom.unitToggle.addEventListener("click", toggleUnit);
dom.favoriteButton.addEventListener("click", addCurrentCityToFavorites);
dom.clearRecentButton.addEventListener("click", () => {
  clearRecentSearches();
  syncRecentSearches();
  setStatus("Recent searches cleared.");
});
dom.themeToggle.addEventListener("click", toggleTheme);

initializeTheme();
initializeUnit();
syncRecentSearches();
syncFavorites();

if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js?v=20260401-2").catch(() => {
      // Keep the app usable even if service worker registration fails.
    });
  });
}
