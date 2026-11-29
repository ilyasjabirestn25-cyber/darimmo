import { useSearchParams } from '../router'
import Shell from '../components/Shell'
import SearchBar from '../components/SearchBar'
import PropertyCard from '../components/PropertyCard'
import { TYPES } from '../data/properties'
import { useStore } from '../store'

export default function Listings() {
  const { all, loading, error } = useStore()
  const [sp, setSp] = useSearchParams()
  const g = k => sp.get(k) || ''
  let list = all.filter(p => (!g('statut') || p.statut === g('statut')) && (!g('ville') || p.city === g('ville')) && (!g('type') || p.type === g('type')) && (!g('max') || p.price <= +g('max')) && (!g('pieces') || p.rooms >= +g('pieces')))
  if (g('tri')) list = [...list].sort((a, b) => (g('tri') === 'asc' ? a.price - b.price : b.price - a.price))
  const upd = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n) }
  return (
    <Shell title={g('ville') ? `Annonces à ${g('ville')}` : 'Toutes les annonces'} top={<SearchBar key={sp.toString()} />}>
      <div className="wrap">
        <div className="row">
          {['', ...TYPES].map(t => <button key={t} className={'chip' + (g('type') === t ? ' on' : '')} onClick={() => upd('type', t)}>{t || 'Tous'}</button>)}
          <span className="sm" style={{ marginLeft: 'auto' }}>{list.length} bien{list.length > 1 ? 's' : ''} trouvé{list.length > 1 ? 's' : ''}</span>
          <select className="chip" value={g('tri')} onChange={e => upd('tri', e.target.value)} aria-label="Trier">
            <option value="">Trier : récents</option><option value="asc">Prix croissant</option><option value="desc">Prix décroissant</option>
          </select>
        </div>
        {error ? <p className="card err">{error}</p> : loading ? <p className="card">Chargement…</p> : list.length ? <div className="grid">{list.map(p => <PropertyCard key={p.id} p={p} />)}</div>
          : <p className="card">Aucun bien ne correspond à votre recherche. Essayez d’élargir vos critères.</p>}
      </div>
    </Shell>
  )
}
