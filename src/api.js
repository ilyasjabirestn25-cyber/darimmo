// Client minimal pour le backend PHP. Le jeton est gardé dans localStorage.
const KEY = "dari.token";
export const getToken = () => localStorage.getItem(KEY);
export const setToken = (t) =>
  t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY);

export async function api(path, { method = "GET", body, form } = {}) {
  const headers = {};
  const t = getToken();
  if (t) headers.Authorization = "Bearer " + t;
  if (body) headers["Content-Type"] = "application/json";
  let res;
  try {
    res = await fetch("/api" + path, {
      method,
      headers,
      body: form || (body ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw new Error("Serveur injoignable. Le backend PHP est-il démarré ?");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = new Error(data.error || "Erreur " + res.status);
    e.status = res.status;
    throw e;
  }
  return data;
}

// "2026-11-18 10:00:00" -> Date locale

// تحويل التاريخ بطريقة آمنة
export const toDate = (value) => {
  if (value instanceof Date) return value;

  if (typeof value === "number") {
    return new Date(value);
  }

  if (typeof value !== "string" || !value) {
    return new Date(NaN);
  }

  return new Date(value.replace(" ", "T"));
};

const cap = (value) => {
  const t = String(value ?? "");
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : "";
};

export const fmtDay = (s) => {
  const d = toDate(s);
  if (isNaN(d.getTime())) return "Date inconnue";

  return cap(
    d.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }),
  );
};

export const fmtHour = (s) => {
  const d = toDate(s);
  if (isNaN(d.getTime())) return "--:--";

  return d.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const fmtFull = (s) => `${fmtDay(s)} à ${fmtHour(s)}`;
