import Header from '../components/Header'
import Footer from '../components/Footer'
import SearchBar from '../components/SearchBar'
import PropertyCard from '../components/PropertyCard'
import { useStore } from '../store'
import { Link } from '../router'

export default function Home() {
  const { all } = useStore()
  return (
    <div style={{width:"100%",minHeight:"1000px",background:"#F5F8FD",color:"#0E1B33",fontFamily:"Inter,sans-serif",display:"flex",flexDirection:"column"}}>
    <section style={{position:"relative",isolation:"isolate",overflow:"hidden",background:"#EAF2FF",color:"#0E1B33",padding:"16px 48px 56px",display:"flex",flexDirection:"column",gap:"40px"}}>
    <img src="/img/hero.jpg" alt="" style={{position:"absolute",inset:"0",width:"100%",height:"100%",objectFit:"cover",zIndex:"-2"}} />
    <div style={{position:"absolute",inset:"0",zIndex:"-1",background:"linear-gradient(90deg,rgba(234,242,255,.96) 0%,rgba(234,242,255,.88) 38%,rgba(234,242,255,0) 78%)"}}>
    </div><Header /><div style={{display:"flex",gap:"32px",alignItems:"stretch",flexWrap:"wrap",paddingTop:"32px",minHeight:"340px"}}>
    <div style={{flex:"1",minWidth:"300px",display:"flex",flexDirection:"column",gap:"16px",justifyContent:"center"}}>
    <span style={{alignSelf:"flex-start",background:"#fff",color:"#1457D6",padding:"8px 16px",borderRadius:"999px",fontSize:"14px"}}>Votre partenaire immobilier</span>
    <h1 style={{margin:"0",font:"700 56px/1.08 Inter,sans-serif",maxWidth:"640px"}}>Trouvez la maison de vos <span style={{color:"#1457D6"}}>rêves</span>
    </h1>
    <p style={{margin:"0",fontSize:"18px",maxWidth:"520px",color:"#2B3957"}}>Découvrez les meilleures opportunités immobilières au Maroc.</p>
    </div>
    </div><SearchBar /></section>
    <section style={{position:"relative",zIndex:"2",margin:"-28px 48px 0",background:"#fff",border:"1px solid #E1E7F2",borderRadius:"20px",padding:"20px 28px",display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:"20px",fontSize:"14px"}}>
    <div>
    <strong>Transactions sécurisées</strong>
    <br />
    <span style={{color:"#55627C"}}>Achetez en toute confiance</span>
    </div>
    <div>
    <strong>Support dédié</strong>
    <br />
    <span style={{color:"#55627C"}}>Une équipe à votre écoute</span>
    </div>
    <div>
    <strong>Recherche rapide</strong>
    <br />
    <span style={{color:"#55627C"}}>Trouvez en quelques clics</span>
    </div>
    <div>
    <strong>Meilleures offres</strong>
    <br />
    <span style={{color:"#55627C"}}>Les prix les plus attractifs</span>
    </div>
    </section>
    <section style={{padding:"40px 48px",display:"flex",flexDirection:"column",gap:"20px"}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",flexWrap:"wrap",gap:"12px"}}>
    <div style={{borderLeft:"4px solid #1457D6",paddingLeft:"14px"}}>
    <h2 style={{margin:"0",font:"700 28px Inter"}}>Nos biens en vedette</h2>
    <span style={{color:"#55627C"}}>Une sélection exclusive de biens immobiliers</span>
    </div>
    <Link to="/annonces" style={{minHeight:"44px",display:"flex",alignItems:"center",padding:"0 20px",border:"1px solid #C9D6EE",borderRadius:"999px",fontWeight:"500",fontSize:"14px"}}>Voir toutes les annonces →</Link>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:"20px"}}>{all.slice(0,4).map(p => <PropertyCard key={p.id} p={p} />)}</div>
    </section>
    <section style={{padding:"0 48px 40px",display:"flex",flexDirection:"column",gap:"20px"}}>
    <div style={{borderLeft:"4px solid #1457D6",paddingLeft:"14px"}}>
    <h2 style={{margin:"0",font:"700 28px Inter"}}>Le Maroc, ville par ville</h2>
    <span style={{color:"#55627C"}}>Trouvez le bien dans la ville qui vous ressemble</span>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:"20px"}}>
    <Link to="/annonces?ville=Casablanca" style={{position:"relative",display:"block",height:"280px",borderRadius:"20px",overflow:"hidden",color:"#fff"}}>
    <img src="/img/ville-casablanca.jpg" alt="Casablanca" style={{position:"absolute",inset:"0",width:"100%",height:"100%",objectFit:"cover"}} />
    <div style={{position:"absolute",inset:"0",background:"linear-gradient(0deg,rgba(14,27,51,.72) 0%,rgba(14,27,51,0) 55%)"}}>
    </div>
    <div style={{position:"absolute",left:"20px",right:"20px",bottom:"18px",display:"flex",justifyContent:"space-between",alignItems:"flex-end"}}>
    <div>
    <strong style={{fontSize:"24px"}}>Casablanca</strong>
    <div style={{fontSize:"13px"}}>{all.filter(p => p.city === "Casablanca").length} biens disponibles</div>
    </div>
    <span aria-hidden="true" style={{fontSize:"20px"}}>→</span>
    </div>
    </Link>
    <Link to="/annonces?ville=Rabat" style={{position:"relative",display:"block",height:"280px",borderRadius:"20px",overflow:"hidden",color:"#fff"}}>
    <img src="/img/ville-rabat.jpg" alt="Rabat" style={{position:"absolute",inset:"0",width:"100%",height:"100%",objectFit:"cover"}} />
    <div style={{position:"absolute",inset:"0",background:"linear-gradient(0deg,rgba(14,27,51,.72) 0%,rgba(14,27,51,0) 55%)"}}>
    </div>
    <div style={{position:"absolute",left:"20px",right:"20px",bottom:"18px",display:"flex",justifyContent:"space-between",alignItems:"flex-end"}}>
    <div>
    <strong style={{fontSize:"24px"}}>Rabat</strong>
    <div style={{fontSize:"13px"}}>{all.filter(p => p.city === "Rabat").length} biens disponibles</div>
    </div>
    <span aria-hidden="true" style={{fontSize:"20px"}}>→</span>
    </div>
    </Link>
    <Link to="/annonces?ville=Marrakech" style={{position:"relative",display:"block",height:"280px",borderRadius:"20px",overflow:"hidden",color:"#fff"}}>
    <img src="/img/ville-marrakech.jpg" alt="Marrakech" style={{position:"absolute",inset:"0",width:"100%",height:"100%",objectFit:"cover"}} />
    <div style={{position:"absolute",inset:"0",background:"linear-gradient(0deg,rgba(14,27,51,.72) 0%,rgba(14,27,51,0) 55%)"}}>
    </div>
    <div style={{position:"absolute",left:"20px",right:"20px",bottom:"18px",display:"flex",justifyContent:"space-between",alignItems:"flex-end"}}>
    <div>
    <strong style={{fontSize:"24px"}}>Marrakech</strong>
    <div style={{fontSize:"13px"}}>{all.filter(p => p.city === "Marrakech").length} biens disponibles</div>
    </div>
    <span aria-hidden="true" style={{fontSize:"20px"}}>→</span>
    </div>
    </Link>
    <Link to="/annonces?ville=Tanger" style={{position:"relative",display:"block",height:"280px",borderRadius:"20px",overflow:"hidden",color:"#fff"}}>
    <img src="/img/tanger-balcon.jpg" alt="Tanger" style={{position:"absolute",inset:"0",width:"100%",height:"100%",objectFit:"cover"}} />
    <div style={{position:"absolute",inset:"0",background:"linear-gradient(0deg,rgba(14,27,51,.72) 0%,rgba(14,27,51,0) 55%)"}}>
    </div>
    <div style={{position:"absolute",left:"20px",right:"20px",bottom:"18px",display:"flex",justifyContent:"space-between",alignItems:"flex-end"}}>
    <div>
    <strong style={{fontSize:"24px"}}>Tanger</strong>
    <div style={{fontSize:"13px"}}>{all.filter(p => p.city === "Tanger").length} biens disponibles</div>
    </div>
    <span aria-hidden="true" style={{fontSize:"20px"}}>→</span>
    </div>
    </Link>
    </div>
    </section>
    <section style={{margin:"0 48px 40px",background:"#E4EEFF",color:"#0E1B33",borderRadius:"20px",padding:"40px",display:"flex",justifyContent:"space-between",alignItems:"center",gap:"24px",flexWrap:"wrap"}}>
    <div>
    <span style={{background:"#fff",color:"#1457D6",padding:"6px 12px",borderRadius:"999px",fontSize:"13px"}}>Pourquoi choisir Dari ?</span>
    <h2 style={{margin:"16px 0 0",font:"700 32px/1.2 Inter"}}>Une expérience immobilière unique et <span style={{color:"#1457D6"}}>moderne</span>
    </h2>
    </div>
    <ul style={{margin:"0",padding:"0",listStyle:"none",display:"flex",flexDirection:"column",gap:"12px",fontSize:"16px"}}>
    <li>✓ Interface intuitive et rapide</li>
    <li>✓ Annonces vérifiées</li>
    <li>✓ Conseils d'experts</li>
    </ul>
    <div style={{width:"260px",height:"170px",borderRadius:"16px",overflow:"hidden"}}>
    <img src="/img/salon-clair.jpg" alt="Salon lumineux" style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}} />
    </div>
    <a href="#" style={{minHeight:"48px",display:"flex",alignItems:"center",padding:"0 24px",background:"#1457D6",color:"#fff",borderRadius:"999px",fontWeight:"600"}}>En savoir plus →</a>
    </section><Footer /></div>
  )
}
