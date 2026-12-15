import { NumberField, Results, ResultRow, Note, num, requireNums } from '../components/fields'
import { COUNT_RATE, TIME, toBase, fromBase, findUnit } from '../lib/units'
import { currieLimits } from '../lib/calc'
import { useStored, attempt } from '../lib/useStored'
import { fmt } from '../lib/format'

export default function Mda() {
  const [bkg, setBkg] = useStored('mda.b', '50')
  const [bkgU, setBkgU] = useStored('mda.bu', 'cpm')
  const [ts, setTs] = useStored('mda.ts', '1')
  const [tsU, setTsU] = useStored('mda.tsu', 'min')
  const [tb, setTb] = useStored('mda.tb', '1')
  const [tbU, setTbU] = useStored('mda.tbu', 'min')
  const [eff, setEff] = useStored('mda.e', '')
  const [area, setArea] = useStored('mda.a', '')

  const res = attempt(() => {
    const b = toBase(num(bkg), COUNT_RATE, bkgU)
    const sT = toBase(num(ts), TIME, tsU)
    const bT = toBase(num(tb), TIME, tbU)
    requireNums({ background: b, 'sample count time': sT, 'background count time': bT })
    const e = eff.trim() === '' ? undefined : num(eff) / 100
    const r = currieLimits(b, sT, bT, e)
    const a = area.trim() === '' ? null : num(area)
    return { ...r, a, sT }
  })
  const v = res.value
  const u = findUnit(COUNT_RATE, bkgU).label

  return (
    <>
      <NumberField label="Background count rate" value={bkg} onChange={setBkg} units={COUNT_RATE} unit={bkgU} onUnitChange={setBkgU} />
      <NumberField label="Sample count time" value={ts} onChange={setTs} units={TIME} unit={tsU} onUnitChange={setTsU} />
      <NumberField label="Background count time" value={tb} onChange={setTb} units={TIME} unit={tbU} onUnitChange={setTbU} />
      <NumberField label="Efficiency (optional)" value={eff} onChange={setEff} suffix="%" hint="Counts per disintegration — needed for MDA in Bq" />
      <NumberField label="Probe area (optional)" value={area} onChange={setArea} suffix="cm²" hint="Gives the minimum detectable surface activity" />
      <Results error={res.error}>
        {v && (
          <>
            <ResultRow label="Decision threshold L_C" value={`${fmt(v.criticalCounts)} net counts (${fmt(fromBase(v.criticalCounts / v.sT, COUNT_RATE, bkgU))} ${u})`} />
            <ResultRow label="Detection limit L_D" value={`${fmt(v.detectionCounts)} net counts`} />
            <ResultRow primary={v.mda === null} label="Min. detectable count rate" value={`${fmt(fromBase(v.mdcr, COUNT_RATE, bkgU))} ${u} net`} />
            {v.mda !== null && <ResultRow primary label="MDA" value={`${fmt(v.mda)} Bq (${fmt(v.mda * 60)} dpm)`} />}
            {v.mda !== null && v.a && v.a > 0 && <ResultRow label="Min. detectable surface activity" value={`${fmt(v.mda / v.a)} Bq/cm²`} />}
          </>
        )}
      </Results>
      <Note>Currie (1968), 5 % false-positive and false-negative risk: L_D = 2.71 + 3.29√(B(1 + t_s/t_b)), which equals 2.71 + 4.65√B for equal count times.</Note>
    </>
  )
}
