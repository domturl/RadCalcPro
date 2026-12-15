import { NumberField, NuclideSelect, Results, ResultRow, Segmented, Note, num, requireNums } from '../components/fields'
import { ACTIVITY, TIME, toBase, fromBase } from '../lib/units'
import { getNuclide, formatHalfLife } from '../lib/nuclides'
import { decayedActivity, timeToDecay, halfLifeFromMeasurements, fractionRemaining } from '../lib/calc'
import { useStored, attempt } from '../lib/useStored'
import { fmt, fmtDuration } from '../lib/format'

type Mode = 'activity' | 'time' | 'halflife'

export default function Decay() {
  const [mode, setMode] = useStored<Mode>('decay.mode', 'activity')
  const [nuc, setNuc] = useStored('decay.nuc', 'Cs-137')
  const [customHl, setCustomHl] = useStored('decay.hl', '')
  const [hlUnit, setHlUnit] = useStored('decay.hlu', 'd')
  const [a0, setA0] = useStored('decay.a0', '100')
  const [a0u, setA0u] = useStored('decay.a0u', 'MBq')
  const [a1, setA1] = useStored('decay.a1', '50')
  const [a1u, setA1u] = useStored('decay.a1u', 'MBq')
  const [t, setT] = useStored('decay.t', '1')
  const [tu, setTu] = useStored('decay.tu', 'y')
  const [direction, setDirection] = useStored<'forward' | 'back'>('decay.dir', 'forward')

  const nuclide = nuc === 'custom' ? undefined : getNuclide(nuc)
  const halfLife = () => {
    if (nuclide) return nuclide.halfLifeSeconds
    const h = toBase(num(customHl), TIME, hlUnit)
    if (!(h > 0)) throw new Error('Enter a valid half-life')
    return h
  }

  const res = attempt(() => {
    if (mode === 'activity') {
      const A0 = toBase(num(a0), ACTIVITY, a0u)
      const time = toBase(num(t), TIME, tu) * (direction === 'back' ? -1 : 1)
      requireNums({ activity: A0, time })
      const hl = halfLife()
      return { A: decayedActivity(A0, hl, time), f: fractionRemaining(hl, time), n: time / hl }
    }
    if (mode === 'time') {
      const A0 = toBase(num(a0), ACTIVITY, a0u)
      const A1 = toBase(num(a1), ACTIVITY, a1u)
      requireNums({ 'initial activity': A0, 'final activity': A1 })
      const hl = halfLife()
      return { time: timeToDecay(A0, A1, hl), n: timeToDecay(A0, A1, hl) / hl }
    }
    const A0 = toBase(num(a0), ACTIVITY, a0u)
    const A1 = toBase(num(a1), ACTIVITY, a1u)
    const time = toBase(num(t), TIME, tu)
    requireNums({ 'first reading': A0, 'second reading': A1, 'elapsed time': time })
    return { hl: halfLifeFromMeasurements(A0, A1, time) }
  })

  return (
    <>
      <Segmented<Mode>
        value={mode}
        onChange={setMode}
        options={[
          { value: 'activity', label: 'Activity' },
          { value: 'time', label: 'Time' },
          { value: 'halflife', label: 'Half-life' },
        ]}
      />
      {mode !== 'halflife' && (
        <>
          <NuclideSelect value={nuc} onChange={setNuc} allowCustom />
          {nuclide ? (
            <Note>Half-life: {formatHalfLife(nuclide.halfLifeSeconds)}</Note>
          ) : (
            <NumberField label="Half-life" value={customHl} onChange={setCustomHl} units={TIME} unit={hlUnit} onUnitChange={setHlUnit} />
          )}
        </>
      )}
      <NumberField label={mode === 'halflife' ? 'First reading' : 'Initial activity'} value={a0} onChange={setA0} units={ACTIVITY} unit={a0u} onUnitChange={setA0u} />
      {mode !== 'activity' && (
        <NumberField label={mode === 'halflife' ? 'Second reading' : 'Final activity'} value={a1} onChange={setA1} units={ACTIVITY} unit={a1u} onUnitChange={setA1u} />
      )}
      {mode !== 'time' && (
        <NumberField label="Elapsed time" value={t} onChange={setT} units={TIME} unit={tu} onUnitChange={setTu} />
      )}
      {mode === 'activity' && (
        <Segmented
          value={direction}
          onChange={setDirection}
          options={[
            { value: 'forward', label: 'Decay forward' },
            { value: 'back', label: 'Back-calculate' },
          ]}
        />
      )}
      <Results error={res.error}>
        {res.value && 'A' in res.value && res.value.A !== undefined && (
          <>
            <ResultRow primary label="Activity" value={`${fmt(fromBase(res.value.A, ACTIVITY, a0u))} ${ACTIVITY.find((u) => u.id === a0u)!.label}`} />
            <ResultRow label="Activity (Bq)" value={`${fmt(res.value.A)} Bq`} />
            <ResultRow label="Fraction remaining" value={fmt(res.value.f)} />
            <ResultRow label="Half-lives elapsed" value={fmt(res.value.n)} />
          </>
        )}
        {res.value && 'time' in res.value && res.value.time !== undefined && (
          <>
            <ResultRow primary label="Time required" value={fmtDuration(res.value.time)} />
            <ResultRow label={`In ${TIME.find((u) => u.id === tu)!.label}`} value={fmt(fromBase(res.value.time, TIME, tu))} />
            <ResultRow label="Half-lives" value={fmt(res.value.n)} />
          </>
        )}
        {res.value && 'hl' in res.value && res.value.hl !== undefined && (
          <>
            <ResultRow primary label="Half-life" value={fmtDuration(res.value.hl)} />
            <ResultRow label={`In ${TIME.find((u) => u.id === tu)!.label}`} value={fmt(fromBase(res.value.hl, TIME, tu))} />
          </>
        )}
      </Results>
    </>
  )
}
