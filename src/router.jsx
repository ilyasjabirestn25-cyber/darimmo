import { Children, createContext, useContext, useEffect, useState } from 'react'

// Mini routeur sans dépendance. mode="history" (site normal) ou "memory" (page hébergée sans URLs).
const Ctx = createContext(null)
const PCtx = createContext({})
const parse = to => { const [pathname, s = ''] = to.split('?'); return { pathname: pathname || '/', search: s ? '?' + s : '' } }

export function Router({ children, mode = 'history' }) {
  const read = () => (mode === 'history' ? { pathname: location.pathname, search: location.search } : { pathname: '/', search: '' })
  const [loc, setLoc] = useState(read)
  useEffect(() => {
    if (mode !== 'history') return
    const h = () => setLoc(read())
    window.addEventListener('popstate', h)
    return () => window.removeEventListener('popstate', h)
  }, [])
  const go = (to, replace) => {
    if (mode === 'history') window.history[replace ? 'replaceState' : 'pushState'](null, '', to)
    setLoc(parse(to))
  }
  return <Ctx.Provider value={{ loc, go }}>{children}</Ctx.Provider>
}

export const useLocation = () => useContext(Ctx).loc
export const useNavigate = () => useContext(Ctx).go
export const useParams = () => useContext(PCtx)
export function useSearchParams() {
  const { loc, go } = useContext(Ctx)
  return [new URLSearchParams(loc.search), n => go(loc.pathname + (n.toString() ? '?' + n : ''))]
}

const match = (pat, path) => {
  if (pat === '*') return {}
  const a = pat.split('/').filter(Boolean), b = path.split('/').filter(Boolean)
  if (a.length !== b.length) return null
  const params = {}
  for (let i = 0; i < a.length; i++) {
    if (a[i][0] === ':') params[a[i].slice(1)] = decodeURIComponent(b[i])
    else if (a[i] !== b[i]) return null
  }
  return params
}
export const Route = () => null
export function Routes({ children }) {
  const { loc } = useContext(Ctx)
  for (const r of Children.toArray(children)) {
    const params = match(r.props.path, loc.pathname)
    if (params) return <PCtx.Provider value={params}>{r.props.element}</PCtx.Provider>
  }
  return null
}

export function Link({ to, children, ...rest }) {
  const { go } = useContext(Ctx)
  const click = e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    go(to)
  }
  return <a href={to} {...rest} onClick={click}>{children}</a>
}
export function NavLink({ to, end, className, ...rest }) {
  const { loc } = useContext(Ctx)
  const isActive = end ? loc.pathname === to : loc.pathname.startsWith(to)
  return <Link to={to} className={typeof className === 'function' ? className({ isActive }) : className} {...rest} />
}
