import { NumberField, NuclideSelect, Results, ResultRow, Segmented, Note, num, requireNums } from '../components/fields'
import { DOSE, DOSE_RATE, TIME, toBase, fromBase, findUnit } from '../lib/units'
import { getNuclide } from '../lib/nuclides'
import { stayTime, decayingDose } from '../lib/calc'
import { useStored, attempt } from '../lib/useStored'
import { fmt, fmtDuration } from '../lib/format'

type Mode = 'time' | 'dose'

export default function StayTime() {
  const [mode, setMode] = useStored<Mode>('st.mode', 'time')
  const [rate, setRate] = useStored('st.r', '50')
  const [rateU, setRateU] = useStored('st.ru', 'uSv/h')
  const [limit, setLimit] = useStored('st.l', '100')
  const [limitU, setLimitU] = useStored('st.lu', 'uSv')
  const [t, setT] = useStored('st.t', '30')
  const [tu, setTu] = useStored('st.tu', 'min')
  const [decay, setDecay] = useStored('st.decay', false)
  const [nuc, setNuc] = useStored('st.nuc', 'F-18')

  const nuclide = getNuclide(nuc)

  const res = attempt(() => {
    const R = toBase(num(rate), DOSE_RATE, rateU) // Sv/h
    if (mode === 'time') {
      const L = toBase(num(limit), DOSE, limitU)
      requireNums({ 'dose rate': R, 'dose limit': L })
      const hours = stayTime(L, R)
      if (decay && nuclide) {
        // Solve L = R(1-e^-λt)/λ  →  t = -ln(1 - Lλ/R)/λ
        const lambda = Math.LN2 / (nuclide.halfLifeSeconds / 3600)
        const arg = 1 - (L * lambda) / R
        const hDecay = arg <= 0 ? Infinity : -Math.log(arg) / lambda
        return { kind: 'time' as const, seconds: hDecay * 3600, simple: hours * 3600 }
      }
      return { kind: 'time' as const, seconds: hours * 3600, simple: hours * 3600 }
    }
    const hours = toBase(num(t), TIME, tu) / 3600
    requireNums({ 'dose rate': R, time: hours })
    const dose = decay && nuclide ? decayingDose(R, nuclide.halfLifeSeconds / 3600, hours) : R * hours
    return { kind: 'dose' as const, dose, simple: R * hours }
  })
  const v = res.value

  return (
    <>
      <Segmented<Mode> value={mode} onChange={setMode} options={[{ value: 'time', label: 'Stay time' }, { value: 'dose', label: 'Dose received' }]} />
      <NumberField label="Dose rate at work location" value={rate} onChange={setRate} units={DOSE_RATE} unit={rateU} onUnitChange={setRateU} />
      {mode === 'time' ? (
        <NumberField label="Dose limit / constraint" value={limit} onChange={setLimit} units={DOSE} unit={limitU} onUnitChange={setLimitU} />
      ) : (
        <NumberField label="Time in area" value={t} onChange={setT} units={TIME} unit={tu} onUnitChange={setTu} />
      )}
      <label className="check">
        <input type="checkbox" checked={decay} onChange={(e) => setDecay(e.target.checked)} /> Account for source decay during the task
      </label>
      {decay && <NuclideSelect value={nuc} onChange={setNuc} />}
      <Results error={res.error}>
        {v?.kind === 'time' && (
          <>
            <ResultRow primary label="Maximum stay time" value={Number.isFinite(v.seconds) ? fmtDuration(v.seconds) : 'Unlimited — limit is never reached'} />
            {decay && <ResultRow label="Without decay" value={fmtDuration(v.simple)} />}
          </>
        )}
        {v?.kind === 'dose' && (
          <>
            <ResultRow primary label="Dose" value={`${fmt(fromBase(v.dose, DOSE, 'uSv'))} µSv`} />
            <ResultRow label="Also" value={`${fmt(fromBase(v.dose, DOSE, 'mrem'))} mrem`} />
            {decay && <ResultRow label="Without decay" value={`${fmt(fromBase(v.simple, DOSE, 'uSv'))} µSv`} />}
          </>
        )}
      </Results>
      <Note>Dose = rate × time. Dose rate unit {findUnit(DOSE_RATE, rateU).label} is treated as dose equivalent (Sv).</Note>
    </>
  )
}
