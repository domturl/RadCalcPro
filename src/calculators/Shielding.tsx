import { NumberField, NuclideSelect, Results, ResultRow, Segmented, SelectField, Note, num, requireNums } from '../components/fields'
import { DOSE_RATE, THICKNESS, toBase, fromBase, findUnit } from '../lib/units'
import { getNuclide, SHIELD_MATERIALS, type ShieldMaterial } from '../lib/nuclides'
import { transmissionHVL, thicknessForTransmission, tvlFromHvl, muFromHvl } from '../lib/calc'
import { useStored, attempt } from '../lib/useStored'
import { fmt } from '../lib/format'

type Mode = 'reduce' | 'thickness'

export default function Shielding() {
  const [mode, setMode] = useStored<Mode>('sh.mode', 'reduce')
  const [nuc, setNuc] = useStored('sh.nuc', 'Cs-137')
  const [mat, setMat] = useStored<ShieldMaterial>('sh.mat', 'lead')
  const [hvlIn, setHvlIn] = useStored('sh.hvl', '')
  const [r0, setR0] = useStored('sh.r0', '100')
  const [r0u, setR0u] = useStored('sh.r0u', 'uSv/h')
  const [target, setTarget] = useStored('sh.rt', '2.5')
  const [x, setX] = useStored('sh.x', '2')
  const [xu, setXu] = useStored('sh.xu', 'cm')

  const nuclide = nuc === 'custom' ? undefined : getNuclide(nuc)
  const libHvl = nuclide?.hvlCm?.[mat]

  const res = attempt(() => {
    const hvl = libHvl ?? num(hvlIn)
    if (!(hvl > 0)) throw new Error('Enter a valid half-value layer')
    const R0 = toBase(num(r0), DOSE_RATE, r0u)
    if (mode === 'reduce') {
      const t = toBase(num(x), THICKNESS, xu)
      requireNums({ 'unshielded rate': R0, thickness: t })
      const tr = transmissionHVL(t, hvl)
      return { kind: 'reduce' as const, hvl, tr, rate: R0 * tr, nHvl: t / hvl }
    }
    const Rt = toBase(num(target), DOSE_RATE, r0u)
    requireNums({ 'unshielded rate': R0, 'target rate': Rt })
    if (Rt >= R0) return { kind: 'thickness' as const, hvl, t: 0, tr: 1 }
    const tr = Rt / R0
    return { kind: 'thickness' as const, hvl, t: thicknessForTransmission(tr, hvl), tr }
  })
  const v = res.value

  return (
    <>
      <Segmented<Mode> value={mode} onChange={setMode} options={[{ value: 'reduce', label: 'Shielded rate' }, { value: 'thickness', label: 'Thickness needed' }]} />
      <NuclideSelect value={nuc} onChange={setNuc} gammaOnly allowCustom />
      <SelectField label="Shield material" value={mat} onChange={(m) => setMat(m as ShieldMaterial)} options={SHIELD_MATERIALS.map((m) => ({ value: m.id, label: m.label }))} />
      {libHvl !== undefined ? (
        <Note>Library HVL ≈ {libHvl} cm · TVL ≈ {fmt(tvlFromHvl(libHvl), 3)} cm</Note>
      ) : (
        <NumberField label="Half-value layer" value={hvlIn} onChange={setHvlIn} suffix="cm" hint="No library value for this combination — enter an HVL from your reference data." />
      )}
      <NumberField label="Unshielded dose rate" value={r0} onChange={setR0} units={DOSE_RATE} unit={r0u} onUnitChange={setR0u} />
      {mode === 'reduce' ? (
        <NumberField label="Shield thickness" value={x} onChange={setX} units={THICKNESS} unit={xu} onUnitChange={setXu} />
      ) : (
        <NumberField label="Target dose rate" value={target} onChange={setTarget} suffix={findUnit(DOSE_RATE, r0u).label} />
      )}
      <Results error={res.error}>
        {v?.kind === 'reduce' && (
          <>
            <ResultRow primary label="Shielded dose rate" value={`${fmt(fromBase(v.rate, DOSE_RATE, r0u))} ${findUnit(DOSE_RATE, r0u).label}`} />
            <ResultRow label="Transmission" value={`${fmt(v.tr)} (${fmt(v.tr * 100, 3)} %)`} />
            <ResultRow label="Number of HVLs" value={fmt(v.nHvl, 3)} />
          </>
        )}
        {v?.kind === 'thickness' && (
          <>
            <ResultRow primary label="Thickness required" value={`${fmt(fromBase(v.t, THICKNESS, xu))} ${findUnit(THICKNESS, xu).label}`} />
            <ResultRow label="Reduction factor" value={`${fmt(1 / v.tr)} ×`} />
            <ResultRow label="HVLs / TVLs" value={`${fmt(v.t / v.hvl, 3)} / ${fmt(v.t / tvlFromHvl(v.hvl), 3)}`} />
          </>
        )}
        {v && <ResultRow label="Effective μ" value={`${fmt(muFromHvl(v.hvl), 3)} cm⁻¹`} />}
      </Results>
      <Note>
        I = I₀ × 0.5^(x/HVL). Library HVLs are approximate broad-beam values; real attenuation depends on energy spectrum,
        geometry and scatter (build-up). Always confirm shielding with a survey meter.
      </Note>
    </>
  )
}
