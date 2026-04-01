import { API_KEY } from "./constants.js";
import { dom } from "./dom.js";
import { state } from "./state.js";
import { fetchWeatherBundleByCity, fetchWeatherBundleByCoords } from "./api.js";
import {
  clearRecentSearches,
  getFavorites,
  getRecentSearches,
  getStoredTheme,
  getStoredUnit,
  getSuggestionPool,
  removeFavorite,
  removeRecentSearch,
  saveFavorite,
  saveRecentSearch,
  setStoredTheme,
  setStoredUnit
} from "./storage.js";
import {
  applyTheme,
  clearWeatherView,
  hideSuggestions,
  renderFavorites,
  renderRecentSearches,
  renderSuggestions,
  renderWeatherResults,
  setStatus,
  updateActiveSuggestion,
  updateUnitToggle
} from "./ui.js";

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

function selectSuggestedCity(city) {
  dom.cityInput.value = city;
  hideSuggestions();
  handleCitySearch(city);
}

function renderQuerySuggestions(query) {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    hideSuggestions();
    return;
  }

  const suggestions = getSuggestionPool()
    .filter((city) => city.toLowerCase().includes(normalizedQuery))
    .slice(0, 6);

  renderSuggestions(suggestions, selectSuggestedCity);
}

function getErrorMessage(errorCode) {
  if (errorCode === "INVALID_API_KEY") return "API key invalid hai ya abhi activate nahi hui. Thoda wait karke dobara try karo.";
  if (errorCode === "CITY_NOT_FOUND") return "City not found. Spelling check karke dobara try karo.";
  if (errorCode === "NETWORK_ERROR") return "Internet ya browser request issue aaya. Agar file se open kiya hai to local server par run karo.";
  return "Unable to load weather data right now. Please try again.";
}

async function handleCitySearch(city) {
  if (API_KEY === "YOUR_API_KEY_HERE") {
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
    setStatus(`Weather updated for ${bundle.currentWeather.name}.`);
  } catch (error) {
    clearWeatherView();
    setStatus(getErrorMessage(error.message), "error");
  }
}

async function handleLocationSearch(latitude, longitude) {
  if (API_KEY === "YOUR_API_KEY_HERE") {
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
    setStatus(`Weather updated for your current location: ${bundle.currentWeather.name}.`);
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

function bindEvents() {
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

  dom.cityInput.addEventListener("input", () => renderQuerySuggestions(dom.cityInput.value));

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
    window.setTimeout(hideSuggestions, 120);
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
}

initializeTheme();
initializeUnit();
syncRecentSearches();
syncFavorites();
bindEvents();
