import { NumberField, Results, ResultRow, Note, num, requireNums } from '../components/fields'
import { AREA, COUNT_RATE, SURFACE_ACTIVITY, toBase, fromBase, findUnit } from '../lib/units'
import { surfaceActivity } from '../lib/calc'
import { useStored, attempt } from '../lib/useStored'
import { fmt } from '../lib/format'

export default function Contamination() {
  const [gross, setGross] = useStored('ct.g', '600')
  const [grossU, setGrossU] = useStored('ct.gu', 'cpm')
  const [bkg, setBkg] = useStored('ct.b', '60')
  const [eff, setEff] = useStored('ct.e', '20')
  const [area, setArea] = useStored('ct.a', '100')
  const [areaU, setAreaU] = useStored('ct.au', 'cm2')
  const [limit, setLimit] = useStored('ct.l', '')
  const [limitU, setLimitU] = useStored('ct.lu', 'Bq/cm2')

  const res = attempt(() => {
    const g = toBase(num(gross), COUNT_RATE, grossU)
    const b = toBase(num(bkg), COUNT_RATE, grossU)
    const e = num(eff) / 100
    const a = toBase(num(area), AREA, areaU)
    requireNums({ 'gross count rate': g, background: b, efficiency: e, 'probe area': a })
    const s = surfaceActivity(g, b, e, a)
    const lim = limit.trim() === '' ? null : toBase(num(limit), SURFACE_ACTIVITY, limitU)
    return { s, net: g - b, lim }
  })
  const v = res.value

  return (
    <>
      <NumberField label="Gross count rate" value={gross} onChange={setGross} units={COUNT_RATE} unit={grossU} onUnitChange={setGrossU} />
      <NumberField label="Background count rate" value={bkg} onChange={setBkg} suffix={findUnit(COUNT_RATE, grossU).label} />
      <NumberField label="Instrument efficiency" value={eff} onChange={setEff} suffix="%" hint="Counts per disintegration (4π / total efficiency) for this nuclide and geometry" />
      <NumberField label="Probe area" value={area} onChange={setArea} units={AREA} unit={areaU} onUnitChange={setAreaU} />
      <NumberField label="Limit (optional)" value={limit} onChange={setLimit} units={SURFACE_ACTIVITY} unit={limitU} onUnitChange={setLimitU} />
      <Results error={res.error}>
        {v && (
          <>
            <ResultRow primary label="Surface activity" value={`${fmt(v.s)} Bq/cm²`} />
            <ResultRow label="" value={`${fmt(fromBase(v.s, SURFACE_ACTIVITY, 'dpm/100cm2'))} dpm/100 cm²`} />
            <ResultRow label="" value={`${fmt(fromBase(v.s, SURFACE_ACTIVITY, 'kBq/m2'))} kBq/m²`} />
            <ResultRow label="Net count rate" value={`${fmt(fromBase(v.net, COUNT_RATE, grossU))} ${findUnit(COUNT_RATE, grossU).label}`} />
            {v.lim !== null && Number.isFinite(v.lim) && (
              <ResultRow
                label="Against limit"
                value={<span className={v.s > v.lim ? 'bad' : 'good'}>{v.s > v.lim ? 'ABOVE' : 'Below'} — {fmt((v.s / v.lim) * 100, 3)} % of limit</span>}
              />
            )}
            {v.net <= 0 && <ResultRow label="Note" value="Net count ≤ 0: not distinguishable from background" />}
          </>
        )}
      </Results>
      <Note>A<sub>s</sub> = (gross − background) / (efficiency × probe area). Use the efficiency appropriate to the nuclide, surface type and probe-to-surface distance.</Note>
    </>
  )
}
