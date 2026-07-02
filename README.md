# Mini2 App — Module Federation Remote

A React Native **remote** ("mini2 app") that exposes modules to be consumed by a
host at runtime via [Module Federation](https://module-federation.io/) (Metro
implementation:
[`@module-federation/metro`](https://www.npmjs.com/package/@module-federation/metro)).

This app can run in **two modes**:

- **Remote mode** — it exposes its `App` component as `./app`; the
  [`host`](../host) app loads it over HTTP. It borrows `react` / `react-native`
  from the host instead of bundling its own.
- **Standalone mode** — it runs as its own full app (its own entry point,
  initializes React Native normally). Useful for developing `mini2` in isolation.

The mode is chosen by the `MF_REMOTE` environment variable (see below).

- **Role:** Remote (provider)
- **Exposes:** `./app` → [`App.tsx`](App.tsx)
- **React Native:** 0.86.0 · **React:** 19.2.3 · **Node:** ≥ 22.11.0

---

## How the two modes work

[`metro.config.js`](metro.config.js) toggles behavior on `process.env.MF_REMOTE`:

```js
const asRemote = !!process.env.MF_REMOTE;
// ...
...(asRemote && {
  exposes: { './app': './App.tsx' },   // only present when MF_REMOTE is set
}),
```

| | `MF_REMOTE=1` (remote) | unset (standalone) |
|---|---|---|
| `exposes` present? | ✅ yes (`./app`) | ❌ no |
| Plugin classifies as | remote (`isRemote`) | host (`isHost`) |
| `InitializeCore` runs? | ❌ skipped (host already did it) | ✅ yes (needed to boot on its own) |
| Used for | being consumed by `host` | running `mini2` by itself |

> The plugin decides host vs. remote by `isHost = !exposes`. That's why the
> `exposes` key must be **absent** (not just empty) in standalone mode. This is
> documented inline in [`metro.config.js`](metro.config.js).

[`index.js`](index.js) registers the app with
`withAsyncStartup(() => require('./App'))` so the federation runtime initializes
before rendering.

---

## Prerequisites

- Node ≥ 22.11.0
- Android Studio / Xcode set up per the
  [RN environment guide](https://reactnative.dev/docs/set-up-your-environment)
- Dependencies installed: `npm install` (and `bundle install && cd ios && pod install` for iOS)

---

## Development

### Run as a remote for the host (live dev server)

```bash
npm run start:remote      # MF_REMOTE=1 react-native start --port 8083
```

This serves the remote's manifest at `http://<host>:8083/mf-manifest.json`, which
is what the [`host`](../host) app's `remotes` config points at. Start the host
separately (`cd ../host && npm start && npm run android`).

### Run standalone (develop mini2 by itself)

```bash
npm start                 # standalone Metro (no MF_REMOTE)
npm run android           # build + launch on Android
npm run ios               # build + launch on iOS
```

---

## Bundling (offline / static remote)

Produces the static remote artifacts to host on a server/CDN. The
`bundle-mf-remote` command comes from `@module-federation/metro-plugin-rnc-cli`.

```bash
npm run bundle:ios        # → dist/ios/
npm run bundle:android    # → dist/android/
```

Each script sets `MF_REMOTE=1` (so `exposes` is included) and `--dev false`
(production/minified — **required** for a statically-served remote; a dev bundle
crashes the host with `property is not writable`).

Output of `dist/<platform>/`:

| File | Purpose |
|------|---------|
| `mf-manifest.json` | Metadata the host fetches: lists exposed modules + shared deps. Should show `"exposes": [{ "name": "app", ... }]`. |
| `remoteEntry.bundle` | The actual JS container the host evaluates. |
| `remoteEntry.bundle.map` | Source map. |
| `@mf-types.*` | Generated TypeScript types for the exposed modules (`dts: true`). |

> Unlike `bundle-mf-host`, `bundle-mf-remote` defaults its `--output` directory,
> so no explicit output path is needed.

### Serve the bundle for the host to consume

```bash
npx serve dist/android -l 8083
```

For production, upload `dist/<platform>/` to an **HTTPS** server/CDN and point
the host's `remotes` URL there — this lets you update `mini2` without rebuilding
the host app.

---

## npm scripts

| Script | Description |
|--------|-------------|
| `npm start` | Standalone Metro dev server |
| `npm run start:remote` | Remote-mode Metro dev server on port 8083 (`MF_REMOTE=1`) |
| `npm run android` | Build & launch standalone on Android |
| `npm run ios` | Build & launch standalone on iOS |
| `npm run bundle:ios` | Static production remote bundle for iOS |
| `npm run bundle:android` | Static production remote bundle for Android |
| `npm run lint` | ESLint |
| `npm test` | Jest |

---

## Troubleshooting

| Symptom | Cause / fix |
|---------|-------------|
| Manifest shows `"exposes": []` | Bundled without `MF_REMOTE=1`. Use the `bundle:*` scripts here (they set it). |
| Host errors with `property is not writable` | The remote was built in **dev** mode. Rebuild with `--dev false` (the `bundle:*` scripts do this). |
| Host can't reach the remote | Ensure the dev server / `npx serve` is running on `8083` and the host's `remotes` URL uses a device-reachable address (LAN IP, not `localhost`). |
| Platform mismatch crash at runtime | Host and remote must use the **same platform** bundle. Build `mini2` for the platform the host runs on (`bundle:ios` vs `bundle:android`). |

---

## Learn more

- [Module Federation docs](https://module-federation.io/)
- [`@module-federation/metro`](https://www.npmjs.com/package/@module-federation/metro)
- [React Native docs](https://reactnative.dev)
