export const API_KEY = "22f6e6fe7fa0606e67970dd067cf2809";

export const URLS = {
  currentWeather: "https://api.openweathermap.org/data/2.5/weather",
  forecast: "https://api.openweathermap.org/data/2.5/forecast",
  airQuality: "https://api.openweathermap.org/data/2.5/air_pollution",
  oneCall: "https://api.openweathermap.org/data/3.0/onecall",
  icon: "https://openweathermap.org/img/wn/"
};

export const STORAGE_KEYS = {
  theme: "weather-app-theme",
  unit: "weather-app-unit",
  recentSearches: "weather-app-recent-searches",
  favorites: "weather-app-favorites"
};

export const LIMITS = {
  recentSearches: 5,
  favorites: 5,
  suggestions: 6,
  hourlyEntries: 8,
  forecastDays: 5
};

export const DEFAULT_CITY_SUGGESTIONS = [
  "Bhopal", "Delhi", "Mumbai", "Pune", "Lucknow",
  "Kanpur", "Jaipur", "Indore", "Patna", "Hyderabad",
  "Bengaluru", "Chennai", "Kolkata", "Ahmedabad", "Surat",
  "Varanasi", "Nagpur", "Goa", "Dubai", "London"
];

export const WEATHER_THEME_CLASSES = [
  "weather-clear",
  "weather-clouds",
  "weather-rain",
  "weather-drizzle",
  "weather-thunderstorm",
  "weather-mist",
  "weather-haze",
  "weather-fog"
];
