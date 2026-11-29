import { useState } from 'react'
import { Link, useParams } from '../router'
import Shell from '../components/Shell'
import Reviews from '../components/Reviews'
import VisitBooking from '../components/VisitBooking'
import LoanCalc from '../components/LoanCalc'
import { Stars } from '../components/Stars'
import { label, money } from '../data/properties'
import { useStore } from '../store'
import { api } from '../api'

export default function Detail() {
  const { id } = useParams()
  const { all, loading, favs, toggleFav, compare, toggleCompare, user, refresh } = useStore()
  const [i, setI] = useState(0)
  const [sent, setSent] = useState(false)
  const [err, setErr] = useState('')
  const p = all.find(x => String(x.id) === id)
  if (loading) return <Shell title="Chargement…"><div className="wrap" /></Shell>
  if (!p) return <Shell title="Annonce introuvable"><div className="wrap"><Link to="/annonces" className="btn" style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center' }}>Voir les annonces</Link></div></Shell>
  const others = p.imgs.map((s, k) => [s, k]).filter(([, k]) => k !== i).slice(0, 3)
  const fav = favs.includes(p.id)
  const cmp = compare.includes(p.id)

  const send = async e => {
    e.preventDefault(); setErr('')
    const d = Object.fromEntries(new FormData(e.target))
    try { await api('/messages', { method: 'POST', body: { property_id: p.id, name: d.nom, phone: d.tel, email: user?.email, subject: p.title, message: d.msg } }); setSent(true) }
    catch (x) { setErr(x.message) }
  }

  return (
    <Shell>
      <div className="wrap dt">
        <main className="main">
          <div className="gal" style={{ gridTemplateColumns: others.length ? undefined : '1fr' }}>
            <div><img src={p.imgs[i]} alt={p.title} /></div>
            {others.length > 0 && <div className="side" style={{ gridTemplateRows: `repeat(${others.length}, 1fr)` }}>{others.map(([s, k]) => <button key={k} onClick={() => setI(k)} aria-label="Voir cette photo"><img src={s} alt="" /></button>)}</div>}
          </div>
          <span className="bd" style={{ alignSelf: 'flex-start', position: 'static', background: p.statut === 'location' ? '#0F7B4F' : '#1457D6' }}>{label(p)}</span>
          <h1 style={{ margin: 0, font: '700 32px Inter' }}>{p.title}</h1>
          <div className="row" style={{ gap: 12 }}>
            <span className="sm">{p.quartier}, {p.city} · par {p.owner_name}</span>
            {p.reviews_count > 0 && <span className="row" style={{ gap: 6 }}><Stars value={p.avg_rating} /><span className="sm">{p.avg_rating.toFixed(1)} ({p.reviews_count} avis)</span></span>}
          </div>
          <div className="stats">
            {[[p.rooms, p.type === 'Bureau' ? 'Bureaux' : 'Chambres'], ...(p.type === 'Bureau' ? [] : [[p.baths, 'Salles de bain']]), [p.surface + ' m²', 'Surface']].map(([v, l]) => <div key={l} className="card" style={{ padding: 14, gap: 0 }}><strong>{v}</strong><span className="sm">{l}</span></div>)}
          </div>
          <p style={{ margin: 0, lineHeight: 1.6, color: '#2B3957' }}>{p.desc}</p>
          {p.statut === 'vente' && <LoanCalc price={p.price} />}
          <VisitBooking property={p} />
          <Reviews property={p} onChange={refresh} />
        </main>
        <aside className="card side-c">
          <strong style={{ fontSize: 28 }}>{money(p)}</strong>
          {sent ? <p className="msg">Merci ! Le message a bien été envoyé.</p> : (
            <form onSubmit={send} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <label className="f">Nom<input className="inp" name="nom" defaultValue={user?.name || ''} required /></label>
              <label className="f">Téléphone<input className="inp" name="tel" type="tel" defaultValue={user?.phone || ''} required /></label>
              <label className="f">Message<textarea className="inp" name="msg" defaultValue={`Je suis intéressé(e) par : ${p.title}`} /></label>
              {err && <span className="err">{err}</span>}
              <button className="btn">Contacter l’agent</button>
            </form>
          )}
          <button className="chip" onClick={() => toggleFav(p.id)}>{fav ? '♥ Dans vos favoris' : '♡ Ajouter aux favoris'}</button>
          <button className={'chip' + (cmp ? ' on' : '')} onClick={() => toggleCompare(p.id)} disabled={!cmp && compare.length >= 3}>{cmp ? '✓ Ajouté à la comparaison' : '+ Comparer ce bien'}</button>
        </aside>
      </div>
    </Shell>
  )
}
