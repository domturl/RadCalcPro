import { useId, type ReactNode } from 'react'
import type { UnitGroup } from '../lib/units'
import { NUCLIDES } from '../lib/nuclides'

export function NumberField(props: {
  label: string
  value: string
  onChange: (v: string) => void
  units?: UnitGroup
  unit?: string
  onUnitChange?: (u: string) => void
  hint?: string
  suffix?: string
}) {
  const id = useId()
  const n = Number(props.value)
  const invalid = props.value.trim() !== '' && !Number.isFinite(n)
  return (
    <div className="field">
      <label htmlFor={id}>{props.label}</label>
      <div className="field-row">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={props.value}
          aria-invalid={invalid}
          onChange={(e) => props.onChange(e.target.value)}
        />
        {props.units && props.unit && props.onUnitChange && (
          <select aria-label={`${props.label} unit`} value={props.unit} onChange={(e) => props.onUnitChange!(e.target.value)}>
            {props.units.map((u) => (
              <option key={u.id} value={u.id}>{u.label}</option>
            ))}
          </select>
        )}
        {props.suffix && <span className="suffix">{props.suffix}</span>}
      </div>
      {props.hint && <small className="hint">{props.hint}</small>}
    </div>
  )
}

export function SelectField(props: {
  label: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
}) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{props.label}</label>
      <select id={id} value={props.value} onChange={(e) => props.onChange(e.target.value)}>
        {props.options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  )
}

export function NuclideSelect(props: { value: string; onChange: (v: string) => void; gammaOnly?: boolean; allowCustom?: boolean }) {
  const list = props.gammaOnly ? NUCLIDES.filter((n) => n.gammaConstant !== null) : NUCLIDES
  const options = list.map((n) => ({ value: n.id, label: `${n.id} — ${n.name}` }))
  if (props.allowCustom) options.push({ value: 'custom', label: 'Custom…' })
  return <SelectField label="Nuclide" value={props.value} onChange={props.onChange} options={options} />
}

export function Segmented<T extends string>(props: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div className="segmented" role="tablist">
      {props.options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={props.value === o.value}
          className={props.value === o.value ? 'active' : ''}
          onClick={() => props.onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Results(props: { children: ReactNode; error?: string | null }) {
  return (
    <section className="results" aria-live="polite">
      {props.error ? <p className="error">{props.error}</p> : props.children}
    </section>
  )
}

export function ResultRow(props: { label: string; value: ReactNode; primary?: boolean }) {
  return (
    <div className={props.primary ? 'result-row primary' : 'result-row'}>
      <span className="result-label">{props.label}</span>
      <span className="result-value">{props.value}</span>
    </div>
  )
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="note">{children}</p>
}

/** Parse a field; returns NaN for blank/invalid input. */
export function num(v: string): number {
  if (v.trim() === '') return NaN
  return Number(v)
}

/** Throws a user-facing error if any value is not a finite number. */
export function requireNums(values: Record<string, number>): void {
  for (const [k, v] of Object.entries(values)) {
    if (!Number.isFinite(v)) throw new Error(`Enter a valid ${k}`)
  }
}
