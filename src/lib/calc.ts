/**
 * Pure calculation functions. All inputs/outputs are SI-ish base units
 * (seconds, metres, becquerel, grams, Sv/h, cm for shielding) unless stated.
 * Keep this module free of UI code so it can be reused by future platforms.
 */

export const LN2 = Math.LN2
export const AVOGADRO = 6.02214076e23
export const BQ_PER_CI = 3.7e10
/** Air kerma (Gy) per roentgen of exposure (W/e = 33.97 J/C, dry air). */
export const GY_PER_R = 0.00876
/**
 * Field approximation used for gamma: 1 R ≈ 1 rem = 10 mSv. Conservative for
 * most photon energies; replace with an energy-specific conversion if needed.
 */
export const SV_PER_R_FIELD = 0.01

export function decayConstant(halfLife: number): number {
  return LN2 / halfLife
}

// ---------------------------------------------------------------- Decay

/** A(t) = A0 · e^(−λt). Negative t back-calculates (decay correction). */
export function decayedActivity(a0: number, halfLife: number, t: number): number {
  return a0 * Math.exp((-LN2 * t) / halfLife)
}

/** Fraction remaining after time t. */
export function fractionRemaining(halfLife: number, t: number): number {
  return Math.exp((-LN2 * t) / halfLife)
}

/** Time to decay from a0 to a. */
export function timeToDecay(a0: number, a: number, halfLife: number): number {
  if (a0 <= 0 || a <= 0) throw new RangeError('Activities must be positive')
  return (halfLife / LN2) * Math.log(a0 / a)
}

/** Half-life from two measurements separated by time t. */
export function halfLifeFromMeasurements(a0: number, a: number, t: number): number {
  if (a0 <= 0 || a <= 0 || a0 === a) throw new RangeError('Need two different positive activities')
  return (LN2 * t) / Math.log(a0 / a)
}

// ---------------------------------------------------------------- Gamma point source

/**
 * Exposure rate (R/h) at distance d (m) from a point source of activity A (Bq),
 * given Γ in R·m²/(Ci·h). Optional shield transmission factor (0–1).
 */
export function exposureRate(activityBq: number, gammaConstant: number, distanceM: number, transmission = 1): number {
  if (distanceM <= 0) throw new RangeError('Distance must be greater than zero')
  return ((gammaConstant * (activityBq / BQ_PER_CI)) / (distanceM * distanceM)) * transmission
}

/** Activity (Bq) needed to produce an exposure rate (R/h) at distance d (m). */
export function activityFromExposureRate(rateRperH: number, gammaConstant: number, distanceM: number, transmission = 1): number {
  if (gammaConstant <= 0) throw new RangeError('Gamma constant must be greater than zero')
  return ((rateRperH * distanceM * distanceM) / (gammaConstant * transmission)) * BQ_PER_CI
}

/** Distance (m) at which the exposure rate falls to the target rate. */
export function distanceForExposureRate(activityBq: number, gammaConstant: number, targetRperH: number, transmission = 1): number {
  if (targetRperH <= 0) throw new RangeError('Target rate must be greater than zero')
  return Math.sqrt((gammaConstant * (activityBq / BQ_PER_CI) * transmission) / targetRperH)
}

// ---------------------------------------------------------------- Inverse square

/** Rate at d2 given rate at d1: R2 = R1 (d1/d2)². */
export function inverseSquare(rate1: number, d1: number, d2: number): number {
  if (d1 <= 0 || d2 <= 0) throw new RangeError('Distances must be greater than zero')
  return rate1 * (d1 / d2) ** 2
}

/** Distance at which the rate falls to rate2: d2 = d1 √(R1/R2). */
export function inverseSquareDistance(rate1: number, d1: number, rate2: number): number {
  if (rate1 <= 0 || rate2 <= 0 || d1 <= 0) throw new RangeError('Values must be greater than zero')
  return d1 * Math.sqrt(rate1 / rate2)
}

// ---------------------------------------------------------------- Shielding

/** Transmission through thickness x of a shield with half-value layer hvl (same units). */
export function transmissionHVL(thickness: number, hvl: number): number {
  if (hvl <= 0) throw new RangeError('HVL must be greater than zero')
  return 0.5 ** (thickness / hvl)
}

/** Thickness required to reduce by the given transmission factor (0–1). */
export function thicknessForTransmission(transmission: number, hvl: number): number {
  if (transmission <= 0 || transmission > 1) throw new RangeError('Transmission must be in (0, 1]')
  return (hvl * Math.log(1 / transmission)) / LN2
}

/** Tenth-value layer from HVL. */
export function tvlFromHvl(hvl: number): number {
  return (hvl * Math.LN10) / LN2
}

/** Linear attenuation coefficient (per unit thickness) from HVL. */
export function muFromHvl(hvl: number): number {
  return LN2 / hvl
}

// ---------------------------------------------------------------- Dose / stay time

/** Dose = rate × time. */
export function doseFromRate(rate: number, timeH: number): number {
  return rate * timeH
}

/** Stay time (h) = dose limit / rate. */
export function stayTime(doseLimit: number, rate: number): number {
  if (rate <= 0) throw new RangeError('Dose rate must be greater than zero')
  return doseLimit / rate
}

/**
 * Integrated dose from an initial rate R0 over time t when the source decays:
 * D = R0 · (1 − e^(−λt)) / λ. Units: rate per hour, times in hours.
 */
export function decayingDose(r0PerH: number, halfLifeH: number, tH: number): number {
  const lambda = LN2 / halfLifeH
  return (r0PerH * (1 - Math.exp(-lambda * tH))) / lambda
}

// ---------------------------------------------------------------- Specific activity

/** Specific activity (Bq/g) = λ · N_A / M. */
export function specificActivity(halfLifeSeconds: number, atomicMass: number): number {
  return (LN2 / halfLifeSeconds) * (AVOGADRO / atomicMass)
}

export function massFromActivity(activityBq: number, halfLifeSeconds: number, atomicMass: number): number {
  return activityBq / specificActivity(halfLifeSeconds, atomicMass)
}

export function activityFromMass(massG: number, halfLifeSeconds: number, atomicMass: number): number {
  return massG * specificActivity(halfLifeSeconds, atomicMass)
}

// ---------------------------------------------------------------- Contamination & counting

/**
 * Surface activity (Bq/cm²) from a probe reading.
 * @param grossCps gross count rate (cps)
 * @param bkgCps background count rate (cps)
 * @param efficiency instrument surface emission / 4π efficiency as a fraction (counts per decay)
 * @param probeAreaCm2 probe sensitive area (cm²)
 */
export function surfaceActivity(grossCps: number, bkgCps: number, efficiency: number, probeAreaCm2: number): number {
  if (efficiency <= 0 || efficiency > 1) throw new RangeError('Efficiency must be in (0, 1]')
  if (probeAreaCm2 <= 0) throw new RangeError('Probe area must be greater than zero')
  return (grossCps - bkgCps) / (efficiency * probeAreaCm2)
}

export interface DetectionLimits {
  /** Critical level (net counts) — decision threshold, Currie L_C. */
  criticalCounts: number
  /** Detection limit (net counts), Currie L_D. */
  detectionCounts: number
  /** Minimum detectable count rate (cps). */
  mdcr: number
  /** Minimum detectable activity (Bq) — null if efficiency not given. */
  mda: number | null
}

/**
 * Currie (1968) detection limits, 5 % false positive/negative risk, for a
 * paired blank where sample and background count times may differ.
 *
 * L_C = 1.645 √(B (1 + ts/tb))  (counts, scaled to sample time)
 * L_D = 2.71 + 3.29 √(B (1 + ts/tb))
 * With ts = tb this reduces to the familiar L_D = 2.71 + 4.65 √B.
 */
export function currieLimits(bkgCps: number, sampleTimeS: number, bkgTimeS: number, efficiency?: number): DetectionLimits {
  if (sampleTimeS <= 0 || bkgTimeS <= 0) throw new RangeError('Count times must be greater than zero')
  const b = bkgCps * sampleTimeS
  const s = Math.sqrt(b * (1 + sampleTimeS / bkgTimeS))
  const criticalCounts = 1.645 * s
  const detectionCounts = 2.71 + 3.29 * s
  const mdcr = detectionCounts / sampleTimeS
  const mda = efficiency && efficiency > 0 ? mdcr / efficiency : null
  return { criticalCounts, detectionCounts, mdcr, mda }
}

/** Net count rate and its 1σ uncertainty (cps) from gross/background counts. */
export function netCountRate(grossCounts: number, grossTimeS: number, bkgCounts: number, bkgTimeS: number) {
  const rate = grossCounts / grossTimeS - bkgCounts / bkgTimeS
  const sigma = Math.sqrt(grossCounts / grossTimeS ** 2 + bkgCounts / bkgTimeS ** 2)
  return { rate, sigma }
}
