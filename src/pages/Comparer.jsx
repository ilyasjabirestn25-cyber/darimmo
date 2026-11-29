import { useEffect, useState } from 'react'
import { Link } from '../router'
import Shell from '../components/Shell'
import { Stars } from '../components/Stars'
import { label, money } from '../data/properties'
import { useStore } from '../store'
import { api } from '../api'

// Compare 2 ou 3 biens. La cellule "meilleure" est surlignée quand la comparaison a du sens.
export default function Comparer() {
  const { compare, toggleCompare, clearCompare } = useStore()
  const [items, setItems] = useState([])
  const [err, setErr] = useState('')
  useEffect(() => {
    setErr('')
    if (compare.length < 2) return setItems([])
    api('/compare?ids=' + compare.join(',')).then(setItems).catch(e => setErr(e.message))
  }, [compare.join(',')])

  const sameStatut = items.length > 0 && items.every(p => p.statut === items[0].statut)
  const ppm = p => (p.surface ? p.price / p.surface : null)
  // indices des meilleures valeurs ; rien n'est surligné si toutes les valeurs sont égales
  const best = (vals, dir) => {
    const v = vals.filter(x => x != null)
    if (v.length < 2 || new Set(v).size === 1) return []
    const t = dir === 'min' ? Math.min(...v) : Math.max(...v)
    return vals.map((x, i) => (x === t ? i : -1)).filter(i => i >= 0)
  }
  const rows = [
    ['Statut', p => label(p)],
    ['Prix', p => money(p), sameStatut && (it => best(it.map(p => p.price), 'min'))],
    ['Prix au m²', p => (ppm(p) ? Math.round(ppm(p)).toLocaleString('fr-FR') + ' MAD/m²' : '—'), sameStatut && (it => best(it.map(ppm), 'min'))],
    ['Ville', p => `${p.quartier ? p.quartier + ', ' : ''}${p.city}`],
    ['Type', p => p.type],
    ['Surface', p => p.surface + ' m²', it => best(it.map(p => p.surface), 'max')],
    ['Chambres / bureaux', p => p.rooms, it => best(it.map(p => p.rooms), 'max')],
    ['Salles de bain', p => (p.type === 'Bureau' ? '—' : p.baths), it => best(it.map(p => (p.type === 'Bureau' ? null : p.baths)), 'max')],
    ['Note des visiteurs', p => (p.reviews_count ? <span className="row" style={{ gap: 6 }}><Stars value={p.avg_rating} /> {p.avg_rating.toFixed(1)} ({p.reviews_count})</span> : 'Pas d’avis'), it => best(it.map(p => (p.reviews_count ? p.avg_rating : null)), 'max')],
  ]
  return (
    <Shell title="Comparer des biens">
      <div className="wrap">
        {compare.length < 2 ? (
          <p className="card">Choisissez 2 ou 3 biens avec le bouton « + Comparer » sur les annonces. <Link to="/annonces" style={{ color: 'var(--b)', fontWeight: 600 }}>Voir les annonces</Link></p>
        ) : err ? <p className="card err">{err}</p> : (
          <div style={{ overflowX: 'auto' }}>
            <table className="tbl">
              <thead><tr><th />{items.map(p => (
                <td key={p.id}>
                  <Link to={`/annonce/${p.id}`}><img src={p.imgs[0]} alt="" style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 12 }} /></Link>
                  <div style={{ fontWeight: 700, margin: '8px 0 4px' }}>{p.title}</div>
                  <button className="lnk" style={{ padding: 0, fontSize: 13, color: '#B3261E' }} onClick={() => toggleCompare(p.id)}>Retirer</button>
                </td>))}</tr></thead>
              <tbody>
                {rows.map(([l, f, hl]) => { const b = hl ? hl(items) : []; return (
                  <tr key={l}><th>{l}</th>{items.map((p, k) => <td key={p.id} className={b.includes(k) ? 'best' : ''}>{f(p)}</td>)}</tr>) })}
              </tbody>
            </table>
          </div>
        )}
        {compare.length > 0 && <button className="chip" style={{ alignSelf: 'flex-start' }} onClick={clearCompare}>Tout retirer</button>}
        {!sameStatut && items.length > 1 && <span className="sm">Les prix ne sont pas surlignés : vous comparez une vente et une location.</span>}
      </div>
    </Shell>
  )
}
