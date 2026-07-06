# Stock Market Watchlist Tracker

Real-time stock watchlist dashboard with position tracking, entry points, zone analysis, and live Yahoo Finance prices.

## Files

- `watchlist_tracker.html` — Main dashboard (open in browser)
- `yahoo-proxy.js` — Local Node.js proxy for Yahoo Finance API (avoids CORS)
- `Watchlist_Tracker.md` — Research notes and watchlist configuration

## Setup

1. Start the proxy:
   ```
   node yahoo-proxy.js
   ```
2. Open `watchlist_tracker.html` in your browser

## Features

- Live price quotes via Yahoo Finance
- Position entry points with profit/loss zones
- Sector allocation view
- Watchlist management
