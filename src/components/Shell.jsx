import Header from './Header'
import Footer from './Footer'

export default function Shell({ title, top, children }) {
  return (
    <div className="page">
      <section className="top"><Header />{title && <h1>{title}</h1>}{top}</section>
      {children}
      <Footer />
    </div>
  )
}
