import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from '../router'
import Shell from '../components/Shell'
import { useStore } from '../store'
import { api, fmtDay, fmtFull, fmtHour } from '../api'

const STATUS = { pending: 'En attente', confirmed: 'Confirmée', refused: 'Refusée', cancelled: 'Annulée' }

function Slots({ property }) {
  const [slots, setSlots] = useState([])
  const [f, setF] = useState({ date: '', from: '10:00', to: '12:00', duration: 30 })
  const [err, setErr] = useState('')
  const load = () => api(`/properties/${property.id}/slots`).then(setSlots).catch(e => setErr(e.message))
  useEffect(() => { load() }, [])
  const add = async e => { e.preventDefault(); setErr(''); try { setSlots(await api(`/properties/${property.id}/slots`, { method: 'POST', body: f })) } catch (x) { setErr(x.message) } }
  const del = async id => { setErr(''); try { await api('/slots/' + id, { method: 'DELETE' }); load() } catch (x) { setErr(x.message) } }
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const today = new Date().toISOString().slice(0, 10)
  return (
    <div style={{ borderTop: '1px solid var(--line)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <strong style={{ fontSize: 14 }}>Créneaux de visite</strong>
      <form className="row" onSubmit={add} style={{ alignItems: 'flex-end' }}>
        <label className="f">Date<input className="inp" type="date" min={today} value={f.date} onChange={set('date')} required /></label>
        <label className="f">De<input className="inp" type="time" value={f.from} onChange={set('from')} required /></label>
        <label className="f">À<input className="inp" type="time" value={f.to} onChange={set('to')} required /></label>
        <label className="f">Durée<select className="inp" value={f.duration} onChange={set('duration')}>{[15, 30, 45, 60, 90].map(d => <option key={d} value={d}>{d} min</option>)}</select></label>
        <button className="btn sm2">Générer</button>
      </form>
      {err && <span className="err">{err}</span>}
      {slots.length === 0 ? <span className="sm">Aucun créneau à venir.</span> : (
        <div className="row">{slots.map(s => (
          <span key={s.id} className={'pill ' + (s.is_booked ? 'pending' : '')} style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
            {fmtDay(s.starts_at).split(' ').slice(0, 3).join(' ')} {fmtHour(s.starts_at)}{s.is_booked ? ' · réservé' : <button aria-label="Supprimer" onClick={() => del(s.id)} style={{ border: 0, background: 'none', cursor: 'pointer', padding: 0 }}>×</button>}
          </span>))}</div>
      )}
    </div>
  )
}

export default function MonEspace() {
  const { user, ready, refresh } = useStore()
  const [sp, setSp] = useSearchParams()
  const tab = sp.get('tab') || 'annonces'
  const nav = useNavigate()
  const [mine, setMine] = useState([])
  const [visits, setVisits] = useState([])
  const [received, setReceived] = useState([])
  const [open, setOpen] = useState(null)
  const [err, setErr] = useState('')

  const load = () => {
    api('/my/properties').then(setMine).catch(e => setErr(e.message))
    api('/visits/mine').then(setVisits).catch(() => {})
    api('/visits/received').then(setReceived).catch(() => {})
  }
  useEffect(() => { if (user) load() }, [user?.id])

  if (!ready) return <Shell title="Mon espace"><div className="wrap" /></Shell>
  if (!user) return <Shell title="Mon espace"><div className="wrap"><p className="card">Connectez-vous pour accéder à votre espace. <Link to="/connexion" style={{ color: 'var(--b)', fontWeight: 600 }}>Se connecter</Link></p></div></Shell>

  const act = async (id, status) => { setErr(''); try { await api('/visits/' + id, { method: 'PATCH', body: { status } }); load() } catch (x) { setErr(x.message) } }
  const del = async p => { if (!confirm(`Supprimer « ${p.title} » ?`)) return; try { await api('/properties/' + p.id, { method: 'DELETE' }); await refresh(); load() } catch (x) { setErr(x.message) } }
  const pendingCount = received.filter(v => v.status === 'pending').length
  const tabs = [['annonces', `Mes annonces (${mine.length})`], ['demandes', `Demandes de visite${pendingCount ? ` (${pendingCount})` : ''}`], ['visites', `Mes visites (${visits.length})`]]

  return (
    <Shell title="Mon espace">
      <div className="wrap">
        <div className="tabrow">{tabs.map(([k, l]) => <button key={k} className={'chip' + (tab === k ? ' on' : '')} onClick={() => setSp(new URLSearchParams({ tab: k }))}>{l}</button>)}</div>
        {err && <span className="err">{err}</span>}

        {tab === 'annonces' && (mine.length === 0 ? <p className="card">Vous n’avez pas encore d’annonce. <Link to="/publier" style={{ color: 'var(--b)', fontWeight: 600 }}>Publier une annonce</Link></p> :
          mine.map(p => (
            <div key={p.id} className="card">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <div><Link to={`/annonce/${p.id}`} style={{ fontWeight: 700 }}>{p.title}</Link><div className="sm">{p.quartier}, {p.city} · {p.price.toLocaleString('fr-FR')} MAD{p.statut === 'location' ? ' / mois' : ''} · {p.reviews_count ? `${p.avg_rating.toFixed(1)}★ (${p.reviews_count})` : 'pas d’avis'}</div></div>
                <div className="row">
                  <button className="btn sec sm2" onClick={() => setOpen(open === p.id ? null : p.id)}>Créneaux de visite</button>
                  <button className="btn sec sm2" onClick={() => nav('/modifier/' + p.id)}>Modifier</button>
                  <button className="btn sec sm2" style={{ color: '#B3261E' }} onClick={() => del(p)}>Supprimer</button>
                </div>
              </div>
              {open === p.id && <Slots property={p} />}
            </div>)))}

        {tab === 'demandes' && (received.length === 0 ? <p className="card">Aucune demande de visite pour l’instant.</p> :
          received.map(v => (
            <div key={v.id} className="card">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <div><strong>{v.visitor_name}</strong> veut visiter <Link to={`/annonce/${v.property_id}`} style={{ fontWeight: 600 }}>{v.title}</Link>
                  <div className="sm">{fmtFull(v.starts_at)}</div>
                  <div className="sm">Tél : {v.visitor_phone || '—'} · {v.visitor_email}</div>
                  {v.message && <div className="sm">« {v.message} »</div>}</div>
                <span className={'pill ' + v.status}>{STATUS[v.status]}</span>
              </div>
              {(v.status === 'pending' || v.status === 'confirmed') && <div className="row">
                {v.status === 'pending' && <button className="btn sm2" onClick={() => act(v.id, 'confirmed')}>Confirmer</button>}
                <button className="btn sec sm2" onClick={() => act(v.id, 'refused')}>Refuser</button>
              </div>}
            </div>)))}

        {tab === 'visites' && (visits.length === 0 ? <p className="card">Vous n’avez réservé aucune visite. <Link to="/annonces" style={{ color: 'var(--b)', fontWeight: 600 }}>Voir les annonces</Link></p> :
          visits.map(v => (
            <div key={v.id} className="card">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <div><Link to={`/annonce/${v.property_id}`} style={{ fontWeight: 700 }}>{v.title}</Link>
                  <div className="sm">{fmtFull(v.starts_at)} · {v.quartier}, {v.city}</div>
                  <div className="sm">Propriétaire : {v.owner_name}{v.owner_phone ? ` · ${v.owner_phone}` : ''}</div></div>
                <span className={'pill ' + v.status}>{STATUS[v.status]}</span>
              </div>
              {(v.status === 'pending' || v.status === 'confirmed') && <button className="btn sec sm2" style={{ alignSelf: 'flex-start' }} onClick={() => act(v.id, 'cancelled')}>Annuler la visite</button>}
            </div>)))}
      </div>
    </Shell>
  )
}
