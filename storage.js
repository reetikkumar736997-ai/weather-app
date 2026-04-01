import { DEFAULT_CITY_SUGGESTIONS, LIMITS, STORAGE_KEYS } from "./constants.js";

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

export function getStoredTheme() {
  return localStorage.getItem(STORAGE_KEYS.theme);
}

export function setStoredTheme(theme) {
  localStorage.setItem(STORAGE_KEYS.theme, theme);
}

export function getStoredUnit() {
  return localStorage.getItem(STORAGE_KEYS.unit);
}

export function setStoredUnit(unit) {
  localStorage.setItem(STORAGE_KEYS.unit, unit);
}

export function getRecentSearches() {
  return readList(STORAGE_KEYS.recentSearches);
}

export function saveRecentSearch(city) {
  const normalizedCity = city.trim();
  if (!normalizedCity) return getRecentSearches();

  const nextSearches = [
    normalizedCity,
    ...getRecentSearches().filter((item) => item.toLowerCase() !== normalizedCity.toLowerCase())
  ].slice(0, LIMITS.recentSearches);

  writeList(STORAGE_KEYS.recentSearches, nextSearches);
  return nextSearches;
}

export function removeRecentSearch(city) {
  const nextSearches = getRecentSearches().filter((item) => item.toLowerCase() !== city.toLowerCase());
  writeList(STORAGE_KEYS.recentSearches, nextSearches);
  return nextSearches;
}

export function clearRecentSearches() {
  writeList(STORAGE_KEYS.recentSearches, []);
  return [];
}

export function getFavorites() {
  return readList(STORAGE_KEYS.favorites);
}

export function saveFavorite(city) {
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

export function removeFavorite(city) {
  const nextFavorites = getFavorites().filter((item) => item.toLowerCase() !== city.toLowerCase());
  writeList(STORAGE_KEYS.favorites, nextFavorites);
  return nextFavorites;
}

export function getSuggestionPool() {
  return [...new Set([
    ...getFavorites(),
    ...getRecentSearches(),
    ...DEFAULT_CITY_SUGGESTIONS
  ])];
}
