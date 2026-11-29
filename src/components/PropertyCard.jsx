import { Link } from '../router'
import { label, money, specs } from '../data/properties'
import { useStore } from '../store'
import { Stars } from './Stars'

export default function PropertyCard({ p }) {
  const { favs, toggleFav, compare, toggleCompare } = useStore()
  const fav = favs.includes(p.id)
  const cmp = compare.includes(p.id)
  return (
    <article className="pc">
      <div className="pi">
        <Link to={`/annonce/${p.id}`}><img src={p.imgs[0]} alt={p.title} /></Link>
        <span className="bd" style={{ background: p.statut === 'location' ? '#0F7B4F' : '#1457D6' }}>{label(p)}</span>
        <button className="hb" aria-label="Ajouter aux favoris" aria-pressed={fav} onClick={() => toggleFav(p.id)} style={{ color: fav ? '#D6293E' : 'inherit' }}>{fav ? '♥' : '♡'}</button>
      </div>
      <div className="pb">
        <div className="pr"><strong>{money(p)}</strong><Link to={`/annonce/${p.id}`} aria-label="Voir le détail" className="ar">→</Link></div>
        <span>{p.title}</span>
        <span className="sm">{p.quartier}, {p.city}</span>
        <span className="sm">{specs(p)}</span>
        <div className="pr" style={{ marginTop: 4 }}>
          {p.reviews_count ? <span className="row" style={{ gap: 6 }}><Stars value={p.avg_rating} /><span className="sm">{p.avg_rating.toFixed(1)} ({p.reviews_count})</span></span> : <span className="sm">Pas encore d’avis</span>}
          <button className={'chip' + (cmp ? ' on' : '')} style={{ minHeight: 34, padding: '0 12px', fontSize: 13 }} onClick={() => toggleCompare(p.id)} disabled={!cmp && compare.length >= 3} title={!cmp && compare.length >= 3 ? '3 biens maximum' : ''}>{cmp ? '✓ Comparé' : '+ Comparer'}</button>
        </div>
      </div>
    </article>
  )
}
