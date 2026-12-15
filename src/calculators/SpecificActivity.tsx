import { NumberField, NuclideSelect, Results, ResultRow, Segmented, Note, num, requireNums } from '../components/fields'
import { ACTIVITY, MASS, TIME, toBase, fromBase, findUnit } from '../lib/units'
import { getNuclide, formatHalfLife } from '../lib/nuclides'
import { specificActivity, BQ_PER_CI } from '../lib/calc'
import { useStored, attempt } from '../lib/useStored'
import { fmt } from '../lib/format'

type Mode = 'sa' | 'mass' | 'activity'

export default function SpecificActivity() {
  const [mode, setMode] = useStored<Mode>('sa.mode', 'sa')
  const [nuc, setNuc] = useStored('sa.nuc', 'Co-60')
  const [hl, setHl] = useStored('sa.hl', '')
  const [hlU, setHlU] = useStored('sa.hlu', 'y')
  const [m, setM] = useStored('sa.m', '')
  const [act, setAct] = useStored('sa.a', '1')
  const [actU, setActU] = useStored('sa.au', 'GBq')
  const [mass, setMass] = useStored('sa.mass', '1')
  const [massU, setMassU] = useStored('sa.massu', 'ug')

  const nuclide = nuc === 'custom' ? undefined : getNuclide(nuc)

  const res = attempt(() => {
    const T = nuclide ? nuclide.halfLifeSeconds : toBase(num(hl), TIME, hlU)
    const M = nuclide ? nuclide.atomicMass : num(m)
    requireNums({ 'half-life': T, 'atomic mass': M })
    if (!(T > 0) || !(M > 0)) throw new Error('Half-life and atomic mass must be positive')
    const sa = specificActivity(T, M) // Bq/g
    if (mode === 'mass') {
      const A = toBase(num(act), ACTIVITY, actU)
      requireNums({ activity: A })
      return { sa, mass: A / sa }
    }
    if (mode === 'activity') {
      const g = toBase(num(mass), MASS, massU)
      requireNums({ mass: g })
      return { sa, activity: g * sa }
    }
    return { sa }
  })
  const v = res.value

  return (
    <>
      <Segmented<Mode> value={mode} onChange={setMode} options={[{ value: 'sa', label: 'Specific activity' }, { value: 'mass', label: 'Activity → mass' }, { value: 'activity', label: 'Mass → activity' }]} />
      <NuclideSelect value={nuc} onChange={setNuc} allowCustom />
      {nuclide ? (
        <Note>T½ = {formatHalfLife(nuclide.halfLifeSeconds)} · M = {nuclide.atomicMass} g/mol</Note>
      ) : (
        <>
          <NumberField label="Half-life" value={hl} onChange={setHl} units={TIME} unit={hlU} onUnitChange={setHlU} />
          <NumberField label="Atomic mass" value={m} onChange={setM} suffix="g/mol" />
        </>
      )}
      {mode === 'mass' && <NumberField label="Activity" value={act} onChange={setAct} units={ACTIVITY} unit={actU} onUnitChange={setActU} />}
      {mode === 'activity' && <NumberField label="Mass" value={mass} onChange={setMass} units={MASS} unit={massU} onUnitChange={setMassU} />}
      <Results error={res.error}>
        {v && v.mass !== undefined && <ResultRow primary label="Mass" value={`${fmt(fromBase(v.mass, MASS, massU))} ${findUnit(MASS, massU).label}`} />}
        {v && v.activity !== undefined && <ResultRow primary label="Activity" value={`${fmt(fromBase(v.activity, ACTIVITY, actU))} ${findUnit(ACTIVITY, actU).label}`} />}
        {v && (
          <>
            <ResultRow primary={mode === 'sa'} label="Specific activity" value={`${fmt(v.sa)} Bq/g`} />
            <ResultRow label="" value={`${fmt(v.sa / BQ_PER_CI)} Ci/g`} />
          </>
        )}
      </Results>
      <Note>SA = (ln 2 / T½) × N<sub>A</sub> / M, for the pure (carrier-free) nuclide.</Note>
    </>
  )
}
