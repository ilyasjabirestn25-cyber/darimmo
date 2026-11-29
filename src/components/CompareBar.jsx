import { Link } from '../router'
import { useStore } from '../store'

export default function CompareBar() {
  const { all, compare, toggleCompare, clearCompare } = useStore()
  const items = compare.map(id => all.find(p => p.id === id)).filter(Boolean)
  if (!items.length) return null
  return (
    <div className="cbar">
      <div className="row" style={{ gap: 10 }}>
        {items.map(p => (
          <span key={p.id} className="cthumb"><img src={p.imgs[0]} alt="" /><span>{p.title}</span><button aria-label="Retirer" onClick={() => toggleCompare(p.id)}>×</button></span>
        ))}
      </div>
      <div className="row">
        <button className="lnk" onClick={clearCompare}>Vider</button>
        {items.length >= 2 ? <Link to="/comparer" className="btn" style={{ display: 'flex', alignItems: 'center' }}>Comparer ({items.length})</Link> : <span className="sm">Ajoutez 1 bien de plus</span>}
      </div>
    </div>
  )
}
