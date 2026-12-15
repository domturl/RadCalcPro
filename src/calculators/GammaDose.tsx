import { NumberField, NuclideSelect, Results, ResultRow, Segmented, SelectField, Note, num, requireNums } from '../components/fields'
import { ACTIVITY, DISTANCE, DOSE_RATE, THICKNESS, toBase, fromBase, findUnit } from '../lib/units'
import { getNuclide, SHIELD_MATERIALS, type ShieldMaterial } from '../lib/nuclides'
import { exposureRate, activityFromExposureRate, distanceForExposureRate, transmissionHVL, GY_PER_R, SV_PER_R_FIELD } from '../lib/calc'
import { useStored, attempt } from '../lib/useStored'
import { fmt } from '../lib/format'

type Mode = 'rate' | 'activity' | 'distance'

export default function GammaDose() {
  const [mode, setMode] = useStored<Mode>('gamma.mode', 'rate')
  const [nuc, setNuc] = useStored('gamma.nuc', 'Cs-137')
  const [customGamma, setCustomGamma] = useStored('gamma.g', '')
  const [act, setAct] = useStored('gamma.a', '1')
  const [actU, setActU] = useStored('gamma.au', 'GBq')
  const [dist, setDist] = useStored('gamma.d', '1')
  const [distU, setDistU] = useStored('gamma.du', 'm')
  const [rate, setRate] = useStored('gamma.r', '20')
  const [rateU, setRateU] = useStored('gamma.ru', 'uSv/h')
  const [shield, setShield] = useStored<'none' | ShieldMaterial | 'custom'>('gamma.sh', 'none')
  const [thick, setThick] = useStored('gamma.t', '0')
  const [thickU, setThickU] = useStored('gamma.tu', 'cm')
  const [customHvl, setCustomHvl] = useStored('gamma.hvl', '')

  const nuclide = nuc === 'custom' ? undefined : getNuclide(nuc)
  const autoHvl = nuclide && shield !== 'none' && shield !== 'custom' ? nuclide.hvlCm?.[shield] : undefined

  const res = attempt(() => {
    const gamma = nuclide ? nuclide.gammaConstant! : num(customGamma)
    if (!(gamma > 0)) throw new Error('Enter a valid gamma constant')
    let trans = 1
    if (shield !== 'none') {
      const hvl = shield === 'custom' || autoHvl === undefined ? num(customHvl) : autoHvl
      const x = toBase(num(thick), THICKNESS, thickU)
      requireNums({ HVL: hvl, 'shield thickness': x })
      trans = transmissionHVL(x, hvl)
    }
    // Rates handled internally in R/h. Field approximation 1 R ≈ 10 mSv.
    const rToSv = SV_PER_R_FIELD
    if (mode === 'rate') {
      const A = toBase(num(act), ACTIVITY, actU)
      const d = toBase(num(dist), DISTANCE, distU)
      requireNums({ activity: A, distance: d })
      return { kind: 'rate' as const, x: exposureRate(A, gamma, d, trans), trans }
    }
    const targetSvH = toBase(num(rate), DOSE_RATE, rateU)
    if (mode === 'activity') {
      const d = toBase(num(dist), DISTANCE, distU)
      requireNums({ 'dose rate': targetSvH, distance: d })
      return { kind: 'activity' as const, A: activityFromExposureRate(targetSvH / rToSv, gamma, d, trans), trans }
    }
    const A = toBase(num(act), ACTIVITY, actU)
    requireNums({ activity: A, 'dose rate': targetSvH })
    return { kind: 'distance' as const, d: distanceForExposureRate(A, gamma, targetSvH / rToSv, trans), trans }
  })

  const v = res.value
  const shieldNeedsHvl = shield !== 'none' && (shield === 'custom' || autoHvl === undefined)

  return (
    <>
      <Segmented<Mode>
        value={mode}
        onChange={setMode}
        options={[
          { value: 'rate', label: 'Dose rate' },
          { value: 'activity', label: 'Activity' },
          { value: 'distance', label: 'Distance' },
        ]}
      />
      <NuclideSelect value={nuc} onChange={setNuc} gammaOnly allowCustom />
      {nuclide ? (
        <Note>Γ = {nuclide.gammaConstant} R·m²/(Ci·h) — {nuclide.emissions}{nuclide.notes ? `. ${nuclide.notes}` : ''}</Note>
      ) : (
        <NumberField label="Gamma constant Γ" value={customGamma} onChange={setCustomGamma} suffix="R·m²/(Ci·h)" hint="R/h at 1 m from 1 Ci. (1 R·m²/(Ci·h) = 0.27 mSv·m²/(GBq·h) approx.)" />
      )}
      {mode !== 'activity' && <NumberField label="Activity" value={act} onChange={setAct} units={ACTIVITY} unit={actU} onUnitChange={setActU} />}
      {mode !== 'distance' && <NumberField label="Distance from source" value={dist} onChange={setDist} units={DISTANCE} unit={distU} onUnitChange={setDistU} />}
      {mode !== 'rate' && <NumberField label="Target dose rate" value={rate} onChange={setRate} units={DOSE_RATE} unit={rateU} onUnitChange={setRateU} />}

      <SelectField
        label="Shielding"
        value={shield}
        onChange={(s) => setShield(s as typeof shield)}
        options={[{ value: 'none', label: 'None' }, ...SHIELD_MATERIALS.map((m) => ({ value: m.id, label: m.label })), { value: 'custom', label: 'Custom HVL…' }]}
      />
      {shield !== 'none' && (
        <>
          <NumberField label="Shield thickness" value={thick} onChange={setThick} units={THICKNESS} unit={thickU} onUnitChange={setThickU} />
          {autoHvl !== undefined && shield !== 'custom' && <Note>HVL ≈ {autoHvl} cm (approximate broad-beam value)</Note>}
          {shieldNeedsHvl && <NumberField label="Half-value layer (cm)" value={customHvl} onChange={setCustomHvl} suffix="cm" hint={shield !== 'custom' ? 'No library HVL for this nuclide/material — enter one.' : undefined} />}
        </>
      )}

      <Results error={res.error}>
        {v?.kind === 'rate' && (
          <>
            <ResultRow primary label="Dose rate (≈)" value={`${fmt(fromBase(v.x * SV_PER_R_FIELD, DOSE_RATE, rateU))} ${findUnit(DOSE_RATE, rateU).label}`} />
            <ResultRow label="Exposure rate" value={`${fmt(v.x * 1000)} mR/h`} />
            <ResultRow label="Air kerma rate" value={`${fmt(v.x * GY_PER_R * 1e6)} µGy/h`} />
            <ResultRow label="Dose rate (US units)" value={`${fmt(v.x * 1000)} mrem/h`} />
          </>
        )}
        {v?.kind === 'activity' && (
          <>
            <ResultRow primary label="Activity" value={`${fmt(fromBase(v.A, ACTIVITY, actU))} ${findUnit(ACTIVITY, actU).label}`} />
            <ResultRow label="Activity (Bq)" value={`${fmt(v.A)} Bq`} />
          </>
        )}
        {v?.kind === 'distance' && (
          <>
            <ResultRow primary label="Distance" value={`${fmt(fromBase(v.d, DISTANCE, distU))} ${findUnit(DISTANCE, distU).label}`} />
            <ResultRow label="Distance (m)" value={`${fmt(v.d)} m`} />
          </>
        )}
        {v && v.trans < 1 && <ResultRow label="Shield transmission" value={fmt(v.trans)} />}
      </Results>
      <Note>
        Point-source, inverse-square estimate. Dose rate uses the field approximation 1 R ≈ 10 mSv (1 rem); air kerma uses
        8.76 mGy/R. Not valid within a few source dimensions of an extended source. Shielding uses broad-beam HVLs
        that are energy- and geometry-dependent.
      </Note>
    </>
  )
}
