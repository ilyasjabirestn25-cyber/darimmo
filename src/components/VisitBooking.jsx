import { useEffect, useState } from "react";
import { Link } from "../router";
import { api, fmtDay, fmtHour } from "../api";
import { useStore } from "../store";

export default function VisitBooking({ property }) {
  const { user } = useStore();
  const [slots, setSlots] = useState(null);
  const [sel, setSel] = useState(null);
  const [phone, setPhone] = useState(user?.phone || "");
  const [message, setMessage] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const isOwner = user && user.id === property.owner_id;

  const loadSlots = () =>
    api(`/properties/${property.id}/slots`)
      .then(setSlots)
      .catch((e) => setErr(e.message));
  useEffect(() => {
    loadSlots();
  }, [property.id, user?.id]);

  const book = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      await api(`/slots/${sel}/book`, {
        method: "POST",
        body: { phone, message },
      });
      setDone(true);
    } catch (x) {
      setErr(x.message);
      setSel(null);
      loadSlots();
    }
  };

  const free = (slots || []).filter((s) => !s.is_booked);
  const byDay = free.reduce((a, s) => {
    const start = s.starts_at;
    const d = typeof start === "string" ? start.slice(0, 10) : "";

    if (d) {
      (a[d] ||= []).push(s);
    }

    return a;
  }, {});

  return (
    <section className="card">
      <h2 className="h2">Réserver une visite</h2>
      {done ? (
        <p className="msg">
          Demande envoyée ! Le propriétaire doit la confirmer. Suivez-la dans{" "}
          <Link
            to="/espace?tab=visites"
            style={{ fontWeight: 600, textDecoration: "underline" }}
          >
            Mon espace
          </Link>
          .
        </p>
      ) : isOwner ? (
        <p className="sm" style={{ margin: 0 }}>
          C’est votre annonce.{" "}
          <Link
            to="/espace?tab=annonces"
            style={{ color: "var(--b)", fontWeight: 600 }}
          >
            Gérez vos créneaux de visite
          </Link>
          .
        </p>
      ) : slots === null ? (
        <span className="sm">Chargement…</span>
      ) : !free.length ? (
        <p className="sm" style={{ margin: 0 }}>
          Aucun créneau disponible pour le moment. Contactez le propriétaire via
          le formulaire.
        </p>
      ) : !user ? (
        <p style={{ margin: 0 }}>
          <Link to="/connexion" style={{ color: "var(--b)", fontWeight: 600 }}>
            Connectez-vous
          </Link>{" "}
          pour réserver un créneau.
        </p>
      ) : (
        <form
          onSubmit={book}
          style={{ display: "flex", flexDirection: "column", gap: 14 }}
        >
          {Object.entries(byDay).map(([d, list]) => (
            <div key={d}>
              <div className="sm" style={{ marginBottom: 6 }}>
                {fmtDay(list[0].starts_at)}
              </div>
              <div className="row">
                {list.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    className={"chip" + (sel === s.id ? " on" : "")}
                    onClick={() => setSel(s.id)}
                  >
                    {fmtHour(s.starts_at)}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {sel && (
            <>
              <label className="f">
                Téléphone
                <input
                  className="inp"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  type="tel"
                  required
                />
              </label>
              <label className="f">
                Message (facultatif)
                <input
                  className="inp"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={500}
                />
              </label>
              <button className="btn">Demander cette visite</button>
            </>
          )}
        </form>
      )}
      {err && <span className="err">{err}</span>}
    </section>
  );
}
