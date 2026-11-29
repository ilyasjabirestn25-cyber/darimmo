import Shell from '../components/Shell'

export default function Info({ title }) {
  return (
    <Shell title={title}>
      <div className="wrap"><p className="card" style={{ maxWidth: 640 }}>Cette page est prête : il ne reste qu’à y mettre votre contenu (texte et photos).</p></div>
    </Shell>
  )
}
