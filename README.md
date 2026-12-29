# Ritual Studio

**Trade your rules, not your mood — now with market pulse.**

Ritual Studio is a new, separate build of the Ritual trading discipline journal. Your original Ritual repo stays untouched. Studio adds a clean News & chart screen, optional public calendar feeds, offline snapshots, and a design that keeps the protocol first.

## Play

- **Online:** https://jwal2417-byte.github.io/ritual-studio/
- **Locally:** `npm install && npm run dev`

## Install

This is a Progressive Web App. On most phones and desktops:

- **Chrome / Edge / Android:** tap the **Install** icon in the address bar
- **Safari on iOS:** tap **Share → Add to Home Screen`
- **Firefox:** menu → **Install**

Once installed, it runs offline for the core workflow: rules, Gate, journal, stats and any saved news snapshot.

## What's new in Studio

- **News screen** — high / medium / low impact events, search by currency, save a daily brief, and see the next scheduled move.
- **Chart access** — add your symbols once; open a TradingView chart or paste your own broker/charting URL per symbol.
- **Offline snapshots** — the last fetched calendar is saved on your device. Without a link, clearly labelled practice events are shown.
- **Gate integration** — when a high-impact event is within 90 minutes, The Gate shows a warning.
- **Settings panel** — manage calendar sources and chart links in one place.
- **Import original Ritual** — your original on-device trades can be added on first open. The original app is never modified.

## Data & privacy

Everything is stored in your browser's local storage. No account, no broker credentials, no server. Back up from **Settings → Your data**.

## Build

```bash
npm install
npm run typecheck   # TypeScript check
npm run test        # run tests
npm run build       # outputs dist/
```

Deploy `dist/` (or `docs/` for GitHub Pages) as a static site.

## License

MIT
