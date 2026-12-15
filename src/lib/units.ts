/**
 * Unit definitions. Every quantity has a base unit and each unit carries the
 * factor that converts ONE of that unit into the base unit.
 */
export interface Unit {
  id: string
  label: string
  /** Multiply a value in this unit by `toBase` to get the base unit. */
  toBase: number
}

export type UnitGroup = readonly Unit[]

/** Activity, base: becquerel (Bq). */
export const ACTIVITY: UnitGroup = [
  { id: 'Bq', label: 'Bq', toBase: 1 },
  { id: 'kBq', label: 'kBq', toBase: 1e3 },
  { id: 'MBq', label: 'MBq', toBase: 1e6 },
  { id: 'GBq', label: 'GBq', toBase: 1e9 },
  { id: 'TBq', label: 'TBq', toBase: 1e12 },
  { id: 'pCi', label: 'pCi', toBase: 3.7e-2 },
  { id: 'nCi', label: 'nCi', toBase: 37 },
  { id: 'uCi', label: 'µCi', toBase: 3.7e4 },
  { id: 'mCi', label: 'mCi', toBase: 3.7e7 },
  { id: 'Ci', label: 'Ci', toBase: 3.7e10 },
  { id: 'kCi', label: 'kCi', toBase: 3.7e13 },
  { id: 'dps', label: 'dps', toBase: 1 },
  { id: 'dpm', label: 'dpm', toBase: 1 / 60 },
]

/** Time, base: second. */
export const TIME: UnitGroup = [
  { id: 's', label: 'seconds', toBase: 1 },
  { id: 'min', label: 'minutes', toBase: 60 },
  { id: 'h', label: 'hours', toBase: 3600 },
  { id: 'd', label: 'days', toBase: 86400 },
  { id: 'y', label: 'years', toBase: 365.25 * 86400 },
]

/** Distance, base: metre. */
export const DISTANCE: UnitGroup = [
  { id: 'mm', label: 'mm', toBase: 1e-3 },
  { id: 'cm', label: 'cm', toBase: 1e-2 },
  { id: 'm', label: 'm', toBase: 1 },
  { id: 'in', label: 'in', toBase: 0.0254 },
  { id: 'ft', label: 'ft', toBase: 0.3048 },
]

/** Thickness (shielding), base: centimetre. */
export const THICKNESS: UnitGroup = [
  { id: 'mm', label: 'mm', toBase: 0.1 },
  { id: 'cm', label: 'cm', toBase: 1 },
  { id: 'm', label: 'm', toBase: 100 },
  { id: 'in', label: 'in', toBase: 2.54 },
]

/** Dose (equivalent / effective), base: sievert. Gy/rad listed for absorbed dose with a radiation weighting of 1. */
export const DOSE: UnitGroup = [
  { id: 'nSv', label: 'nSv', toBase: 1e-9 },
  { id: 'uSv', label: 'µSv', toBase: 1e-6 },
  { id: 'mSv', label: 'mSv', toBase: 1e-3 },
  { id: 'Sv', label: 'Sv', toBase: 1 },
  { id: 'urem', label: 'µrem', toBase: 1e-8 },
  { id: 'mrem', label: 'mrem', toBase: 1e-5 },
  { id: 'rem', label: 'rem', toBase: 1e-2 },
]

/** Absorbed dose, base: gray. */
export const ABSORBED_DOSE: UnitGroup = [
  { id: 'nGy', label: 'nGy', toBase: 1e-9 },
  { id: 'uGy', label: 'µGy', toBase: 1e-6 },
  { id: 'mGy', label: 'mGy', toBase: 1e-3 },
  { id: 'Gy', label: 'Gy', toBase: 1 },
  { id: 'mrad', label: 'mrad', toBase: 1e-5 },
  { id: 'rad', label: 'rad', toBase: 1e-2 },
]

/** Exposure, base: coulomb per kilogram. 1 R = 2.58e-4 C/kg. */
export const EXPOSURE: UnitGroup = [
  { id: 'uR', label: 'µR', toBase: 2.58e-10 },
  { id: 'mR', label: 'mR', toBase: 2.58e-7 },
  { id: 'R', label: 'R', toBase: 2.58e-4 },
  { id: 'C/kg', label: 'C/kg', toBase: 1 },
  { id: 'mC/kg', label: 'mC/kg', toBase: 1e-3 },
]

/** Dose rate, base: Sv/h. */
export const DOSE_RATE: UnitGroup = [
  { id: 'nSv/h', label: 'nSv/h', toBase: 1e-9 },
  { id: 'uSv/h', label: 'µSv/h', toBase: 1e-6 },
  { id: 'mSv/h', label: 'mSv/h', toBase: 1e-3 },
  { id: 'Sv/h', label: 'Sv/h', toBase: 1 },
  { id: 'urem/h', label: 'µrem/h', toBase: 1e-8 },
  { id: 'mrem/h', label: 'mrem/h', toBase: 1e-5 },
  { id: 'rem/h', label: 'rem/h', toBase: 1e-2 },
  { id: 'uSv/min', label: 'µSv/min', toBase: 6e-5 },
  { id: 'mSv/min', label: 'mSv/min', toBase: 6e-2 },
]

/** Mass, base: gram. */
export const MASS: UnitGroup = [
  { id: 'pg', label: 'pg', toBase: 1e-12 },
  { id: 'ng', label: 'ng', toBase: 1e-9 },
  { id: 'ug', label: 'µg', toBase: 1e-6 },
  { id: 'mg', label: 'mg', toBase: 1e-3 },
  { id: 'g', label: 'g', toBase: 1 },
  { id: 'kg', label: 'kg', toBase: 1e3 },
]

/** Area, base: cm². */
export const AREA: UnitGroup = [
  { id: 'cm2', label: 'cm²', toBase: 1 },
  { id: 'm2', label: 'm²', toBase: 1e4 },
  { id: 'in2', label: 'in²', toBase: 6.4516 },
]

/** Surface contamination, base: Bq/cm². */
export const SURFACE_ACTIVITY: UnitGroup = [
  { id: 'Bq/cm2', label: 'Bq/cm²', toBase: 1 },
  { id: 'kBq/m2', label: 'kBq/m²', toBase: 0.1 },
  { id: 'Bq/m2', label: 'Bq/m²', toBase: 1e-4 },
  { id: 'dpm/100cm2', label: 'dpm/100 cm²', toBase: 1 / 6000 },
  { id: 'uCi/cm2', label: 'µCi/cm²', toBase: 3.7e4 },
]

/** Count rate, base: counts per second. */
export const COUNT_RATE: UnitGroup = [
  { id: 'cps', label: 'cps', toBase: 1 },
  { id: 'cpm', label: 'cpm', toBase: 1 / 60 },
]

export function findUnit(group: UnitGroup, id: string): Unit {
  const u = group.find((x) => x.id === id)
  if (!u) throw new Error(`Unknown unit "${id}"`)
  return u
}

export function toBase(value: number, group: UnitGroup, unitId: string): number {
  return value * findUnit(group, unitId).toBase
}

export function fromBase(value: number, group: UnitGroup, unitId: string): number {
  return value / findUnit(group, unitId).toBase
}

export function convert(value: number, group: UnitGroup, from: string, to: string): number {
  return fromBase(toBase(value, group, from), group, to)
}
