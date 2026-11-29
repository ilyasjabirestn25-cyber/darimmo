import { useState } from 'react'
import { useNavigate } from '../router'
import Shell from '../components/Shell'
import { useStore } from '../store'
import { api } from '../api'

export default function Connexion() {
  const { login } = useStore()
  const nav = useNavigate()
  const [mode, setMode] = useState('login')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async e => {
    e.preventDefault(); setErr(''); setBusy(true)
    const d = Object.fromEntries(new FormData(e.target))
    try {
      const r = await api(mode === 'login' ? '/auth/login' : '/auth/register', { method: 'POST', body: d })
      await login(r)
      nav('/')
    } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  return (
    <Shell title={mode === 'login' ? 'Se connecter' : 'Créer un compte'}>
      <div className="wrap"><form className="card" onSubmit={submit} style={{ maxWidth: 420 }}>
        {mode === 'register' && <>
          <label className="f">Votre nom<input className="inp" name="name" required /></label>
          <label className="f">Téléphone<input className="inp" name="phone" type="tel" /></label>
        </>}
        <label className="f">Email<input className="inp" name="email" type="email" required /></label>
        <label className="f">Mot de passe<input className="inp" name="password" type="password" minLength={6} required /></label>
        {err && <span className="err">{err}</span>}
        <button className="btn" disabled={busy}>{mode === 'login' ? 'Se connecter' : 'Créer mon compte'}</button>
        <button type="button" className="lnk" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErr('') }}>
          {mode === 'login' ? 'Pas encore de compte ? Inscrivez-vous' : 'Déjà inscrit ? Connectez-vous'}
        </button>
      </form></div>
    </Shell>
  )
}
