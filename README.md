# Speedometer AppImage

Electron-based, offline-packaged build of WebKit’s Speedometer benchmark. It bundles Chromium via Electron and ships as a single `.AppImage` that runs on most Debian/Ubuntu-based systems without extra installs.

## Features
- Offline: Serves the benchmark locally.
- Portable: Ships as an AppImage built with electron-builder.
- Upstream sources: expects a local checkout at `vendor/Speedometer`.

## Requirements
- Node.js 18+ (tested with Node 20) and npm.

## Setup
1) Install dependencies:
   - `npm install`
2) Fetch the upstream benchmark sources into `vendor/Speedometer`:
  - `git clone --depth=1 https://github.com/WebKit/Speedometer.git vendor/Speedometer`
3) To update later:
   - `rm -rf vendor/Speedometer && git clone --depth=1 https://github.com/WebKit/Speedometer.git vendor/Speedometer`

The repository keeps `vendor/` in git with `.gitkeep`, so an empty `vendor/` directory is expected until you clone Speedometer.

## Development
- Start the app in development:
  - `npm start`
- This launches a window at the Speedometer home page (served from a local HTTP server inside the app).
- `vendor/Speedometer` must exist before starting the app.

## Build AppImage
- Build:
  - `npm run dist`
- Find the artifact in `dist/` (e.g., `dist/Speedometer-0.1.0.AppImage`).
- Run it:
  - `chmod +x dist/Speedometer-0.1.0.AppImage && ./dist/Speedometer-0.1.0.AppImage`
- Packaging also requires `vendor/Speedometer`, because electron-builder copies it from `build.extraResources`.

## GitHub Releases
- Pushing to `main` builds the AppImage and publishes it to a GitHub Release named from the version in `package.json` (for example, `v0.1.0`).
- Bump `package.json` and `package-lock.json` before pushing when you want a new release version.

## Notes
- GPU/VMs: If you see rendering issues, try:
  - `--disable-gpu --use-gl=swiftshader`
- Window size: Defaults to 1280×800 to satisfy Speedometer’s recommended viewport (≥ 850×650).
- Packaging: See `package.json` `build` section; extra resources include `vendor/Speedometer` and the app code under `src/`.

## License & Attribution
- Speedometer is developed by the WebKit project. After cloning the upstream sources, see `vendor/Speedometer/LICENSE` for its license and notices.
- This project is not affiliated with or endorsed by the WebKit project.
- Electron and Chromium licenses are included in the packaged app by electron-builder.

