# RadCalc Pro

Cross-platform radiation protection field calculators to support radiation risk
assessments. Built as an installable, **offline-first** Progressive Web App
(PWA): one codebase runs on iOS, Android, Windows, macOS and Linux from a
browser, and can be "installed" to the home screen / desktop. It can later be
wrapped as a native app-store app (see below).

> Results are estimates to support — not replace — an assessment by a competent
> person. Library data are typical reference values; verify them against your
> organisation's approved data and confirm with measurement.

## Calculators

| Category | Calculator | What it does |
|---|---|---|
| Dose | Gamma Dose Rate | Point-source dose/exposure/air-kerma rate from Γ, activity and distance; or solve for activity or the distance to a target rate. Optional shielding by HVL. |
| Dose | Inverse Square | Rate at a new distance, or distance to reach a boundary rate. |
| Dose | Shielding | Shielded rate from thickness, or thickness needed for a target rate (HVL/TVL, μ). |
| Dose | Stay Time & Dose | Max stay time for a dose constraint, or dose received; optionally accounts for source decay. |
| Source | Radioactive Decay | Activity after time (forward / back-calculation), time to decay, half-life from two readings. |
| Source | Specific Activity | Specific activity; activity ↔ mass. |
| Survey | Surface Contamination | Probe count rate → Bq/cm², dpm/100 cm², kBq/m²; compare to a limit. |
| Survey | Detection Limits | Currie L_C, L_D, MDCR, MDA and minimum detectable surface activity. |
| Reference | Unit Conversion | Activity, dose, absorbed dose, dose rate, exposure, contamination, count rate, mass, time, distance. |
| Reference | Nuclide Library | 33 nuclides: half-life, Γ, emissions, approximate HVLs, specific activity. |

Inputs are remembered on the device between uses.

### Key assumptions
- Gamma constants Γ are exposure-rate constants in R·m²/(Ci·h). Dose rate uses
  the field approximation **1 R ≈ 10 mSv (1 rem)**; air kerma uses 8.76 mGy/R.
- Shielding uses approximate broad-beam half-value layers (build-up is only
  implicitly included). Users can enter their own HVL or Γ for any case.

## Development

```bash
npm install
npm run dev        # local dev server
npm test           # unit tests for the calculation engine (vitest)
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

### Project layout
```
src/lib/units.ts        unit definitions & conversion
src/lib/nuclides.ts     nuclide data library
src/lib/calc.ts         pure calculation functions (no UI) + calc.test.ts
src/components/         shared form/result components
src/calculators/        one file per calculator + index.ts registry
```

### Adding a calculator
1. Put any new physics in `src/lib/calc.ts` with tests in `calc.test.ts`.
2. Create `src/calculators/MyCalc.tsx` using the shared field components.
3. Register it in `src/calculators/index.ts` — it appears on the home screen.

## Deploying / distributing
- **Web / PWA:** host the `dist/` folder on any static host (GitHub Pages,
  Netlify, an intranet server). Users open the URL and choose "Add to Home
  Screen" / "Install app". After the first visit it works with no signal.
- **Native app stores (later):** wrap `dist/` with
  [Capacitor](https://capacitorjs.com/) for iOS/Android, or Tauri/Electron for
  desktop. The build uses relative paths so it works unchanged inside a wrapper.

### GitHub Pages
`.github/workflows/deploy.yml` tests, builds and publishes the app on every
push (and can be run by hand from the Actions tab). One-time setup: make the
repository public (or use a paid plan) and set **Settings → Pages → Source** to
**GitHub Actions**. The app is then at `https://<owner>.github.io/<repo>/`.
