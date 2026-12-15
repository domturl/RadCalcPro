import { NumberField, Results, ResultRow, Segmented, Note, num, requireNums } from '../components/fields'
import { DISTANCE, DOSE_RATE, toBase, fromBase, findUnit } from '../lib/units'
import { inverseSquare, inverseSquareDistance } from '../lib/calc'
import { useStored, attempt } from '../lib/useStored'
import { fmt } from '../lib/format'

type Mode = 'rate' | 'distance'

export default function InverseSquare() {
  const [mode, setMode] = useStored<Mode>('isq.mode', 'rate')
  const [r1, setR1] = useStored('isq.r1', '100')
  const [r1u, setR1u] = useStored('isq.r1u', 'uSv/h')
  const [d1, setD1] = useStored('isq.d1', '1')
  const [d1u, setD1u] = useStored('isq.d1u', 'm')
  const [d2, setD2] = useStored('isq.d2', '3')
  const [d2u, setD2u] = useStored('isq.d2u', 'm')
  const [r2, setR2] = useStored('isq.r2', '7.5')
  const [r2u, setR2u] = useStored('isq.r2u', 'uSv/h')

  const res = attempt(() => {
    const R1 = toBase(num(r1), DOSE_RATE, r1u)
    const D1 = toBase(num(d1), DISTANCE, d1u)
    if (mode === 'rate') {
      const D2 = toBase(num(d2), DISTANCE, d2u)
      requireNums({ 'measured rate': R1, 'measured distance': D1, 'new distance': D2 })
      return { kind: 'rate' as const, r: inverseSquare(R1, D1, D2) }
    }
    const R2 = toBase(num(r2), DOSE_RATE, r2u)
    requireNums({ 'measured rate': R1, 'measured distance': D1, 'target rate': R2 })
    return { kind: 'distance' as const, d: inverseSquareDistance(R1, D1, R2) }
  })
  const v = res.value

  return (
    <>
      <Segmented<Mode> value={mode} onChange={setMode} options={[{ value: 'rate', label: 'Rate at distance' }, { value: 'distance', label: 'Distance for rate' }]} />
      <NumberField label="Measured dose rate" value={r1} onChange={setR1} units={DOSE_RATE} unit={r1u} onUnitChange={setR1u} />
      <NumberField label="At distance" value={d1} onChange={setD1} units={DISTANCE} unit={d1u} onUnitChange={setD1u} />
      {mode === 'rate' ? (
        <NumberField label="New distance" value={d2} onChange={setD2} units={DISTANCE} unit={d2u} onUnitChange={setD2u} />
      ) : (
        <NumberField label="Target dose rate" value={r2} onChange={setR2} units={DOSE_RATE} unit={r2u} onUnitChange={setR2u} hint="e.g. a boundary or controlled-area dose rate" />
      )}
      <Results error={res.error}>
        {v?.kind === 'rate' && <ResultRow primary label="Dose rate" value={`${fmt(fromBase(v.r, DOSE_RATE, r1u))} ${findUnit(DOSE_RATE, r1u).label}`} />}
        {v?.kind === 'distance' && <ResultRow primary label="Distance" value={`${fmt(fromBase(v.d, DISTANCE, d1u))} ${findUnit(DISTANCE, d1u).label}`} />}
      </Results>
      <Note>R₂ = R₁ × (d₁/d₂)². Valid for a point source in air at distances large compared with the source size; measure from the source centre.</Note>
    </>
  )
}
