import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

export interface CalculatorDef {
  id: string
  title: string
  description: string
  icon: string
  category: 'Dose' | 'Source' | 'Survey' | 'Reference'
  component: LazyExoticComponent<ComponentType>
}

/**
 * Calculator registry. To add a calculator: create a component in this folder
 * and add an entry here — it appears on the home screen automatically.
 */
export const CALCULATORS: CalculatorDef[] = [
  { id: 'gamma', title: 'Gamma Dose Rate', description: 'Point source dose rate, activity or safe distance, with shielding', icon: '☢', category: 'Dose', component: lazy(() => import('./GammaDose')) },
  { id: 'inverse-square', title: 'Inverse Square', description: 'Dose rate at a new distance, or distance to a boundary rate', icon: '⤢', category: 'Dose', component: lazy(() => import('./InverseSquare')) },
  { id: 'shielding', title: 'Shielding', description: 'Shielded dose rate or thickness required (HVL / TVL)', icon: '▦', category: 'Dose', component: lazy(() => import('./Shielding')) },
  { id: 'stay-time', title: 'Stay Time & Dose', description: 'Maximum working time or dose received', icon: '⏱', category: 'Dose', component: lazy(() => import('./StayTime')) },
  { id: 'decay', title: 'Radioactive Decay', description: 'Decay or back-calculate activity, time to decay, half-life', icon: '↘', category: 'Source', component: lazy(() => import('./Decay')) },
  { id: 'specific-activity', title: 'Specific Activity', description: 'Specific activity and mass ↔ activity', icon: '⚖', category: 'Source', component: lazy(() => import('./SpecificActivity')) },
  { id: 'contamination', title: 'Surface Contamination', description: 'Probe count rate to Bq/cm² and comparison to a limit', icon: '◍', category: 'Survey', component: lazy(() => import('./Contamination')) },
  { id: 'mda', title: 'Detection Limits (MDA)', description: 'Currie decision threshold, detection limit and MDA', icon: 'Σ', category: 'Survey', component: lazy(() => import('./Mda')) },
  { id: 'convert', title: 'Unit Conversion', description: 'Activity, dose, dose rate, exposure, contamination…', icon: '⇄', category: 'Reference', component: lazy(() => import('./Convert')) },
  { id: 'library', title: 'Nuclide Library', description: 'Half-lives, gamma constants, HVLs, specific activity', icon: '📖', category: 'Reference', component: lazy(() => import('./Library')) },
]
