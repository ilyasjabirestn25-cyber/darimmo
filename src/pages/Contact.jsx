import { useState } from 'react'
import Shell from '../components/Shell'
import { api } from '../api'

// Remplacez ces valeurs par vos vraies coordonnées.
const INFOS = [
  ['Téléphone', '+212 6 00 00 00 00', 'tel:+212600000000'],
  ['WhatsApp', 'Écrivez-nous sur WhatsApp', 'https://wa.me/212600000000'],
  ['Email', 'contact@exemple.ma', 'mailto:contact@exemple.ma'],
  ['Adresse', '[Adresse de l’agence]', null],
  ['Horaires', 'Lun – Ven : 9h – 18h · Sam : 9h – 13h', null],
]
const SUJETS = ['Acheter un bien', 'Louer un bien', 'Vendre ou louer mon bien', 'Planifier une visite', 'Autre question']

export default function Contact() {
  const [sent, setSent] = useState(false)
  const [err, setErr] = useState('')
  const send = async e => {
    e.preventDefault(); setErr('')
    const d = Object.fromEntries(new FormData(e.target))
    try { await api('/messages', { method: 'POST', body: { name: d.nom, phone: d.tel, email: d.email, subject: d.sujet, message: d.msg } }); setSent(true) }
    catch (x) { setErr(x.message) }
  }
  return (
    <Shell title="Contactez-nous">
      <div className="wrap dt">
        <div className="main" style={{ flex: 1 }}>
          <p style={{ margin: 0, lineHeight: 1.6, color: '#2B3957' }}>Une question sur un bien, une visite ou la vente de votre bien ? Écrivez-nous, nous vous répondons rapidement.</p>
          {INFOS.map(([l, v, href]) => (
            <div key={l} className="card" style={{ padding: 16, gap: 4 }}>
              <span className="sm">{l}</span>
              {href ? <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener" style={{ fontWeight: 600 }}>{v}</a> : <strong>{v}</strong>}
            </div>
          ))}
        </div>
        <div className="card side-c" style={{ flex: 1.4 }}>
          {sent ? <p className="msg">Message envoyé. Nous vous répondons rapidement.</p> : (
            <form onSubmit={send} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <label className="f">Nom<input className="inp" name="nom" required /></label>
              <label className="f">Téléphone<input className="inp" name="tel" type="tel" /></label>
              <label className="f">Email<input className="inp" name="email" type="email" required /></label>
              <label className="f">Sujet<select className="inp" name="sujet">{SUJETS.map(s => <option key={s}>{s}</option>)}</select></label>
              <label className="f">Message<textarea className="inp" name="msg" required /></label>
              {err && <span className="err">{err}</span>}
              <button className="btn">Envoyer le message</button>
            </form>
          )}
        </div>
      </div>
    </Shell>
  )
}
