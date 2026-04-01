# Weather App

A responsive weather dashboard built with HTML, CSS, and JavaScript. The app shows real-time weather, hourly forecast, 5-day forecast, air quality, sunrise/sunset, recent searches, favorite cities, dark mode, and installable PWA support.

## Live Demo

- App: [https://weather-app-bhopal.vercel.app](https://weather-app-bhopal.vercel.app)

## Highlights

- Real-time weather search by city
- Current location weather using browser geolocation
- Current weather details:
  - temperature
  - feels like
  - humidity
  - wind speed
  - pressure
  - visibility
  - dew point
  - sunrise and sunset
- Next 24 hours forecast
- 5-day forecast
- Air quality section with AQI, PM2.5, and PM10
- Search suggestions
- Recent searches with remove and clear-all controls
- Favorite cities management
- Dark mode toggle
- Weather-based animated UI
- Mobile-friendly responsive layout
- Installable PWA setup

## Tech Stack

- HTML5
- CSS3
- JavaScript (Vanilla JS)
- OpenWeather API
- LocalStorage
- Service Worker
- Web App Manifest
- Vercel

## Screenshots

Open the live app and capture updated screenshots after search to showcase:

- Home screen
- Weather details view
- Hourly forecast
- Air quality section
- Mobile layout

Suggested screenshot source:
- [https://weather-app-bhopal.vercel.app](https://weather-app-bhopal.vercel.app)

## Project Structure

```text
Weather app/
|- index.html
|- style.css
|- script.js
|- manifest.json
|- service-worker.js
|- favicon.svg
|- icon-192.svg
|- icon-512.svg
```

## How It Works

1. User searches for a city or uses current location.
2. App fetches weather, forecast, and air quality data from OpenWeather.
3. Data is rendered into cards, forecast sections, and charts.
4. Preferences such as theme, recent searches, and favorites are stored in `localStorage`.

## Local Run

Because the app uses browser APIs and PWA features, it works best on `localhost` or `https`.

Open with a local server, for example:

```powershell
python -m http.server 5500
```

Then visit:

```text
http://localhost:5500
```

## PWA Support

This project includes:

- `manifest.json`
- `service-worker.js`
- installable app icons

To test installability:

1. Open the deployed app in Chrome on Android.
2. Use `Add to Home Screen` or `Install app`.

## Deployment

This project is deployed on Vercel:

- Production: [https://weather-app-bhopal.vercel.app](https://weather-app-bhopal.vercel.app)

## Resume-Friendly Description

Developed a responsive Weather App PWA using HTML, CSS, JavaScript, and OpenWeather API with features including city search, current-location weather, hourly and 5-day forecast, AQI insights, dark mode, favorites, recent searches, and installable mobile support via Vercel.
