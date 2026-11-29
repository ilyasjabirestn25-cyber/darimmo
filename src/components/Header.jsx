import { Link, NavLink } from '../router'
import { useStore } from '../store'

const NAV = [['/', 'Accueil'], ['/annonces', 'Annonces'], ['/contact', 'Contact']]

export default function Header() {
  const { user, logout, favs, compare } = useStore()
  return (
    <header className="hd">
      <Link to="/" className="logo">Dari</Link>
      <nav className="nav">
        {NAV.map(([to, l]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>{l}</NavLink>)}
      </nav>
      <div className="hx">
        {user
          ? <><Link to="/espace" style={{ padding: 10 }}>Bonjour, {user.name}</Link><button className="lnk" onClick={logout}>Déconnexion</button></>
          : <Link to="/connexion" style={{ padding: 10 }}>Se connecter</Link>}
        <Link to="/comparer" style={{ padding: 10 }}>⇄ Comparer{compare.length ? ` (${compare.length})` : ''}</Link>
        <Link to="/publier" className="btn" style={{ display: 'flex', alignItems: 'center', minHeight: 40, padding: '0 16px' }}>Publier</Link>
        <Link to="/favoris" style={{ padding: 10 }}>♡ Favoris{favs.length ? ` (${favs.length})` : ''}</Link>
      </div>
    </header>
  )
}
