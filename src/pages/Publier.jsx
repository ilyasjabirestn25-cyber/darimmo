import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from '../router'
import Shell from '../components/Shell'
import { CITIES, TYPES } from '../data/properties'
import { useStore } from '../store'
import { api } from '../api'

const EMPTY = { title: '', city: 'Casablanca', quartier: '', type: 'Appartement', statut: 'vente', price: '', rooms: 2, baths: 1, surface: '', desc: '', imgs: [] }

const Fl = ({ l, children }) => <label className="f" style={{ flex: 1, minWidth: 160 }}>{l}{children}</label>

// Publication (/publier) et modification (/modifier/:id) d'une annonce
export default function Publier() {
  const { id } = useParams()
  const { user, ready, all, refresh } = useStore()
  const nav = useNavigate()
  const [f, setF] = useState(EMPTY)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = k => e => setF({ ...f, [k]: e.target.value })

  useEffect(() => { // pré-remplir en modification
    if (!id) return setF(EMPTY)
    const p = all.find(x => String(x.id) === id)
    if (p) setF({ ...p, quartier: p.quartier || '' })
  }, [id, all.length])

  if (!ready) return <Shell title="Chargement…"><div className="wrap" /></Shell>
  if (!user) return <Shell title="Publier une annonce"><div className="wrap"><p className="card">Vous devez être connecté pour publier. <Link to="/connexion" style={{ color: 'var(--b)', fontWeight: 600 }}>Se connecter</Link></p></div></Shell>

  const upload = async e => {
    setErr('')
    for (const file of e.target.files) {
      const form = new FormData(); form.append('file', file)
      try { const r = await api('/uploads', { method: 'POST', form }); setF(x => ({ ...x, imgs: [...x.imgs, r.url] })) }
      catch (x) { setErr(x.message) }
    }
    e.target.value = ''
  }
  const submit = async e => {
    e.preventDefault(); setErr(''); setBusy(true)
    try {
      const r = await api(id ? '/properties/' + id : '/properties', { method: id ? 'PUT' : 'POST', body: f })
      await refresh(); nav('/annonce/' + r.id)
    } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  return (
    <Shell title={id ? 'Modifier mon annonce' : 'Publier une annonce'}>
      <div className="wrap">
        <form className="card" onSubmit={submit} style={{ maxWidth: 760 }}>
          <Fl l="Titre"><input className="inp" value={f.title} onChange={set('title')} required maxLength={200} /></Fl>
          <div className="row" style={{ alignItems: 'stretch' }}>
            <Fl l="Statut"><select className="inp" value={f.statut} onChange={set('statut')}><option value="vente">À vendre</option><option value="location">À louer</option></select></Fl>
            <Fl l="Type"><select className="inp" value={f.type} onChange={set('type')}>{TYPES.map(t => <option key={t}>{t}</option>)}</select></Fl>
            <Fl l={f.statut === 'location' ? 'Loyer par mois (MAD)' : 'Prix (MAD)'}><input className="inp" type="number" min="1" value={f.price} onChange={set('price')} required /></Fl>
          </div>
          <div className="row" style={{ alignItems: 'stretch' }}>
            <Fl l="Ville"><select className="inp" value={f.city} onChange={set('city')}>{CITIES.map(c => <option key={c}>{c}</option>)}</select></Fl>
            <Fl l="Quartier"><input className="inp" value={f.quartier} onChange={set('quartier')} /></Fl>
          </div>
          <div className="row" style={{ alignItems: 'stretch' }}>
            <Fl l="Chambres"><input className="inp" type="number" min="0" value={f.rooms} onChange={set('rooms')} /></Fl>
            <Fl l="Salles de bain"><input className="inp" type="number" min="0" value={f.baths} onChange={set('baths')} /></Fl>
            <Fl l="Surface (m²)"><input className="inp" type="number" min="0" value={f.surface} onChange={set('surface')} required /></Fl>
          </div>
          <Fl l="Description"><textarea className="inp" value={f.desc} onChange={set('desc')} required style={{ minHeight: 140 }} /></Fl>
          <div>
            <div className="f">Photos (JPG, PNG, WEBP · 5 Mo max · 8 photos)</div>
            <div className="row" style={{ marginTop: 8 }}>
              {f.imgs.map((u, k) => (
                <span key={u} style={{ position: 'relative' }}><img src={u} alt="" style={{ width: 100, height: 76, objectFit: 'cover', borderRadius: 10 }} />
                  <button type="button" aria-label="Retirer la photo" onClick={() => setF({ ...f, imgs: f.imgs.filter((_, j) => j !== k) })} style={{ position: 'absolute', top: 2, right: 2, border: 0, borderRadius: '50%', width: 22, height: 22, cursor: 'pointer' }}>×</button></span>
              ))}
              {f.imgs.length < 8 && <label className="chip" style={{ cursor: 'pointer' }}>+ Ajouter<input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={upload} /></label>}
            </div>
          </div>
          {err && <span className="err">{err}</span>}
          <button className="btn" disabled={busy}>{id ? 'Enregistrer' : 'Publier l’annonce'}</button>
        </form>
      </div>
    </Shell>
  )
}
