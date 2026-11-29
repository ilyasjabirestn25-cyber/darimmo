import { useEffect } from 'react'
import { Routes, Route, useLocation } from './router'
import Home from './pages/Home'
import Listings from './pages/Listings'
import Detail from './pages/Detail'
import Contact from './pages/Contact'
import Connexion from './pages/Connexion'
import Info from './pages/Info'
import Favoris from './pages/Favoris'
import Comparer from './pages/Comparer'
import Publier from './pages/Publier'
import MonEspace from './pages/MonEspace'
import CompareBar from './components/CompareBar'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/annonces" element={<Listings />} />
        <Route path="/annonce/:id" element={<Detail />} />
        <Route path="/favoris" element={<Favoris />} />
        <Route path="/comparer" element={<Comparer />} />
        <Route path="/publier" element={<Publier />} />
        <Route path="/modifier/:id" element={<Publier />} />
        <Route path="/espace" element={<MonEspace />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/connexion" element={<Connexion />} />
        <Route path="*" element={<Info title="Page introuvable" />} />
      </Routes>
      <CompareBar />
    </>
  )
}
