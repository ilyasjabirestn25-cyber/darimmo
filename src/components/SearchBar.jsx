import { useState } from 'react'
import { useNavigate, useSearchParams } from '../router'
import { CITIES, TYPES } from '../data/properties'

const PRICES = {
  vente: [[1000000, '1 M MAD'], [2000000, '2 M MAD'], [3000000, '3 M MAD'], [5000000, '5 M MAD']],
  location: [[5000, '5 000 MAD'], [10000, '10 000 MAD'], [15000, '15 000 MAD'], [25000, '25 000 MAD']],
}
const Fld = ({ l, all, v, on, opts }) => (
  <label className="fld"><span>{l}</span>
    <select value={v} onChange={on}>
      <option value="">{all}</option>
      {opts.map(o => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>))}
    </select>
  </label>
)

export default function SearchBar() {
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const [f, setF] = useState({ statut: sp.get('statut') || 'vente', ville: sp.get('ville') || '', type: sp.get('type') || '', max: sp.get('max') || '', pieces: sp.get('pieces') || '' })
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const go = e => {
    e.preventDefault()
    const q = new URLSearchParams()
    Object.entries(f).forEach(([k, v]) => v && q.set(k, v))
    nav('/annonces?' + q)
  }
  return (
    <div>
      <div className="tabs">
        {[['vente', 'Acheter'], ['location', 'Louer']].map(([v, l]) => (
          <button key={v} type="button" className={'chip' + (f.statut === v ? ' on' : '')} onClick={() => setF({ ...f, statut: v, max: '' })}>{l}</button>
        ))}
      </div>
      <form className="sb" onSubmit={go}>
        <Fld l="Localisation" all="Toutes les villes" v={f.ville} on={set('ville')} opts={CITIES} />
        <Fld l="Type de bien" all="Tous les types" v={f.type} on={set('type')} opts={TYPES} />
        <Fld l="Prix maximum" all="Aucun maximum" v={f.max} on={set('max')} opts={PRICES[f.statut]} />
        <Fld l="Pièces" all="Indifférent" v={f.pieces} on={set('pieces')} opts={[['1', '1+'], ['2', '2+'], ['3', '3+'], ['4', '4+']]} />
        <button className="btn" style={{ minHeight: 52, padding: '0 36px' }}>Rechercher</button>
      </form>
    </div>
  )
}
