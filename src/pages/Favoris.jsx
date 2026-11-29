import Shell from '../components/Shell'
import PropertyCard from '../components/PropertyCard'
import { useStore } from '../store'

export default function Favoris() {
  const { all, favs } = useStore()
  const list = all.filter(p => favs.includes(p.id))
  return (
    <Shell title="Mes favoris">
      <div className="wrap">
        {list.length
          ? <div className="grid">{list.map(p => <PropertyCard key={p.id} p={p} />)}</div>
          : <p className="card">Aucun favori pour l’instant. Cliquez sur ♡ sur une annonce pour la garder ici.</p>}
      </div>
    </Shell>
  )
}
