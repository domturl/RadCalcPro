import { NumberField, Results, ResultRow, SelectField, num } from '../components/fields'
import { ACTIVITY, ABSORBED_DOSE, DOSE, DOSE_RATE, EXPOSURE, MASS, SURFACE_ACTIVITY, TIME, DISTANCE, COUNT_RATE, convert, type UnitGroup } from '../lib/units'
import { useStored } from '../lib/useStored'
import { fmt } from '../lib/format'

const QUANTITIES: Record<string, { label: string; group: UnitGroup; def: string }> = {
  activity: { label: 'Activity', group: ACTIVITY, def: 'mCi' },
  dose: { label: 'Dose equivalent', group: DOSE, def: 'mSv' },
  absorbed: { label: 'Absorbed dose', group: ABSORBED_DOSE, def: 'mGy' },
  doserate: { label: 'Dose rate', group: DOSE_RATE, def: 'uSv/h' },
  exposure: { label: 'Exposure', group: EXPOSURE, def: 'mR' },
  surface: { label: 'Surface contamination', group: SURFACE_ACTIVITY, def: 'Bq/cm2' },
  countrate: { label: 'Count rate', group: COUNT_RATE, def: 'cpm' },
  mass: { label: 'Mass', group: MASS, def: 'g' },
  time: { label: 'Time', group: TIME, def: 'h' },
  distance: { label: 'Distance', group: DISTANCE, def: 'm' },
}

export default function Convert() {
  const [q, setQ] = useStored('cv.q', 'activity')
  const [val, setVal] = useStored('cv.v', '1')
  const [unitByQ, setUnitByQ] = useStored<Record<string, string>>('cv.u', {})
  const quantity = QUANTITIES[q] ?? QUANTITIES.activity
  const unit = unitByQ[q] ?? quantity.def
  const n = num(val)

  return (
    <>
      <SelectField label="Quantity" value={q} onChange={setQ} options={Object.entries(QUANTITIES).map(([k, v]) => ({ value: k, label: v.label }))} />
      <NumberField label="Value" value={val} onChange={setVal} units={quantity.group} unit={unit} onUnitChange={(u) => setUnitByQ({ ...unitByQ, [q]: u })} />
      <Results error={Number.isFinite(n) ? null : 'Enter a number'}>
        {quantity.group
          .filter((u) => u.id !== unit)
          .map((u) => (
            <ResultRow key={u.id} label={u.label} value={fmt(convert(n, quantity.group, unit, u.id), 5)} />
          ))}
      </Results>
    </>
  )
}
