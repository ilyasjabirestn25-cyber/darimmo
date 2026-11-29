import { useState } from 'react'

// Paiement échelonné / crédit : mensualité = prix restant / nombre de mois (taux 0 %),
// ou formule d'annuité si un taux annuel est saisi.
export const monthly = (principal, months, ratePct) => {
  if (principal <= 0 || months <= 0) return 0
  const r = ratePct / 1200
  return r === 0 ? principal / months : (principal * r) / (1 - Math.pow(1 + r, -months))
}
const fmt = n => Math.round(n).toLocaleString('fr-FR') + ' MAD'

export default function LoanCalc({ price }) {
  const [down, setDown] = useState(0)
  const [months, setMonths] = useState(12)
  const [rate, setRate] = useState(0)
  const principal = Math.max(0, price - (+down || 0))
  const n = Math.max(1, Math.floor(+months || 0))
  const m = monthly(principal, n, +rate || 0)
  const total = m * n + (+down || 0)
  return (
    <section className="card">
      <h2 className="h2">Calculer mes mensualités</h2>
      <div className="row">{[12, 24, 60, 120, 240].map(v => <button type="button" key={v} className={'chip' + (n === v ? ' on' : '')} onClick={() => setMonths(v)}>{v >= 24 && v % 12 === 0 ? `${v / 12} ans` : `${v} mois`}</button>)}</div>
      <div className="row" style={{ alignItems: 'stretch' }}>
        <label className="f" style={{ flex: 1, minWidth: 140 }}>Apport (MAD)<input className="inp" type="number" min="0" max={price} value={down} onChange={e => setDown(e.target.value)} /></label>
        <label className="f" style={{ flex: 1, minWidth: 140 }}>Durée (mois)<input className="inp" type="number" min="1" max="480" value={months} onChange={e => setMonths(e.target.value)} /></label>
        <label className="f" style={{ flex: 1, minWidth: 140 }}>Taux annuel (%)<input className="inp" type="number" min="0" max="30" step="0.1" value={rate} onChange={e => setRate(e.target.value)} /></label>
      </div>
      <div className="loan">
        <span className="sm">Vous payez chaque mois</span>
        <strong>{fmt(m)}</strong>
        <span className="sm">pendant {n} mois · montant financé {fmt(principal)}{+rate > 0 && ` · coût du crédit ${fmt(m * n - principal)}`} · total {fmt(total)}</span>
      </div>
      <span className="sm">Simulation indicative. Taux 0 % = simple division du prix par le nombre de mois.</span>
    </section>
  )
}
