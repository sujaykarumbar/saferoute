# Google Maps Integration

SafeRoute AI now supports real Google Maps. The app automatically uses Google Maps when an API key is configured, otherwise it falls back to the built-in schematic map (no setup needed).

## Quick setup (3 minutes)

### 1. Get a free Google Maps API key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select an existing one)
3. **APIs & Services → Library** → search for **"Maps JavaScript API"** → **Enable**
4. **APIs & Services → Credentials** → **Create credentials** → **API key**
5. Copy the key (it looks like `AIzaSy...`)
6. **Restrict the key** (recommended): set "HTTP referrers" to `localhost:*` and your production domain

### 2. Add the key to your project

Create a file called `.env` in the project root (same folder as `package.json`):

```bash
VITE_GOOGLE_MAPS_API_KEY=AIzaSy_your_actual_key_here
```

### 3. Restart the dev server

```bash
npm run dev
```

The map will now load real Google Maps on every page that uses the `<Map>` component (Home, Routes, Community, Profile sidebar, Analytics, and the full-screen Navigation overlay).

## Free tier

Google gives you **$200/month** of free credit which translates to roughly **28,500 map loads**. For a personal project this is essentially unlimited.

## What you get with Google Maps enabled

| Feature | Without key | With key |
|---|---|---|
| Real road network | Schematic grid | Actual streets |
| Satellite imagery | - | Yes |
| Hybrid (roads + satellite) | - | Yes |
| Terrain view | - | Yes |
| Pan & zoom | Limited | Full Google Maps controls |
| Street View peg | - | Yes |
| Real geocoding | Fake streets | Real addresses (with optional upgrade) |
| Click to drop pin | - | Yes |
| Live traffic | - | Optional, add layer |

## Map controls (in Google Maps mode)

- **Top right**: Zoom in/out, compass (re-orients north)
- **Top left**: Switch between Map / Satellite / Hybrid / Terrain
- **Bottom left**: Color legend (Safe/Moderate/High Risk)
- **Bottom right**: SafeRoute branding
- **Click any hazard marker** to see full report details in an info window
- **Click route line** to inspect the path

## Privacy note

SafeRoute uses the Google Maps JavaScript API. Google may collect usage data according to its [privacy policy](https://policies.google.com/privacy). The schematic fallback mode collects nothing.

## Cost-saving tips

- Restrict your API key to your domain
- Enable billing alerts in Google Cloud Console
- For production, consider caching tiles or using the schematic map for anonymous users
