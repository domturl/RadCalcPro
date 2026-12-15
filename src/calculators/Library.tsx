import { useState } from 'react'
import { NUCLIDES, formatHalfLife, SHIELD_MATERIALS } from '../lib/nuclides'
import { specificActivity } from '../lib/calc'
import { fmt } from '../lib/format'
import { Note } from '../components/fields'

export default function Library() {
  const [q, setQ] = useState('')
  const list = NUCLIDES.filter((n) => `${n.id} ${n.name}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <>
      <div className="field">
        <input type="search" placeholder="Search nuclides…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search nuclides" />
      </div>
      <div className="library">
        {list.map((n) => (
          <details key={n.id} className="nuclide">
            <summary>
              <strong>{n.id}</strong> <span>{formatHalfLife(n.halfLifeSeconds)}</span>
            </summary>
            <dl>
              <dt>Name</dt><dd>{n.name}</dd>
              <dt>Emissions</dt><dd>{n.emissions}</dd>
              <dt>Half-life</dt><dd>{formatHalfLife(n.halfLifeSeconds)}</dd>
              <dt>Γ</dt><dd>{n.gammaConstant === null ? '—' : `${n.gammaConstant} R·m²/(Ci·h)`}</dd>
              <dt>Specific activity</dt><dd>{fmt(specificActivity(n.halfLifeSeconds, n.atomicMass))} Bq/g</dd>
              {n.hvlCm && (
                <>
                  <dt>HVL (approx.)</dt>
                  <dd>{SHIELD_MATERIALS.filter((m) => n.hvlCm![m.id] !== undefined).map((m) => `${m.label} ${n.hvlCm![m.id]} cm`).join(' · ')}</dd>
                </>
              )}
              {n.notes && (<><dt>Notes</dt><dd>{n.notes}</dd></>)}
            </dl>
          </details>
        ))}
      </div>
      <Note>Reference values for field estimates. Verify against your organisation’s approved data for compliance work.</Note>
    </>
  )
}
