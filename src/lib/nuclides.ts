/**
 * Nuclide library.
 *
 * IMPORTANT: values are typical published reference values intended for field
 * estimates. They must be checked against your organisation's approved data
 * before being relied on for compliance or safety-critical decisions.
 *
 * - halfLifeSeconds: physical half-life.
 * - atomicMass: g/mol (mass number used as an approximation where noted).
 * - gammaConstant: exposure rate constant in R·m²/(Ci·h) — i.e. R/h at 1 m
 *   from a 1 Ci unshielded point source. Includes short-lived progeny in
 *   equilibrium where noted. null = pure alpha/beta emitter (no useful
 *   gamma constant).
 * - hvlCm: approximate broad-beam half-value layers (cm) for common shields.
 */

export type ShieldMaterial = 'lead' | 'steel' | 'concrete' | 'water' | 'tungsten'

export const SHIELD_MATERIALS: { id: ShieldMaterial; label: string }[] = [
  { id: 'lead', label: 'Lead' },
  { id: 'tungsten', label: 'Tungsten' },
  { id: 'steel', label: 'Steel' },
  { id: 'concrete', label: 'Concrete' },
  { id: 'water', label: 'Water' },
]

export interface Nuclide {
  id: string
  name: string
  halfLifeSeconds: number
  atomicMass: number
  gammaConstant: number | null
  emissions: string
  hvlCm?: Partial<Record<ShieldMaterial, number>>
  notes?: string
}

const MIN = 60
const H = 3600
const D = 86400
const Y = 365.25 * D

export const NUCLIDES: Nuclide[] = [
  { id: 'H-3', name: 'Tritium', halfLifeSeconds: 12.32 * Y, atomicMass: 3.016, gammaConstant: null, emissions: 'β⁻ (low energy)' },
  { id: 'C-14', name: 'Carbon-14', halfLifeSeconds: 5700 * Y, atomicMass: 14.003, gammaConstant: null, emissions: 'β⁻' },
  { id: 'F-18', name: 'Fluorine-18', halfLifeSeconds: 109.77 * MIN, atomicMass: 18.001, gammaConstant: 0.57, emissions: 'β⁺, 511 keV annihilation γ', hvlCm: { lead: 0.41, tungsten: 0.28, concrete: 3.4, steel: 1.1 } },
  { id: 'Na-22', name: 'Sodium-22', halfLifeSeconds: 2.6029 * Y, atomicMass: 21.994, gammaConstant: 1.2, emissions: 'β⁺, γ 1275 keV + 511 keV' },
  { id: 'Na-24', name: 'Sodium-24', halfLifeSeconds: 14.997 * H, atomicMass: 23.991, gammaConstant: 1.84, emissions: 'β⁻, γ 1369, 2754 keV' },
  { id: 'P-32', name: 'Phosphorus-32', halfLifeSeconds: 14.268 * D, atomicMass: 31.974, gammaConstant: null, emissions: 'β⁻ (1.71 MeV max) — use low-Z shielding (Perspex) to limit bremsstrahlung' },
  { id: 'S-35', name: 'Sulphur-35', halfLifeSeconds: 87.37 * D, atomicMass: 34.969, gammaConstant: null, emissions: 'β⁻' },
  { id: 'Cr-51', name: 'Chromium-51', halfLifeSeconds: 27.704 * D, atomicMass: 50.945, gammaConstant: 0.016, emissions: 'EC, γ 320 keV' },
  { id: 'Mn-54', name: 'Manganese-54', halfLifeSeconds: 312.2 * D, atomicMass: 53.940, gammaConstant: 0.47, emissions: 'EC, γ 835 keV' },
  { id: 'Fe-59', name: 'Iron-59', halfLifeSeconds: 44.495 * D, atomicMass: 58.935, gammaConstant: 0.64, emissions: 'β⁻, γ 1099, 1292 keV' },
  { id: 'Co-57', name: 'Cobalt-57', halfLifeSeconds: 271.74 * D, atomicMass: 56.936, gammaConstant: 0.09, emissions: 'EC, γ 122, 136 keV', hvlCm: { lead: 0.02 } },
  { id: 'Co-60', name: 'Cobalt-60', halfLifeSeconds: 5.2713 * Y, atomicMass: 59.934, gammaConstant: 1.32, emissions: 'β⁻, γ 1173, 1332 keV', hvlCm: { lead: 1.2, tungsten: 0.8, steel: 2.1, concrete: 6.2, water: 11 } },
  { id: 'Zn-65', name: 'Zinc-65', halfLifeSeconds: 243.93 * D, atomicMass: 64.929, gammaConstant: 0.27, emissions: 'EC, β⁺, γ 1116 keV' },
  { id: 'Se-75', name: 'Selenium-75', halfLifeSeconds: 119.78 * D, atomicMass: 74.923, gammaConstant: 0.2, emissions: 'EC, γ 136–401 keV', hvlCm: { lead: 0.1, tungsten: 0.08, steel: 0.8, concrete: 3.0 } },
  { id: 'Sr-90', name: 'Strontium-90 (+Y-90)', halfLifeSeconds: 28.79 * Y, atomicMass: 89.908, gammaConstant: null, emissions: 'β⁻ (Y-90 daughter 2.28 MeV max)' },
  { id: 'Mo-99', name: 'Molybdenum-99', halfLifeSeconds: 65.94 * H, atomicMass: 98.908, gammaConstant: 0.18, emissions: 'β⁻, γ 740, 778 keV (+Tc-99m)', notes: 'Γ value includes Tc-99m in equilibrium.' },
  { id: 'Tc-99m', name: 'Technetium-99m', halfLifeSeconds: 6.0067 * H, atomicMass: 98.906, gammaConstant: 0.078, emissions: 'IT, γ 140 keV', hvlCm: { lead: 0.03, tungsten: 0.02, concrete: 2.0, water: 4.6 } },
  { id: 'In-111', name: 'Indium-111', halfLifeSeconds: 2.8047 * D, atomicMass: 110.905, gammaConstant: 0.32, emissions: 'EC, γ 171, 245 keV', hvlCm: { lead: 0.1 } },
  { id: 'I-123', name: 'Iodine-123', halfLifeSeconds: 13.2235 * H, atomicMass: 122.906, gammaConstant: 0.16, emissions: 'EC, γ 159 keV', hvlCm: { lead: 0.04 } },
  { id: 'I-125', name: 'Iodine-125', halfLifeSeconds: 59.4 * D, atomicMass: 124.905, gammaConstant: 0.07, emissions: 'EC, γ/X 27–35 keV', hvlCm: { lead: 0.002 } },
  { id: 'I-131', name: 'Iodine-131', halfLifeSeconds: 8.0252 * D, atomicMass: 130.906, gammaConstant: 0.22, emissions: 'β⁻, γ 364 keV', hvlCm: { lead: 0.3, tungsten: 0.21, steel: 1.3, concrete: 4.7 } },
  { id: 'Ba-133', name: 'Barium-133', halfLifeSeconds: 10.551 * Y, atomicMass: 132.906, gammaConstant: 0.24, emissions: 'EC, γ 81–384 keV' },
  { id: 'Cs-137', name: 'Caesium-137 (+Ba-137m)', halfLifeSeconds: 30.08 * Y, atomicMass: 136.907, gammaConstant: 0.33, emissions: 'β⁻, γ 662 keV (Ba-137m)', hvlCm: { lead: 0.65, tungsten: 0.45, steel: 1.6, concrete: 4.9, water: 9 } },
  { id: 'Lu-177', name: 'Lutetium-177', halfLifeSeconds: 6.647 * D, atomicMass: 176.944, gammaConstant: 0.02, emissions: 'β⁻, γ 113, 208 keV', hvlCm: { lead: 0.06 } },
  { id: 'Ir-192', name: 'Iridium-192', halfLifeSeconds: 73.829 * D, atomicMass: 191.963, gammaConstant: 0.48, emissions: 'β⁻, EC, γ 296–612 keV', hvlCm: { lead: 0.48, tungsten: 0.33, steel: 1.3, concrete: 4.3, water: 8 } },
  { id: 'Au-198', name: 'Gold-198', halfLifeSeconds: 2.6941 * D, atomicMass: 197.968, gammaConstant: 0.23, emissions: 'β⁻, γ 412 keV', hvlCm: { lead: 0.33 } },
  { id: 'Tl-201', name: 'Thallium-201', halfLifeSeconds: 3.0421 * D, atomicMass: 200.971, gammaConstant: 0.045, emissions: 'EC, X 69–83 keV, γ 135, 167 keV', hvlCm: { lead: 0.03 } },
  { id: 'Ra-226', name: 'Radium-226 (+progeny)', halfLifeSeconds: 1600 * Y, atomicMass: 226.025, gammaConstant: 0.825, emissions: 'α, γ (progeny, up to 2.2 MeV)', hvlCm: { lead: 1.66, steel: 2.2, concrete: 6.9 }, notes: 'Γ for Ra-226 in equilibrium with progeny, 0.5 mm Pt filtration.' },
  { id: 'Am-241', name: 'Americium-241', halfLifeSeconds: 432.6 * Y, atomicMass: 241.057, gammaConstant: 0.012, emissions: 'α, γ 59.5 keV', hvlCm: { lead: 0.0125, steel: 0.1, concrete: 1.2 } },
  { id: 'Pu-239', name: 'Plutonium-239', halfLifeSeconds: 24110 * Y, atomicMass: 239.052, gammaConstant: null, emissions: 'α (weak X/γ)' },
  { id: 'K-40', name: 'Potassium-40', halfLifeSeconds: 1.248e9 * Y, atomicMass: 39.964, gammaConstant: 0.077, emissions: 'β⁻, EC, γ 1461 keV' },
  { id: 'U-238', name: 'Uranium-238', halfLifeSeconds: 4.468e9 * Y, atomicMass: 238.051, gammaConstant: null, emissions: 'α (progeny β/γ)' },
  { id: 'Th-232', name: 'Thorium-232', halfLifeSeconds: 1.405e10 * Y, atomicMass: 232.038, gammaConstant: null, emissions: 'α (progeny β/γ)' },
]

export function getNuclide(id: string): Nuclide | undefined {
  return NUCLIDES.find((n) => n.id === id)
}

export function formatHalfLife(seconds: number): string {
  if (seconds >= Y) return `${sig(seconds / Y)} y`
  if (seconds >= D) return `${sig(seconds / D)} d`
  if (seconds >= H) return `${sig(seconds / H)} h`
  if (seconds >= MIN) return `${sig(seconds / MIN)} min`
  return `${sig(seconds)} s`
}

function sig(x: number): string {
  return Number(x.toPrecision(5)).toString()
}
