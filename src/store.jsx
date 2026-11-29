import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api, getToken, setToken } from './api'

const Ctx = createContext()
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }

export function Store({ children }) {
  const [all, setAll] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(!getToken())      // true quand la session est vérifiée
  const [favs, setFavs] = useState(() => load('dari.favs', []))
  const [compare, setCompare] = useState(() => load('dari.compare', []))

  const refresh = useCallback(() =>
    api('/properties').then(d => { setAll(d); setError('') }).catch(e => setError(e.message)).finally(() => setLoading(false)), [])

  useEffect(() => { refresh() }, [refresh])
  useEffect(() => localStorage.setItem('dari.compare', JSON.stringify(compare)), [compare])
  useEffect(() => { if (!user) localStorage.setItem('dari.favs', JSON.stringify(favs)) }, [favs, user])

  // restaurer la session
  useEffect(() => {
    if (!getToken()) return
    api('/auth/me').then(d => { setUser(d.user); return api('/favorites').then(setFavs) })
      .catch(e => { if (e.status === 401) setToken(null) })
      .finally(() => setReady(true))
  }, [])

  const login = async d => {
    setToken(d.token); setUser(d.user)
    const local = load('dari.favs', [])                // fusionner les favoris faits avant connexion
    await Promise.all(local.map(id => api('/favorites/' + id, { method: 'PUT' }).catch(() => {})))
    localStorage.removeItem('dari.favs')
    setFavs(await api('/favorites').catch(() => []))
  }
  const logout = async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => {})
    setToken(null); setUser(null); setFavs([])
  }

  const toggleFav = id => {
    const on = favs.includes(id)
    setFavs(f => (on ? f.filter(x => x !== id) : [...f, id]))
    if (user) api('/favorites/' + id, { method: on ? 'DELETE' : 'PUT' }).catch(() => setFavs(favs))
  }
  const toggleCompare = id => setCompare(c => (c.includes(id) ? c.filter(x => x !== id) : c.length >= 3 ? c : [...c, id]))
  const clearCompare = () => setCompare([])

  return <Ctx.Provider value={{ all, loading, error, refresh, user, ready, login, logout, favs, toggleFav, compare, toggleCompare, clearCompare }}>{children}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)
