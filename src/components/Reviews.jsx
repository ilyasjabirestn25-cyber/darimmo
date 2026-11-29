import { useEffect, useState } from 'react'
import { Link } from '../router'
import { api } from '../api'
import { useStore } from '../store'
import { Stars, StarInput } from './Stars'

export default function Reviews({ property, onChange }) {
  const { user } = useStore()
  const [data, setData] = useState(null)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const apply = d => {
    setData(d)
    const mine = user && d.reviews.find(r => r.user_id === user.id)
    setRating(mine ? mine.rating : 0)
    setComment(mine?.comment || '')
    onChange?.()
  }
  useEffect(() => { api(`/properties/${property.id}/reviews`).then(d => { setData(d); const m = user && d.reviews.find(r => r.user_id === user.id); if (m) { setRating(m.rating); setComment(m.comment || '') } }).catch(e => setErr(e.message)) }, [property.id, user?.id])

  const submit = async e => {
    e.preventDefault()
    if (!rating) return setErr('Choisissez une note de 1 à 5 étoiles')
    setBusy(true); setErr('')
    try { apply(await api(`/properties/${property.id}/reviews`, { method: 'POST', body: { rating, comment } })) }
    catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  const remove = async () => { try { apply(await api(`/properties/${property.id}/reviews`, { method: 'DELETE' })) } catch (x) { setErr(x.message) } }

  if (!data) return <section className="card"><h2 className="h2">Avis</h2>{err ? <p className="err">{err}</p> : <span className="sm">Chargement…</span>}</section>
  const mine = user && data.reviews.find(r => r.user_id === user.id)
  const isOwner = user && user.id === property.owner_id
  return (
    <section className="card">
      <h2 className="h2">Avis et recommandations</h2>
      <div className="row" style={{ gap: 16 }}>
        {data.count ? <>
          <strong style={{ fontSize: 34 }}>{data.avg.toFixed(1)}</strong>
          <div><Stars value={data.avg} size={22} /><div className="sm">{data.count} avis</div></div>
          <div style={{ marginLeft: 'auto', minWidth: 160 }}>
            {[5, 4, 3, 2, 1].map(n => (
              <div key={n} className="bar"><span>{n}★</span><i><b style={{ width: `${(data.distribution[n] / data.count) * 100}%` }} /></i><span>{data.distribution[n]}</span></div>
            ))}
          </div>
        </> : <span className="sm">Aucun avis pour l’instant.</span>}
      </div>

      {!user ? <p className="sm" style={{ margin: 0 }}><Link to="/connexion" style={{ color: 'var(--b)', fontWeight: 600 }}>Connectez-vous</Link> pour donner votre avis.</p>
        : isOwner ? <p className="sm" style={{ margin: 0 }}>Vous ne pouvez pas noter votre propre annonce.</p>
        : (
          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid var(--line)', paddingTop: 14 }}>
            <strong style={{ fontSize: 14 }}>{mine ? 'Modifier votre avis' : 'Votre avis'}</strong>
            <StarInput value={rating} onChange={setRating} />
            <textarea className="inp" placeholder="Un commentaire (facultatif)" value={comment} onChange={e => setComment(e.target.value)} maxLength={1000} />
            {err && <span className="err">{err}</span>}
            <div className="row">
              <button className="btn" disabled={busy}>{mine ? 'Mettre à jour' : 'Publier mon avis'}</button>
              {mine && <button type="button" className="chip" onClick={remove}>Supprimer</button>}
            </div>
          </form>
        )}

      {data.reviews.filter(r => r.comment || r.user_id !== user?.id).map(r => (
        <div key={r.id} style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}>
          <div className="row" style={{ gap: 8 }}><strong style={{ fontSize: 14 }}>{r.author}</strong><Stars value={r.rating} /><span className="sm">{new Date(r.created_at.replace(' ', 'T')).toLocaleDateString('fr-FR')}</span></div>
          {r.comment && <p style={{ margin: '6px 0 0', lineHeight: 1.5, color: '#2B3957' }}>{r.comment}</p>}
        </div>
      ))}
    </section>
  )
}
