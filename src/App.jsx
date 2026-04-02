import { useState, useEffect, useRef, createContext, useContext } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { 
  signInWithEmailAndPassword, 
  sendPasswordResetEmail, 
  signInWithPopup, 
  signInWithPhoneNumber, 
  RecaptchaVerifier,
  createUserWithEmailAndPassword,
  updateProfile
} from "firebase/auth";
import { auth, googleProvider } from "./firebase";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// ─── COLORS ───────────────────────────────────────────────────────────────────
const C = {
  bg: "#0B0F14", card: "#151C25", surface: "#1A2332", weatherBar: "#141B24",
  text: "#FFFFFF", text2: "#7A8A9A", textMuted: "#4A5568",
  green: "#6B8E23", greenBright: "#7CB342", greenHigh: "#4CAF50",
  yellow: "#F5A623", red: "#E53935", pro: "#2E7D32",
  navActive: "#6B8E23", navOff: "#4A5568",
  border: "#1E2A36", adBg: "#0d1218",
  windHot: "#4CAF50", windGood: "#8BC34A", windNeutral: "#607D8B", windCold: "#42A5F5",
};

const LOGO_B64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAALQAAAB4CAYAAABb59j9AAABCGlDQ1BJQ0MgUHJvZmlsZQAAeJxjYGA8wQAELAYMDLl5JUVB7k4KEZFRCuwPGBiBEAwSk4sLGHADoKpv1yBqL+viUYcLcKakFicD6Q9ArFIEtBxopAiQLZIOYWuA2EkQtg2IXV5SUAJkB4DYRSFBzkB2CpCtkY7ETkJiJxcUgdT3ANk2uTmlyQh3M/Ck5oUGA2kOIJZhKGYIYnBncAL5H6IkfxEDg8VXBgbmCQixpJkMDNtbGRgkbiHEVBYwMPC3MDBsO48QQ4RJQWJRIliIBYiZ0tIYGD4tZ2DgjWRgEL7AwMAVDQsIHG5TALvNnSEfCNMZchhSgSKeDHkMyQx6QJYRgwGDIYMZAKbWPz9HbOBQAABZiklEQVR42u29d3xc9ZX+/759+mjULcld7g2bZgwYMJheQgoJJEDYtA2bkF3StiTf7G422d2UTZaQDambkFADJJTQm2muYMDCvckqljQq02fu3Pb74xZJtiFkfwkxRPf10stgS6Mp557Pc57znOcItm07TFwT1zvkEifegolrIqAnrolrIqAnrolrIqD/Ii9BEBAEAQDbtsf9/UTJMxHQR/XlOA62bWPbNpZlYZom5XKZcrkMgCRJQXD39vTw4x//0AtsG8eZCO5DL3niLfjzZGDHccZl4rFXNptl79699Pb2YlkWZ5xxBrW1tTz++CO88PzzzJzZzurVq4ObwX8c/3Ft20YU/zJzlTBB2/3pMu+hfwqCgGVZ9PX1ceDAAbq6uhgYGKBcLhOJRGhra6O5uZmWlhaamprQNI3h4WFqamoYGhri61//NyZPnszu3Xs599xzueiii5AkCQDLsjAMg1AoNA6qHOmGmQjoietNXT4MEEXxTWfIbDbLzp07WbNmDc888wzZbJbGxgbq6+tpaWll8eLFHHvscbzyyss88MB9nHXWWQwNjfD000/T2trKeeedx4knnkg0GqVUKrFx40aSySTHHHNMEOivdxL4N9nvuzHfTjfFRED/ETKxH8RjP3hdr5DJZBgaGmRkZIRCoUS1WsWyLAA0TSMSiVBbW0tTUxO1tbVkMhkeffRRHn/8UYrFIoqiYJoWsVgMVVVpbGzixBNPRNM0BgYG2LBhA11dXbS2tnLOOecEMOTGG2/ENE3e//73M2XKlCCwx95k/nN+Ixzuv563E1afCOj/n4HsH/m2bbN//362bdvGrl27OXiwm2w2S6lUQtcrmKb7Nh8a+KIooqoqsViM1tZW5s6diyxLrF+/jqGhIRRFplo1sCyLY45Zxty5cxkZGaGurg5JktixYwcbN25kaGiIWbNmcfXVV7NgwQK+/OUvk8vlOO200zj33HOJRCLjgto0TbZu3cqSJUteN2BzuRxdXV0sXLgwwOoTAf0OD+Th4WHWrVvLhg3r6ezsRNd1ZFlGURRkW";

// ─── TRANSLATIONS ─────────────────────────────────────────────────────────────
const LANGS = {
  de: {
    appName: "Wildlytics", tagline: "Wildschwein-Analyse & Prognose",
    login: "Anmelden", signup: "Registrieren", logout: "Abmelden",
    email: "E-Mail", password: "Passwort", name: "Name", confirmPw: "Passwort bestätigen",
    noAccount: "Noch kein Konto?", hasAccount: "Bereits ein Konto?",
    fillAll: "Bitte alle Felder ausfüllen.",
    pwMismatch: "Passwörter stimmen nicht überein.",
    pwTooShort: "Passwort muss mindestens 6 Zeichen haben.",
    // Nav
    nav0: "Übersicht", nav1: "Eintrag", nav2: "Kirrungen", nav3: "Tracking", nav4: "Einstellungen",
    // Overview
    territory: "Revier Nord",
    hint1: "Ab 10 Besuchen wird die Berechnung individuell angepasst.",
    hint2: "🌬 Füge Wind hinzu und verbessere die Berechnung — ab 12€ einmalig.",
    windBannerBtn: "🌬 Windanalyse freischalten — 12€ einmalig",
    lastVisit: "Letzter Besuch",
    // Detail
    activityTonight: "Aktivität heute Nacht",
    upcomingNights: "KOMMENDE NÄCHTE",
    windSection: "💨 WIND & BESUCHSWAHRSCHEINLICHKEIT",
    last14: "LETZTE 14 NÄCHTE",
    analysis: "ANALYSE",
    timeSlots: "🕐 Uhrzeiten",
    weekdays: "📅 Wochentage",
    lastEntries: "LETZTE EINTRÄGE",
    date: "DATUM", time: "UHRZEIT", count: "ANZ",
    baited: "🌽 bestückt",
    visit: "Besuch", nightDate: "Besuch (Nacht)", baitedDay: "Bestückt (Tag)",
    // Entry
    addEntry: "Eintrag hinzufügen",
    visitMode: "🐗 Besuch", baitMode: "🌽 Bestückung",
    repeatLast: "🔄 Letzte Eingabe wiederholen",
    territory_label: "Revier", station_label: "Kirrung",
    entries_label: "EINTRÄGE",
    from: "VON", to: "BIS", addRow: "+ Weitere Zeile",
    baitedStations: "KIRRUNGEN BESTÜCKT", today: "Heute",
    save: "Speichern",
    // Tracking
    liveTracking: "📍 Live Tracking",
    live: "Live", paused: "Pausiert",
    stations_panel: "KIRRUNGEN",
    legend: "LEGENDE", highActivity: "Hohe Aktivität", medActivity: "Mittlere Aktivität", lowActivity: "Niedrig",
    boarLive: "Wildschwein (live)",
    // Settings
    settings: "Einstellungen",
    accountItem: "Konto", languageItem: "Sprache",
    csvItem: "CSV Import", supportItem: "Support", aboutItem: "Über Wildlytics",
    windUnlock: "Windanalyse freischalten", windSub: "Einmalkauf — kein Abo",
    windFeatures: ["✓ Wind-Einfluss im Forecast", "✓ Windrichtungs-Analyse", "✓ Mehr als 2 Kirrungen"],
    windBtn: "12€ einmalig freischalten",
    // Account sub-page
    accountTitle: "Konto", editName: "Name", editEmail: "E-Mail",
    changePwTitle: "Passwort ändern", currentPw: "Aktuelles Passwort", newPw: "Neues Passwort", confirmNewPw: "Neues Passwort bestätigen",
    saveChanges: "Änderungen speichern", pwUpdated: "Passwort erfolgreich aktualisiert",
    // Language sub-page
    languageTitle: "Sprache wählen",
    // CSV Import sub-page
    csvTitle: "CSV importieren",
    csvDesc: "Lade eine CSV-Datei hoch, um historische Besuchs-Daten zu importieren.",
    csvFormat: "Erwartetes Format: Datum, Von, Bis, Anzahl",
    selectFile: "Datei auswählen",
    csvSuccess: "Datei erfolgreich importiert!",
    // Support sub-page
    supportTitle: "Support",
    supportDesc: "Hast du Fragen oder Probleme? Schreib uns eine Nachricht.",
    subject: "Betreff", message: "Nachricht", send: "Nachricht senden",
    supportSent: "Nachricht gesendet! Wir melden uns bald.",
    faq: "Häufige Fragen",
    faqItems: [
      ["Wie funktioniert die Prognose?", "Die App analysiert historische Besuchsdaten und Wetterbedingungen um die Aktivitätswahrscheinlichkeit zu berechnen."],
      ["Wie füge ich eine neue Kirrung hinzu?", "Gehe zu Übersicht und tippe auf das +🐗 Symbol oben rechts."],
      ["Kann ich Daten exportieren?", "Ja, in der Detail-Ansicht einer Kirrung gibt es einen CSV Export."],
    ],
    // About sub-page
    aboutTitle: "Über Wildlytics",
    aboutDesc: "Wildlytics hilft Jägern, Wildschwein-Kirrungen zu analysieren und die beste Jagdzeit vorherzusagen.",
    version: "Version 2.2",
    developer: "Entwickler", legal: "Datenschutz & Impressum",
    licenses: "Open-Source-Lizenzen",
    back: "Zurück",
    editPhoto: "Foto ändern",
    saveSuccess: "erfolgreich",
    windActive: "Windanalyse aktiviert!",
    thanksPurchase: "Vielen Dank für deinen Kauf.",
    oneTimePayment: "Einmalige Zahlung · Kein Abo · Sofort aktiv",
    format: "FORMAT",
    madeWith: "Mit 🐗 gemacht für Jäger weltweit",
    dateHeader: "DATUM",
    datePlaceholder: "TT.MM.",
    timePlaceholder: "HH:MM",
    today_label: "Datum",
    lastSeen: "Letzter Besuch",
    baitedShort: "Bestückt",
    beforeDays: "vor {n} T.",
    visits36m: "Besuche (36M)",
    // Auth additions
    forgotPw: "Passwort vergessen?",
    resetPw: "Passwort zurücksetzen",
    resetLinkSent: "Link zum Zurücksetzen gesendet!",
    googleLogin: "Mit Google anmelden",
    phoneLogin: "Mit Handy-OTP anmelden",
    phonePlaceholder: "Handynummer (z.B. +49...)",
    otpPlaceholder: "6-stelliger Code",
    verifyOtp: "Code verifizieren",
    sendOtp: "Code senden",
    backToLogin: "Zurück zum Login",
    orDivider: "ODER",
  },
  en: {
    appName: "Wildlytics", tagline: "Boar Analytics & Forecast",
    login: "Login", signup: "Sign Up", logout: "Log Out",
    email: "Email", password: "Password", name: "Name", confirmPw: "Confirm Password",
    noAccount: "No account yet?", hasAccount: "Already have an account?",
    fillAll: "Please fill in all fields.",
    pwMismatch: "Passwords do not match.",
    pwTooShort: "Password must be at least 6 characters.",
    nav0: "Overview", nav1: "Entry", nav2: "Stations", nav3: "Tracking", nav4: "Settings",
    territory: "Territory North",
    hint1: "After 10 visits the calculation is individually adapted.",
    hint2: "🌬 Add wind analysis and improve forecasting — from €12 one-time.",
    windBannerBtn: "🌬 Unlock Wind Analysis — €12 one-time",
    lastVisit: "Last visit",
    activityTonight: "Activity tonight",
    upcomingNights: "UPCOMING NIGHTS",
    windSection: "💨 WIND & VISIT PROBABILITY",
    last14: "LAST 14 NIGHTS",
    analysis: "ANALYSIS",
    timeSlots: "🕐 Time slots",
    weekdays: "📅 Weekdays",
    lastEntries: "RECENT ENTRIES",
    date: "DATE", time: "TIME", count: "CNT",
    baited: "🌽 baited",
    visit: "Visit", nightDate: "Visit (night)", baitedDay: "Baited (day)",
    addEntry: "Add Entry",
    visitMode: "🐗 Visit", baitMode: "🌽 Baiting",
    repeatLast: "🔄 Repeat last entry",
    territory_label: "Territory", station_label: "Station",
    entries_label: "ENTRIES",
    from: "FROM", to: "TO", addRow: "+ Add row",
    baitedStations: "STATIONS BAITED", today: "Today",
    save: "Save",
    liveTracking: "📍 Live Tracking",
    live: "Live", paused: "Paused",
    stations_panel: "STATIONS",
    legend: "LEGEND", highActivity: "High Activity", medActivity: "Medium Activity", lowActivity: "Low",
    boarLive: "Boar (live)",
    settings: "Settings",
    accountItem: "Account", languageItem: "Language",
    csvItem: "CSV Import", supportItem: "Support", aboutItem: "About Wildlytics",
    windUnlock: "Unlock Wind Analysis", windSub: "One-time purchase — no subscription",
    windFeatures: ["✓ Wind influence in forecast", "✓ Wind direction analysis", "✓ More than 2 stations"],
    windBtn: "Unlock for €12",
    accountTitle: "Account", editName: "Name", editEmail: "Email",
    changePwTitle: "Change Password", currentPw: "Current Password", newPw: "New Password", confirmNewPw: "Confirm New Password",
    saveChanges: "Save Changes", pwUpdated: "Password updated successfully",
    languageTitle: "Select Language",
    csvTitle: "Import CSV",
    csvDesc: "Upload a CSV file to import historical visit data.",
    csvFormat: "Expected format: Date, From, To, Count",
    selectFile: "Select File",
    csvSuccess: "File imported successfully!",
    supportTitle: "Support",
    supportDesc: "Have a question or issue? Send us a message.",
    subject: "Subject", message: "Message", send: "Send Message",
    supportSent: "Message sent! We'll get back to you soon.",
    faq: "FAQ",
    faqItems: [
      ["How does the forecast work?", "The app analyses historical visit data and weather conditions to calculate activity probability."],
      ["How do I add a new station?", "Go to Overview and tap the +🐗 button in the top right."],
      ["Can I export data?", "Yes, in the detail view of a station there is a CSV export option."],
    ],
    aboutTitle: "About Wildlytics",
    aboutDesc: "Wildlytics helps hunters analyse wild boar stations and predict the best hunting time.",
    version: "Version 2.2",
    developer: "Developer", legal: "Privacy & Legal",
    licenses: "Open Source Licenses",
    back: "Back",
    editPhoto: "Change photo",
    saveSuccess: "successfully",
    windActive: "Wind analysis activated!",
    thanksPurchase: "Thank you for your purchase.",
    oneTimePayment: "One-time payment · No subscription · Active immediately",
    format: "FORMAT",
    madeWith: "Made with 🐗 for hunters everywhere",
    dateHeader: "DATE",
    datePlaceholder: "DD.MM.",
    timePlaceholder: "HH:MM",
    today_label: "Date",
    lastSeen: "Last visit",
    baitedShort: "Baited",
    beforeDays: "{n} d. ago",
    visits36m: "Visits (36M)",
    // Auth additions
    forgotPw: "Forgot password?",
    resetPw: "Reset Password",
    resetLinkSent: "Reset link sent!",
    googleLogin: "Sign in with Google",
    phoneLogin: "Sign in with Phone OTP",
    phonePlaceholder: "Phone number (e.g. +1...)",
    otpPlaceholder: "6-digit code",
    verifyOtp: "Verify Code",
    sendOtp: "Send OTP",
    backToLogin: "Back to Login",
    orDivider: "OR",
  },
};

// ─── LANGUAGE CONTEXT ─────────────────────────────────────────────────────────
const LangCtx = createContext({ lang: "de", t: k => LANGS.de[k] });
const useLang = () => useContext(LangCtx);

// ─── SHARED UI ────────────────────────────────────────────────────────────────
const inputStyle = (extra = {}) => ({
  width: "100%", background: C.surface, border: `1px solid ${C.border}`,
  borderRadius: 12, padding: "14px 16px", color: C.text, fontSize: 15,
  outline: "none", boxSizing: "border-box", ...extra,
});

function FieldLabel({ label }) {
  return <div style={{ color: C.text2, fontSize: 12, marginBottom: 6, fontWeight: 500 }}>{label}</div>;
}

function ScreenHeader({ title, onBack }) {
  const { t } = useLang();
  return (
    <div style={{ display: "flex", alignItems: "center", padding: "16px 16px 10px", gap: 8, borderBottom: `1px solid ${C.border}` }}>
      {onBack && (
        <button onClick={onBack} style={{ background: "none", border: "none", cursor: "pointer", padding: "0 8px 0 0", display: "flex", alignItems: "center" }}>
          <span style={{ color: C.text2, fontSize: 28, lineHeight: 1 }}>‹</span>
        </button>
      )}
      <span style={{ color: C.text, fontSize: 17, fontWeight: 700, flex: 1 }}>{title}</span>
    </div>
  );
}

function SettingsRow({ icon, label, sub, onPress, danger }) {
  return (
    <div onClick={onPress}
      style={{ display: "flex", alignItems: "center", padding: "16px 20px", borderBottom: `1px solid ${C.border}`, cursor: "pointer", userSelect: "none" }}>
      <span style={{ fontSize: 20, marginRight: 14, width: 24, textAlign: "center" }}>{icon}</span>
      <span style={{ color: danger ? C.red : C.text, fontSize: 15, flex: 1 }}>{label}</span>
      {sub && <span style={{ color: C.text2, fontSize: 13, marginRight: 8 }}>{sub}</span>}
      {!danger && <span style={{ color: C.textMuted, fontSize: 18 }}>›</span>}
    </div>
  );
}

function AmpelDot({ ampel, size = 8 }) {
  const col = ampel === "HIGH" ? C.greenHigh : ampel === "MED" ? C.yellow : C.red;
  return <div style={{ width: size, height: size, borderRadius: size / 2, background: col, flexShrink: 0 }} />;
}

function WeatherBar() {
  return (
    <div style={{ background: C.weatherBar, padding: "8px 20px", display: "flex", gap: 18, alignItems: "center", overflowX: "auto" }}>
      {[["🌡", "8°C"], ["💧", "2mm"], ["🌙", "🌖"], ["🌬", "SW"]].map(([icon, val], i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 4, whiteSpace: "nowrap" }}>
          <span style={{ fontSize: 13 }}>{icon}</span>
          <span style={{ color: C.text2, fontSize: 13 }}>{val}</span>
        </div>
      ))}
    </div>
  );
}

function StationCard({ name, night, prob, wind, lastVisit, ampel, onClick }) {
  const { t } = useLang();
  const col = ampel === "HIGH" ? C.greenHigh : ampel === "MED" ? C.yellow : C.red;
  return (
    <div onClick={onClick} style={{ margin: "0 16px 10px", background: C.card, borderRadius: 14, padding: "14px 16px", border: `1px solid ${C.border}`, cursor: "pointer", active: { opacity: 0.8 } }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <AmpelDot ampel={ampel} size={10} />
        <span style={{ color: C.text, fontSize: 15, fontWeight: 600, flex: 1 }}>{name}</span>
        <span style={{ color: col, fontSize: 22, fontWeight: 700 }}>{prob}%</span>
      </div>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        <span style={{ color: C.text2, fontSize: 12 }}>🌙 {night}</span>
        {wind && <span style={{ color: C.text2, fontSize: 12 }}>🌬 {wind}</span>}
        <span style={{ color: C.text2, fontSize: 12 }}>{t("lastVisit")}: {lastVisit}</span>
      </div>
    </div>
  );
}

function Hint({ text }) {
  return (
    <div style={{ margin: "0 16px 10px", background: C.adBg, borderRadius: 10, padding: "8px 12px", border: `1px solid ${C.border}` }}>
      <span style={{ color: C.text2, fontSize: 12 }}>{text}</span>
    </div>
  );
}

function Nav({ active, onTap }) {
  const { t } = useLang();
  const items = [
    { icon: "🗺", key: "nav0" }, { icon: "✏️", key: "nav1" }, { icon: "🐗", key: "nav2" },
    { icon: "📍", key: "nav3" }, { icon: "⚙️", key: "nav4" },
  ];
  return (
    <div style={{ display: "flex", background: C.card, borderTop: `1px solid ${C.border}` }}>
      {items.map((it, i) => (
        <button key={i} onClick={() => onTap(i)}
          style={{ flex: 1, background: "none", border: "none", padding: "10px 2px 8px", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
          <span style={{ fontSize: 22 }}>{it.icon}</span>
          <span style={{ fontSize: 10, color: active === i ? C.navActive : C.navOff, fontWeight: active === i ? 700 : 400 }}>{t(it.key)}</span>
        </button>
      ))}
    </div>
  );
}

// ─── AUTH SCREENS ─────────────────────────────────────────────────────────────
function LoginScreen({ onLogin, onGoSignup, onGoForgot, onGoPhone }) {
  const { t } = useLang();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handle = async () => {
    if (!email || !password) { setError(t("fillAll")); return; }
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      onLogin({ email: result.user.email, name: result.user.displayName || email.split("@")[0] });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      onLogin({ email: result.user.email, name: result.user.displayName });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 28px", overflowY: "auto" }}>
      <div style={{ textAlign: "center", marginBottom: 30 }}>
        <div style={{ fontSize: 56, marginBottom: 10 }}>🐗</div>
        <div style={{ color: C.text, fontSize: 28, fontWeight: 800, letterSpacing: -0.5 }}>{t("appName")}</div>
        <div style={{ color: C.text2, fontSize: 13, marginTop: 6 }}>{t("tagline")}</div>
      </div>
      
      {error && <div style={{ background: "#2a1010", border: `1px solid ${C.red}`, borderRadius: 10, padding: "10px 14px", marginBottom: 14 }}>
        <span style={{ color: C.red, fontSize: 13 }}>{error}</span>
      </div>}

      <div style={{ marginBottom: 16 }}>
        <FieldLabel label={t("email")} />
        <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="name@example.com" style={inputStyle()} />
      </div>
      <div style={{ marginBottom: 20 }}>
        <FieldLabel label={t("password")} />
        <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="••••••••" style={inputStyle()} />
        <div style={{ textAlign: "right", marginTop: 8 }}>
          <span onClick={onGoForgot} style={{ color: C.text2, fontSize: 12, cursor: "pointer" }}>{t("forgotPw")}</span>
        </div>
      </div>
      
      <button onClick={handle}
        style={{ width: "100%", padding: "16px", borderRadius: 14, background: `linear-gradient(135deg, ${C.green}, ${C.greenHigh})`, border: "none", color: "#fff", fontSize: 16, fontWeight: 700, cursor: "pointer", marginBottom: 20 }}>
        {t("login")}
      </button>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <div style={{ flex: 1, height: 1, background: C.border }} />
        <span style={{ color: C.textMuted, fontSize: 11, fontWeight: 600 }}>{t("orDivider")}</span>
        <div style={{ flex: 1, height: 1, background: C.border }} />
      </div>

      <button onClick={handleGoogle}
        style={{ width: "100%", padding: "14px", borderRadius: 14, background: C.card, border: `1px solid ${C.border}`, color: C.text, fontSize: 15, fontWeight: 600, cursor: "pointer", marginBottom: 12, display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
        <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="G" style={{ width: 18 }} />
        {t("googleLogin")}
      </button>

      <button onClick={onGoPhone}
        style={{ width: "100%", padding: "14px", borderRadius: 14, background: C.card, border: `1px solid ${C.border}`, color: C.text, fontSize: 15, fontWeight: 600, cursor: "pointer", marginBottom: 24, display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
        <span style={{ fontSize: 16 }}>📱</span>
        {t("phoneLogin")}
      </button>

      <div style={{ textAlign: "center", paddingBottom: 20 }}>
        <span style={{ color: C.text2, fontSize: 14 }}>{t("noAccount")} </span>
        <span onClick={onGoSignup} style={{ color: C.greenBright, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>{t("signup")}</span>
      </div>
    </div>
  );
}

function SignupScreen({ onSignup, onGoLogin }) {
  const { t } = useLang();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [error, setError] = useState("");

  const handle = async () => {
    if (!name || !email || !pw || !pw2) { setError(t("fillAll")); return; }
    if (pw !== pw2) { setError(t("pwMismatch")); return; }
    if (pw.length < 6) { setError(t("pwTooShort")); return; }
    try {
      const result = await createUserWithEmailAndPassword(auth, email, pw);
      // Update display name
      if (result.user) {
        await updateProfile(result.user, { displayName: name });
      }
      onSignup({ name, email: result.user.email });
    } catch (err) {
      setError(err.message);
    }
  };

  const F = (label, val, set, type = "text", ph = "") => (
    <div style={{ marginBottom: 16 }}>
      <FieldLabel label={label} />
      <input value={val} onChange={e => set(e.target.value)} type={type} placeholder={ph} style={inputStyle()} />
    </div>
  );

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 28px", overflowY: "auto" }}>
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <div style={{ fontSize: 46, marginBottom: 8 }}>🐗</div>
        <div style={{ color: C.text, fontSize: 24, fontWeight: 800 }}>{t("signup")}</div>
        <div style={{ color: C.text2, fontSize: 13, marginTop: 4 }}>{t("appName")} beitreten</div>
      </div>
      {error && <div style={{ background: "#2a1010", border: `1px solid ${C.red}`, borderRadius: 10, padding: "10px 14px", marginBottom: 14 }}>
        <span style={{ color: C.red, fontSize: 13 }}>{error}</span>
      </div>}
      {F(t("name"), name, setName, "text", "Max Mustermann")}
      {F(t("email"), email, setEmail, "email", "name@example.com")}
      {F(t("password"), pw, setPw, "password", "••••••••")}
      {F(t("confirmPw"), pw2, setPw2, "password", "••••••••")}
      <button onClick={handle}
        style={{ width: "100%", padding: "16px", borderRadius: 14, background: `linear-gradient(135deg, ${C.green}, ${C.greenHigh})`, border: "none", color: "#fff", fontSize: 16, fontWeight: 700, cursor: "pointer", marginBottom: 20 }}>
        {t("signup")}
      </button>
      <div style={{ textAlign: "center", paddingBottom: 24 }}>
        <span style={{ color: C.text2, fontSize: 14 }}>{t("hasAccount")} </span>
        <span onClick={onGoLogin} style={{ color: C.greenBright, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>{t("login")}</span>
      </div>
    </div>
  );
}

function ForgotPasswordScreen({ onBack }) {
  const { t } = useLang();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleReset = async () => {
    if (!email) { setError(t("fillAll")); return; }
    try {
      await sendPasswordResetEmail(auth, email);
      setSent(true);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 28px" }}>
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <div style={{ fontSize: 46, marginBottom: 8 }}>🔑</div>
        <div style={{ color: C.text, fontSize: 24, fontWeight: 800 }}>{t("resetPw")}</div>
      </div>
      
      {sent ? (
        <div style={{ background: "#0d2a10", border: `1px solid ${C.greenHigh}`, borderRadius: 10, padding: "16px", textAlign: "center" }}>
          <div style={{ color: C.greenHigh, fontSize: 15, fontWeight: 600 }}>{t("resetLinkSent")}</div>
          <button onClick={onBack} style={{ marginTop: 20, background: "none", border: "none", color: C.greenBright, fontWeight: 600, cursor: "pointer" }}>
            {t("backToLogin")}
          </button>
        </div>
      ) : (
        <>
          {error && <div style={{ background: "#2a1010", border: `1px solid ${C.red}`, borderRadius: 10, padding: "10px 14px", marginBottom: 14 }}>
            <span style={{ color: C.red, fontSize: 13 }}>{error}</span>
          </div>}
          <div style={{ marginBottom: 20 }}>
            <FieldLabel label={t("email")} />
            <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="name@example.com" style={inputStyle()} />
          </div>
          <button onClick={handleReset}
            style={{ width: "100%", padding: "16px", borderRadius: 14, background: `linear-gradient(135deg, ${C.green}, ${C.greenHigh})`, border: "none", color: "#fff", fontSize: 16, fontWeight: 700, cursor: "pointer", marginBottom: 20 }}>
            {t("sendOtp")}
          </button>
          <div style={{ textAlign: "center" }}>
            <span onClick={onBack} style={{ color: C.text2, fontSize: 14, cursor: "pointer" }}>{t("backToLogin")}</span>
          </div>
        </>
      )}
    </div>
  );
}

function MobileLoginScreen({ onLogin, onBack }) {
  const { t } = useLang();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1); // 1: phone, 2: otp
  const [error, setError] = useState("");
  const [confirmResult, setConfirmResult] = useState(null);

  useEffect(() => {
    window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
      'size': 'invisible'
    });
  }, []);

  const handleSendOtp = async () => {
    if (!phoneNumber) { setError(t("fillAll")); return; }
    try {
      const confirmation = await signInWithPhoneNumber(auth, phoneNumber, window.recaptchaVerifier);
      setConfirmResult(confirmation);
      setStep(2);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) { setError(t("fillAll")); return; }
    try {
      const result = await confirmResult.confirm(otp);
      onLogin({ email: result.user.phoneNumber, name: "User" });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 28px" }}>
      <div id="recaptcha-container"></div>
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <div style={{ fontSize: 46, marginBottom: 8 }}>📱</div>
        <div style={{ color: C.text, fontSize: 24, fontWeight: 800 }}>{t("phoneLogin")}</div>
      </div>

      {error && <div style={{ background: "#2a1010", border: `1px solid ${C.red}`, borderRadius: 10, padding: "10px 14px", marginBottom: 14 }}>
        <span style={{ color: C.red, fontSize: 13 }}>{error}</span>
      </div>}

      {step === 1 ? (
        <>
          <div style={{ marginBottom: 20 }}>
            <FieldLabel label={t("phonePlaceholder")} />
            <input value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} type="tel" placeholder="+49123456789" style={inputStyle()} />
          </div>
          <button onClick={handleSendOtp}
            style={{ width: "100%", padding: "16px", borderRadius: 14, background: `linear-gradient(135deg, ${C.green}, ${C.greenHigh})`, border: "none", color: "#fff", fontSize: 16, fontWeight: 700, cursor: "pointer", marginBottom: 20 }}>
            {t("sendOtp")}
          </button>
        </>
      ) : (
        <>
          <div style={{ marginBottom: 20 }}>
            <FieldLabel label={t("otpPlaceholder")} />
            <input value={otp} onChange={e => setOtp(e.target.value)} type="text" maxLength={6} placeholder="123456" style={{ ...inputStyle(), textAlign: "center", letterSpacing: 8, fontSize: 24 }} />
          </div>
          <button onClick={handleVerifyOtp}
            style={{ width: "100%", padding: "16px", borderRadius: 14, background: `linear-gradient(135deg, ${C.green}, ${C.greenHigh})`, border: "none", color: "#fff", fontSize: 16, fontWeight: 700, cursor: "pointer", marginBottom: 20 }}>
            {t("verifyOtp")}
          </button>
        </>
      )}
      
      <div style={{ textAlign: "center" }}>
        <span onClick={onBack} style={{ color: C.text2, fontSize: 14, cursor: "pointer" }}>{t("backToLogin")}</span>
      </div>
    </div>
  );
}

// ─── OVERVIEW ─────────────────────────────────────────────────────────────────
function OverviewScreen({ onDetail }) {
  const { t } = useLang();
  return (
    <div style={{ flex: 1, overflowY: "auto" }}>
      <div style={{ padding: "16px 16px 10px", display: "flex", alignItems: "center", gap: 10 }}>
        <img src={LOGO_B64} alt="Logo" style={{ height: 38, objectFit: "contain" }} onError={e => { e.target.style.display = "none"; }} />
        <span style={{ color: C.text, fontSize: 17, fontWeight: 700, flex: 1 }}>{t("territory")}</span>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: C.card, border: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 14 }}>+🗺</div>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: C.card, border: `1px solid ${C.green}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 14 }}>+🐗</div>
        </div>
      </div>
      <WeatherBar />
      <div style={{ height: 10 }} />
      <Hint text={t("hint1")} />
      <StationCard name="Kirrung am Hochsitz" night="26/27.3." prob={42} wind="SW ↗" lastVisit="26/27.3." ampel="HIGH" onClick={onDetail} />
      <StationCard name="Lichtung am Waldrand" night="26/27.3." prob={34} lastVisit="24/27.3." ampel="MED" onClick={onDetail} />
      <Hint text={t("hint2")} />
      <StationCard name="Fütterung a.d. Schneise" night="26/27.3." prob={28} lastVisit="20/27.3." ampel="MED" onClick={onDetail} />
      <StationCard name="Kirrung am Waldweg" night="26/27.3." prob={18} lastVisit="22/27.3." ampel="LOW" onClick={onDetail} />
      <div style={{ margin: "6px 16px 16px", background: C.pro, borderRadius: 12, padding: "13px 16px", border: `1px solid ${C.greenHigh}`, cursor: "pointer" }}>
        <div style={{ color: C.text, fontSize: 14, fontWeight: 600 }}>{t("windBannerBtn")}</div>
      </div>
    </div>
  );
}

// ─── DETAIL ───────────────────────────────────────────────────────────────────
function DetailScreen({ onBack }) {
  const { t } = useLang();
  const [showMenu, setShowMenu] = useState(false);

  const forecast = [
    { night: "Di 26./27.3.", prob: 42, wind: "SW", temp: "8°", rain: "2mm", moon: "🌖", ampel: "HIGH" },
    { night: "Mi 27./28.3.", prob: 38, wind: "W",  temp: "6°", rain: null,  moon: "🌖", ampel: "MED" },
    { night: "Do 28./29.3.", prob: 52, wind: "SW", temp: "9°", rain: "5mm", moon: "🌗", ampel: "HIGH" },
    { night: "Fr 29./30.3.", prob: 66, wind: "NW", temp: "7°", rain: null,  moon: "🌗", ampel: "HIGH" },
  ];
  const windLR = [
    { dir: "O", val: 4.1, desc: "4× häufiger als normal!" },
    { dir: "S", val: 1.1, desc: "Leicht häufiger" },
    { dir: "N", val: 0.8, desc: "20% seltener" },
    { dir: "W", val: 0.5, desc: "Halb so oft" },
  ];
  const maxLR = Math.max(...windLR.map(w => w.val));
  const lrColor = v => v > 1.5 ? C.windHot : v > 1.1 ? C.windGood : v > 0.9 ? C.windNeutral : C.windCold;
  const lrIcon  = v => v > 1.5 ? " 🔥" : v < 0.9 ? " ❄️" : "";
  const last14 = [1,0,1,1,0,0,1,0,0,1,1,0,1,0];
  const baits  = [false,true,false,false,false,true,false,false,false,false,false,true,false];
  const wdays  = [{ d:"Mo",v:4},{ d:"Di",v:6},{ d:"Mi",v:3},{ d:"Do",v:5},{ d:"Fr",v:8},{ d:"Sa",v:7},{ d:"So",v:2}];
  const maxW   = Math.max(...wdays.map(w => w.v));
  const slots  = [{label:"18–23h",pct:40,val:14},{label:"23–01h",pct:27,val:9},{label:"01–03h",pct:20,val:7},{label:"03–06h",pct:13,val:5}];
  const [history, setHistory] = useState([
    { type:"v", date:"26./27.03. (Mi/Do)", time:"21:30–23:00", count:2 },
    { type:"b", date:"26.03. (Mi)" },
    { type:"v", date:"24./25.03. (Mo/Di)", time:"22:15–23:45", count:1 },
    { type:"v", date:"23./24.03. (So/Mo)", time:"20:00–21:30", count:3 },
    { type:"b", date:"19.03. (Mi)" },
    { type:"v", date:"18./19.03. (Di/Mi)", time:"22:00–23:30", count:2 },
  ]);

  const menuItems = ["📤 Teilen", "📊 CSV Export", "✏️ Bearbeiten", "🗑 Löschen"];

  return (
    <div style={{ flex: 1, overflowY: "auto" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", padding: "14px 16px 8px", position: "relative" }}>
        <button onClick={onBack} style={{ background: "none", border: "none", cursor: "pointer", padding: "0 10px 0 0", display: "flex", alignItems: "center" }}>
          <span style={{ color: C.text2, fontSize: 28, lineHeight: 1 }}>‹</span>
        </button>
        <span style={{ color: C.text, fontSize: 16, fontWeight: 700, flex: 1 }}>Kirrung am Hochsitz</span>
        <span onClick={() => setShowMenu(!showMenu)} style={{ color: C.text2, fontSize: 24, cursor: "pointer", padding: "0 4px" }}>⋯</span>
        {showMenu && (
          <div style={{ position: "absolute", right: 16, top: 48, background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 6, zIndex: 20, width: 190, boxShadow: "0 8px 32px #0008" }}>
            {menuItems.map((item, i) => (
              <div key={i} onClick={() => setShowMenu(false)}
                style={{ padding: "12px 14px", color: i === 3 ? C.red : C.text, fontSize: 14, cursor: "pointer", borderRadius: 8 }}>{item}</div>
            ))}
          </div>
        )}
      </div>

      {/* Forecast percentage */}
      <div style={{ textAlign: "center", padding: "8px 16px 4px" }}>
        <div style={{ color: C.greenHigh, fontSize: 60, fontWeight: 800, lineHeight: 1 }}>42%</div>
        <div style={{ color: C.text2, fontSize: 13, marginTop: 5 }}>{t("activityTonight")}</div>
      </div>

      {/* Status row */}
      <div style={{ display: "flex", justifyContent: "center", gap: 28, padding: "12px 16px", borderBottom: `1px solid ${C.border}` }}>
        {[[t("lastSeen"),"26./27.03."], [t("baitedShort"), t("beforeDays").replace("{n}", "3") + " ✓"], [t("visits36m"),"35"]].map(([lbl, val], i) => (
          <div key={i} style={{ textAlign: "center" }}>
            <div style={{ color: C.text2, fontSize: 10 }}>{lbl}</div>
            <div style={{ color: i === 1 ? C.greenHigh : C.text, fontSize: 13, fontWeight: 600 }}>{val}</div>
          </div>
        ))}
      </div>

      {/* Upcoming nights */}
      <div style={{ padding: "12px 16px 8px" }}>
        <div style={{ color: C.text2, fontSize: 11, fontWeight: 600, marginBottom: 8, letterSpacing: 0.6 }}>{t("upcomingNights")}</div>
        {forecast.map((f, i) => {
          const col = f.ampel === "HIGH" ? C.greenHigh : f.ampel === "MED" ? C.yellow : C.red;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", padding: "8px 0", borderBottom: i < 3 ? `1px solid ${C.border}` : "none", gap: 8 }}>
              <div style={{ width: 100, color: C.text2, fontSize: 12 }}>{f.night}</div>
              <AmpelDot ampel={f.ampel} />
              <div style={{ color: col, fontSize: 18, fontWeight: 700, width: 44 }}>{f.prob}%</div>
              <div style={{ flex: 1, display: "flex", gap: 8, justifyContent: "flex-end", alignItems: "center", flexWrap: "wrap" }}>
                <span style={{ color: C.text2, fontSize: 11 }}>🌬{f.wind}</span>
                <span style={{ color: C.textMuted, fontSize: 11 }}>{f.temp}</span>
                {f.rain && <span style={{ color: "#64b5f6", fontSize: 11 }}>🌧{f.rain}</span>}
                <span style={{ fontSize: 13 }}>{f.moon}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Wind LR */}
      <div style={{ padding: "12px 16px 8px" }}>
        <div style={{ color: C.text2, fontSize: 11, fontWeight: 600, marginBottom: 8, letterSpacing: 0.6 }}>{t("windSection")}</div>
        <div style={{ background: C.card, borderRadius: 12, padding: "12px 14px", border: `1px solid ${C.border}` }}>
          {windLR.map((w, i) => {
            const col = lrColor(w.val);
            return (
              <div key={i} style={{ marginBottom: i < windLR.length - 1 ? 10 : 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 32, color: C.text, fontSize: 12, fontWeight: 700 }}>{w.dir}</div>
                  <div style={{ flex: 1, height: 12, background: "#1a2332", borderRadius: 6, overflow: "hidden" }}>
                    <div style={{ width: `${Math.max((w.val / maxLR) * 100, 4)}%`, height: "100%", background: col, borderRadius: 6 }} />
                  </div>
                  <div style={{ width: 54, color: col, fontSize: 13, fontWeight: 700, textAlign: "right" }}>{w.val}×{lrIcon(w.val)}</div>
                </div>
                <div style={{ marginLeft: 40, color: C.textMuted, fontSize: 10, marginTop: 2 }}>{w.desc}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Last 14 nights */}
      <div style={{ padding: "12px 16px 8px" }}>
        <div style={{ color: C.text2, fontSize: 11, fontWeight: 600, marginBottom: 8, letterSpacing: 0.6 }}>{t("last14")}</div>
        <div style={{ display: "flex", alignItems: "flex-end", flexWrap: "wrap", gap: 2 }}>
          {last14.map((v, i) => (
            <div key={i} style={{ display: "flex", alignItems: "flex-end" }}>
              {i > 0 && baits[i-1]
                ? <div style={{ width: 10, display: "flex", flexDirection: "column", alignItems: "center", height: 28 }}><span style={{ color: C.red, fontSize: 9, marginTop: "auto" }}>✚</span></div>
                : i > 0 ? <div style={{ width: 3 }} /> : null}
              <div style={{ width: 24, height: 28, borderRadius: 5, background: v ? C.greenHigh : "#1a2332", border: `1px solid ${v ? C.green : C.border}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {v ? <span style={{ fontSize: 9 }}>🐗</span> : null}
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 14, marginTop: 6 }}>
          <span style={{ color: C.textMuted, fontSize: 10 }}>🐗 = {t("nightDate")}</span>
          <span style={{ color: C.textMuted, fontSize: 10 }}><span style={{ color: C.red }}>✚</span> = {t("baitedDay")}</span>
        </div>
      </div>

      {/* Analysis */}
      <div style={{ padding: "12px 16px 8px" }}>
        <div style={{ color: C.text2, fontSize: 11, fontWeight: 600, marginBottom: 8, letterSpacing: 0.6 }}>{t("analysis")}</div>
        <div style={{ background: C.card, borderRadius: 12, padding: "12px 14px", marginBottom: 8, border: `1px solid ${C.border}` }}>
          <div style={{ color: C.text2, fontSize: 10, marginBottom: 8 }}>{t("timeSlots")}</div>
          <div style={{ display: "flex", gap: 6 }}>
            {slots.map((s, i) => (
              <div key={i} style={{ flex: 1, textAlign: "center" }}>
                <div style={{ height: 52, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
                  <div style={{ width: "75%", background: `hsl(${90-i*15},50%,${35+s.pct*0.4}%)`, borderRadius: "4px 4px 0 0", height: `${s.pct*1.1}%` }} />
                </div>
                <div style={{ color: C.text, fontSize: 11, fontWeight: 600, marginTop: 3 }}>{s.val}×</div>
                <div style={{ color: C.textMuted, fontSize: 9 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ background: C.card, borderRadius: 12, padding: "12px 14px", border: `1px solid ${C.border}` }}>
          <div style={{ color: C.text2, fontSize: 10, marginBottom: 8 }}>{t("weekdays")}</div>
          <div style={{ display: "flex", gap: 4 }}>
            {wdays.map((w, i) => (
              <div key={i} style={{ flex: 1, textAlign: "center" }}>
                <div style={{ height: 40, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
                  <div style={{ width: "65%", background: C.green, borderRadius: "3px 3px 0 0", height: `${(w.v/maxW)*100}%`, opacity: 0.5+(w.v/maxW)*0.5 }} />
                </div>
                <div style={{ color: C.text2, fontSize: 10, marginTop: 2 }}>{w.d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Last entries */}
      <div style={{ padding: "12px 16px 8px" }}>
        <div style={{ color: C.text2, fontSize: 11, fontWeight: 600, marginBottom: 8, letterSpacing: 0.6 }}>{t("lastEntries")}</div>
        <div style={{ background: C.card, borderRadius: 12, border: `1px solid ${C.border}`, overflow: "hidden" }}>
          <div style={{ display: "flex", padding: "7px 12px", background: C.surface, borderBottom: `1px solid ${C.border}` }}>
            <div style={{ flex: 3, color: C.textMuted, fontSize: 10, fontWeight: 600 }}>{t("date")}</div>
            <div style={{ flex: 2, color: C.textMuted, fontSize: 10, fontWeight: 600 }}>{t("time")}</div>
            <div style={{ width: 34, color: C.textMuted, fontSize: 10, fontWeight: 600, textAlign: "center" }}>{t("count")}</div>
            <div style={{ width: 26 }} />
          </div>
          {history.map((h, i) => (
            <div key={i} style={{ display: "flex", padding: "10px 12px", borderBottom: i < history.length-1 ? `1px solid ${C.border}` : "none", alignItems: "center" }}>
              <div style={{ flex: 3, color: h.type === "b" ? C.yellow : C.text, fontSize: 12 }}>{h.date}</div>
              {h.type === "v" ? (
                <>
                  <div style={{ flex: 2, color: C.text2, fontSize: 12 }}>{h.time}</div>
                  <div style={{ width: 34, color: C.text, fontSize: 12, fontWeight: 600, textAlign: "center" }}>{h.count}×</div>
                </>
              ) : (
                <>
                  <div style={{ flex: 2, color: C.yellow, fontSize: 12, fontStyle: "italic" }}>{t("baited")}</div>
                  <div style={{ width: 34 }} />
                </>
              )}
              <div style={{ width: 26, textAlign: "center" }}>
                <span onClick={() => setHistory(history.filter((_,j) => j !== i))} style={{ color: C.red, fontSize: 18, cursor: "pointer", opacity: 0.7 }}>×</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ height: 20 }} />
    </div>
  );
}

// ─── ENTRY ────────────────────────────────────────────────────────────────────
function EntryScreen() {
  const { t } = useLang();
  const [mode, setMode] = useState("visit");
  const [entries, setEntries] = useState([{ date:"", von:"", bis:"", count:1 }]);
  const [baitStations, setBaitStations] = useState([true, false, true, false]);
  const stationNames = ["Kirrung am Hochsitz", "Lichtung am Waldrand", "Fütterung a.d. Schneise", "Kirrung am Waldweg"];

  const iStyle = { background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 6px", color: C.text, fontSize: 13, width: "100%", outline: "none", boxSizing: "border-box" };

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "0 16px" }}>
      <div style={{ textAlign: "center", padding: "16px 0 14px", color: C.text, fontSize: 17, fontWeight: 700 }}>{t("addEntry")}</div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {[["visit", t("visitMode")], ["bait", t("baitMode")]].map(([m, label]) => (
          <button key={m} onClick={() => setMode(m)}
            style={{ flex: 1, padding: "12px", borderRadius: 12, border: `1px solid ${mode === m ? C.green : C.border}`, background: mode === m ? C.card : "transparent", color: mode === m ? C.text : C.text2, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>{label}</button>
        ))}
      </div>

      {mode === "visit" ? (
        <>
          <div style={{ background: C.card, borderRadius: 12, padding: "12px 16px", marginBottom: 16, border: `1px solid ${C.green}`, cursor: "pointer", textAlign: "center" }}>
            <div style={{ color: C.greenBright, fontSize: 13, fontWeight: 600 }}>{t("repeatLast")}</div>
            <div style={{ color: C.text2, fontSize: 11, marginTop: 3 }}>Hochsitz · 2× · 21:30–23:00</div>
          </div>
          {[{ label: t("territory_label"), val: t("territory") }, { label: t("station_label"), val: "Kirrung am Hochsitz" }].map((f, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: `1px solid ${C.border}` }}>
              <span style={{ color: C.text2, fontSize: 14 }}>{f.label}</span>
              <span style={{ color: C.text, fontSize: 14 }}>{f.val} ›</span>
            </div>
          ))}
          <div style={{ marginTop: 16 }}>
            <div style={{ color: C.text2, fontSize: 11, fontWeight: 600, marginBottom: 10, letterSpacing: 0.6 }}>{t("entries_label")}</div>
            <div style={{ background: C.card, borderRadius: 12, border: `1px solid ${C.border}`, overflow: "hidden" }}>
              <div style={{ display: "flex", padding: "7px 8px", background: C.surface, borderBottom: `1px solid ${C.border}`, gap: 4 }}>
                {[t("dateHeader"), t("from"), t("to"), t("count"), ""].map((h, i) => (
                  <div key={i} style={{ flex: i < 3 ? 2 : i === 3 ? 1 : "none", width: i === 4 ? 24 : undefined, color: C.textMuted, fontSize: 10, fontWeight: 600 }}>{h}</div>
                ))}
              </div>
              {entries.map((_, i) => (
                <div key={i} style={{ display: "flex", padding: "7px 8px", borderBottom: `1px solid ${C.border}`, alignItems: "center", gap: 4 }}>
                  <div style={{ flex: 2 }}><input placeholder={t("datePlaceholder")} style={iStyle} /></div>
                  <div style={{ flex: 2 }}><input placeholder={t("timePlaceholder")} style={iStyle} /></div>
                  <div style={{ flex: 2 }}><input placeholder={t("timePlaceholder")} style={iStyle} /></div>
                  <div style={{ flex: 1 }}><input defaultValue={1} style={{ ...iStyle, textAlign: "center" }} /></div>
                  <div style={{ width: 24, textAlign: "center" }}>
                    {entries.length > 1 && <span onClick={() => setEntries(entries.filter((_,j) => j !== i))} style={{ color: C.red, fontSize: 18, cursor: "pointer" }}>×</span>}
                  </div>
                </div>
              ))}
            </div>
            <div onClick={() => setEntries([...entries, {}])} style={{ padding: "12px 0", textAlign: "center", cursor: "pointer" }}>
              <span style={{ color: C.greenBright, fontSize: 13 }}>{t("addRow")}</span>
            </div>
          </div>
        </>
      ) : (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: `1px solid ${C.border}` }}>
            <span style={{ color: C.text2, fontSize: 14 }}>{t("today_label")}</span>
            <span style={{ color: C.text, fontSize: 14 }}>{t("today")}, 02.04.2026 ›</span>
          </div>
          <div style={{ marginTop: 16 }}>
            <div style={{ color: C.text2, fontSize: 11, fontWeight: 600, marginBottom: 10, letterSpacing: 0.6 }}>{t("baitedStations")}</div>
            {stationNames.map((name, i) => (
              <div key={i} onClick={() => { const n = [...baitStations]; n[i] = !n[i]; setBaitStations(n); }}
                style={{ display: "flex", alignItems: "center", padding: "14px 0", borderBottom: `1px solid ${C.border}`, cursor: "pointer", gap: 14 }}>
                <div style={{ width: 26, height: 26, borderRadius: 6, border: `2px solid ${baitStations[i] ? C.greenHigh : C.border}`, background: baitStations[i] ? C.greenHigh : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {baitStations[i] && <span style={{ color: "#fff", fontSize: 15, fontWeight: 700 }}>✓</span>}
                </div>
                <span style={{ color: C.text, fontSize: 15 }}>{name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      <button style={{ width: "100%", padding: "16px", borderRadius: 14, background: `linear-gradient(135deg, ${C.green}, ${C.greenHigh})`, border: "none", color: "#fff", fontSize: 16, fontWeight: 700, cursor: "pointer", marginTop: 20 }}>
        {t("save")}
      </button>
      <div style={{ height: 20 }} />
    </div>
  );
}

// ─── LIVE TRACKING ────────────────────────────────────────────────────────────
const STATIONS = [
  { id:1, name:"Kirrung am Hochsitz",      lat:51.505, lng:10.092, prob:42, ampel:"HIGH", lastSeen:"vor 2h" },
  { id:2, name:"Lichtung am Waldrand",     lat:51.508, lng:10.098, prob:34, ampel:"MED",  lastSeen:"vor 5h" },
  { id:3, name:"Fütterung a.d. Schneise",  lat:51.501, lng:10.085, prob:28, ampel:"MED",  lastSeen:"vor 1d" },
  { id:4, name:"Kirrung am Waldweg",       lat:51.512, lng:10.079, prob:18, ampel:"LOW",  lastSeen:"vor 3d" },
];

function useBoarPosition() {
  const [pos, setPos] = useState({ lat:51.507, lng:10.090 });
  const tick = useRef(0);
  useEffect(() => {
    const id = setInterval(() => {
      tick.current += 1;
      setPos({ lat: 51.507 + Math.sin(tick.current*0.1)*0.003, lng: 10.090 + Math.cos(tick.current*0.07)*0.004 });
    }, 1500);
    return () => clearInterval(id);
  }, []);
  return pos;
}

function BoarMarker({ position }) {
  useMap();
  const ref = useRef(null);
  const icon = L.divIcon({ html:`<div style="font-size:24px;line-height:1;filter:drop-shadow(0 2px 6px #000a)">🐗</div>`, className:"", iconSize:[28,28], iconAnchor:[14,14] });
  useEffect(() => { if (ref.current) ref.current.setLatLng([position.lat, position.lng]); }, [position]);
  return (
    <Marker position={[position.lat, position.lng]} icon={icon} ref={ref}>
      <Popup><b>Wildschwein (live)</b><br/>gerade eben · SW</Popup>
    </Marker>
  );
}

function TrackingScreen() {
  const { t } = useLang();
  const boarPos = useBoarPosition();
  const [selected, setSelected] = useState(null);
  const [isTracking, setIsTracking] = useState(true);

  const stIcon = (ampel) => L.divIcon({
    html: `<div style="width:16px;height:16px;border-radius:50%;background:${ampel === "HIGH" ? C.greenHigh : ampel === "MED" ? C.yellow : C.red};border:2px solid #fff;box-shadow:0 0 8px #0009"></div>`,
    className:"", iconSize:[16,16], iconAnchor:[8,8],
  });

  return (
    <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
      <div style={{ padding:"14px 16px 10px", display:"flex", alignItems:"center", gap:10 }}>
        <span style={{ color:C.text, fontSize:16, fontWeight:700, flex:1 }}>{t("liveTracking")}</span>
        <div onClick={() => setIsTracking(!isTracking)}
          style={{ padding:"6px 14px", borderRadius:20, background: isTracking ? C.greenHigh : C.card, border:`1px solid ${isTracking ? C.greenHigh : C.border}`, cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}>
          <div style={{ width:8, height:8, borderRadius:4, background: isTracking ? "#fff" : C.text2, animation: isTracking ? "pulse 1.2s infinite" : "none" }} />
          <span style={{ color: isTracking ? "#fff" : C.text2, fontSize:12, fontWeight:600 }}>{isTracking ? t("live") : t("paused")}</span>
        </div>
      </div>

      <div style={{ flex:1, position:"relative", minHeight:0 }}>
        <MapContainer center={[51.507, 10.090]} zoom={14} style={{ width:"100%", height:"100%" }} zoomControl={false}>
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {STATIONS.map(s => (
            <Marker key={s.id} position={[s.lat, s.lng]} icon={stIcon(s.ampel)} eventHandlers={{ click:() => setSelected(s) }}>
              <Popup><b>{s.name}</b><br/>{s.prob}%<br/>{s.lastSeen}</Popup>
            </Marker>
          ))}
          {STATIONS.map(s => (
            <Circle key={`c-${s.id}`} center={[s.lat,s.lng]} radius={120}
              pathOptions={{ color: s.ampel==="HIGH"?C.greenHigh:s.ampel==="MED"?C.yellow:C.red, fillOpacity:0.06, weight:1, dashArray:"4 4" }} />
          ))}
          {isTracking && <BoarMarker position={boarPos} />}
        </MapContainer>

        {/* Legend */}
        <div style={{ position:"absolute", bottom:14, left:14, background:"rgba(11,15,20,0.9)", borderRadius:12, padding:"10px 14px", zIndex:1000, border:`1px solid ${C.border}`, backdropFilter:"blur(6px)" }}>
          <div style={{ color:C.text2, fontSize:10, fontWeight:600, marginBottom:6, letterSpacing:0.5 }}>{t("legend")}</div>
          {[[C.greenHigh, t("highActivity")],[C.yellow, t("medActivity")],[C.red, t("lowActivity")]].map(([col,lbl],i) => (
            <div key={i} style={{ display:"flex", alignItems:"center", gap:7, marginBottom:4 }}>
              <div style={{ width:10, height:10, borderRadius:5, background:col, border:"1px solid #fff4" }} />
              <span style={{ color:C.text2, fontSize:10 }}>{lbl}</span>
            </div>
          ))}
          <div style={{ display:"flex", alignItems:"center", gap:7, marginTop:3 }}>
            <span style={{ fontSize:12 }}>🐗</span>
            <span style={{ color:C.text2, fontSize:10 }}>{t("boarLive")}</span>
          </div>
        </div>
      </div>

      {/* Station list */}
      <div style={{ background:C.card, borderTop:`1px solid ${C.border}`, maxHeight:190, overflowY:"auto" }}>
        <div style={{ padding:"10px 16px 5px", color:C.text2, fontSize:11, fontWeight:600, letterSpacing:0.5 }}>{t("stations_panel")}</div>
        {STATIONS.map(s => {
          const col = s.ampel==="HIGH"?C.greenHigh:s.ampel==="MED"?C.yellow:C.red;
          return (
            <div key={s.id} onClick={() => setSelected(selected?.id===s.id?null:s)}
              style={{ display:"flex", alignItems:"center", padding:"10px 16px", borderBottom:`1px solid ${C.border}`, cursor:"pointer", background: selected?.id===s.id ? C.surface : "transparent" }}>
              <div style={{ width:11, height:11, borderRadius:6, background:col, marginRight:12, flexShrink:0 }} />
              <span style={{ color:C.text, fontSize:14, flex:1 }}>{s.name}</span>
              <span style={{ color:col, fontSize:14, fontWeight:700, marginRight:12 }}>{s.prob}%</span>
              <span style={{ color:C.text2, fontSize:11 }}>{s.lastSeen}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── SETTINGS SUB-PAGES ───────────────────────────────────────────────────────

function AccountSubPage({ user, onBack, onUpdateUser }) {
  const { t } = useLang();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confPw, setConfPw] = useState("");
  const [saved, setSaved] = useState(false);
  const [pwMsg, setPwMsg] = useState("");

  const saveProfile = () => {
    onUpdateUser({ ...user, name, email });
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };
  const changePw = () => {
    if (!curPw || !newPw || !confPw) { setPwMsg(t("fillAll")); return; }
    if (newPw !== confPw) { setPwMsg(t("pwMismatch")); return; }
    if (newPw.length < 6) { setPwMsg(t("pwTooShort")); return; }
    setPwMsg(t("pwUpdated"));
    setCurPw(""); setNewPw(""); setConfPw("");
    setTimeout(() => setPwMsg(""), 2800);
  };

  return (
    <div style={{ flex:1, overflowY:"auto" }}>
      <ScreenHeader title={t("accountTitle")} onBack={onBack} />
      {/* Avatar */}
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", padding:"24px 0 16px" }}>
        <div style={{ width:72, height:72, borderRadius:36, background:`linear-gradient(135deg,${C.green},${C.greenHigh})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:30, marginBottom:8 }}>
          {name ? name[0].toUpperCase() : "🐗"}
        </div>
        <span style={{ color:C.text2, fontSize:12, cursor:"pointer", borderBottom:`1px solid ${C.border}` }}>{t("editPhoto")}</span>
      </div>

      <div style={{ padding:"0 20px" }}>
        {saved && <div style={{ background:"#0d2a10", border:`1px solid ${C.greenHigh}`, borderRadius:10, padding:"10px 14px", marginBottom:14 }}>
          <span style={{ color:C.greenHigh, fontSize:13 }}>✓ {t("saveChanges")} {t("saveSuccess")}</span>
        </div>}
        <div style={{ marginBottom:16 }}><FieldLabel label={t("editName")} /><input value={name} onChange={e=>setName(e.target.value)} style={inputStyle()} /></div>
        <div style={{ marginBottom:20 }}><FieldLabel label={t("editEmail")} /><input value={email} onChange={e=>setEmail(e.target.value)} type="email" style={inputStyle()} /></div>
        <button onClick={saveProfile}
          style={{ width:"100%", padding:"15px", borderRadius:14, background:`linear-gradient(135deg,${C.green},${C.greenHigh})`, border:"none", color:"#fff", fontSize:15, fontWeight:700, cursor:"pointer", marginBottom:28 }}>
          {t("saveChanges")}
        </button>

        <div style={{ color:C.text2, fontSize:12, fontWeight:600, letterSpacing:0.5, marginBottom:12 }}>{t("changePwTitle").toUpperCase()}</div>
        {pwMsg && <div style={{ background: pwMsg === t("pwUpdated") ? "#0d2a10" : "#2a1010", border:`1px solid ${pwMsg===t("pwUpdated")?C.greenHigh:C.red}`, borderRadius:10, padding:"10px 14px", marginBottom:14 }}>
          <span style={{ color: pwMsg===t("pwUpdated")?C.greenHigh:C.red, fontSize:13 }}>{pwMsg}</span>
        </div>}
        <div style={{ marginBottom:14 }}><FieldLabel label={t("currentPw")} /><input value={curPw} onChange={e=>setCurPw(e.target.value)} type="password" placeholder="••••••••" style={inputStyle()} /></div>
        <div style={{ marginBottom:14 }}><FieldLabel label={t("newPw")} /><input value={newPw} onChange={e=>setNewPw(e.target.value)} type="password" placeholder="••••••••" style={inputStyle()} /></div>
        <div style={{ marginBottom:20 }}><FieldLabel label={t("confirmNewPw")} /><input value={confPw} onChange={e=>setConfPw(e.target.value)} type="password" placeholder="••••••••" style={inputStyle()} /></div>
        <button onClick={changePw}
          style={{ width:"100%", padding:"15px", borderRadius:14, background:C.surface, border:`1px solid ${C.border}`, color:C.text, fontSize:15, fontWeight:600, cursor:"pointer", marginBottom:28 }}>
          {t("changePwTitle")}
        </button>
      </div>
    </div>
  );
}

function LanguageSubPage({ lang, onSelectLang, onBack }) {
  const { t } = useLang();
  const options = [
    { code:"de", flag:"🇩🇪", label:"Deutsch" },
    { code:"en", flag:"🇬🇧", label:"English" },
  ];
  return (
    <div style={{ flex:1, overflowY:"auto" }}>
      <ScreenHeader title={t("languageTitle")} onBack={onBack} />
      <div style={{ padding:"8px 0" }}>
        {options.map(opt => (
          <div key={opt.code} onClick={() => { onSelectLang(opt.code); onBack(); }}
            style={{ display:"flex", alignItems:"center", padding:"18px 20px", borderBottom:`1px solid ${C.border}`, cursor:"pointer", background: lang===opt.code ? C.surface : "transparent" }}>
            <span style={{ fontSize:26, marginRight:16 }}>{opt.flag}</span>
            <span style={{ color:C.text, fontSize:16, flex:1 }}>{opt.label}</span>
            {lang===opt.code && <span style={{ color:C.greenHigh, fontSize:20 }}>✓</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

function WindUnlockSubPage({ onBack }) {
  const { t } = useLang();
  const [bought, setBought] = useState(false);
  return (
    <div style={{ flex:1, overflowY:"auto" }}>
      <ScreenHeader title={t("windUnlock")} onBack={onBack} />
      <div style={{ padding:"24px 20px" }}>
        <div style={{ background:`linear-gradient(135deg,${C.pro},#1b5e20)`, borderRadius:16, padding:"20px 18px", border:`1px solid ${C.greenHigh}`, marginBottom:24 }}>
          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
            <span style={{ fontSize:36 }}>🌬</span>
            <div>
              <div style={{ color:C.text, fontSize:17, fontWeight:700 }}>{t("windUnlock")}</div>
              <div style={{ color:"#a5d6a7", fontSize:13 }}>{t("windSub")}</div>
            </div>
          </div>
          {t("windFeatures").map((f,i) => (
            <div key={i} style={{ color:"#c8e6c9", fontSize:14, lineHeight:2 }}>{f}</div>
          ))}
        </div>

        {bought ? (
          <div style={{ background:"#0d2a10", border:`1px solid ${C.greenHigh}`, borderRadius:14, padding:"18px", textAlign:"center" }}>
            <div style={{ fontSize:40, marginBottom:8 }}>✅</div>
            <div style={{ color:C.greenHigh, fontSize:16, fontWeight:700 }}>{t("windActive")}</div>
            <div style={{ color:C.text2, fontSize:13, marginTop:6 }}>{t("thanksPurchase")}</div>
          </div>
        ) : (
          <button onClick={() => setBought(true)}
            style={{ width:"100%", padding:"18px", borderRadius:14, background:`linear-gradient(135deg,${C.green},${C.greenHigh})`, border:"none", color:"#fff", fontSize:17, fontWeight:700, cursor:"pointer" }}>
            {t("windBtn")}
          </button>
        )}

        <div style={{ color:C.textMuted, fontSize:12, textAlign:"center", marginTop:16, lineHeight:1.6 }}>
          {t("oneTimePayment")}
        </div>
      </div>
    </div>
  );
}

function CsvImportSubPage({ onBack }) {
  const { t } = useLang();
  const [fileName, setFileName] = useState("");
  const [imported, setImported] = useState(false);
  const fileRef = useRef();

  const handleFile = e => {
    const f = e.target.files[0];
    if (!f) return;
    setFileName(f.name);
    setTimeout(() => setImported(true), 800);
  };

  return (
    <div style={{ flex:1, overflowY:"auto" }}>
      <ScreenHeader title={t("csvTitle")} onBack={onBack} />
      <div style={{ padding:"24px 20px" }}>
        <div style={{ color:C.text2, fontSize:14, lineHeight:1.7, marginBottom:20 }}>{t("csvDesc")}</div>
        <div style={{ background:C.card, borderRadius:12, padding:"12px 16px", marginBottom:24, border:`1px solid ${C.border}` }}>
          <div style={{ color:C.textMuted, fontSize:11, fontWeight:600, letterSpacing:0.5, marginBottom:6 }}>{t("format")}</div>
          <div style={{ color:C.text2, fontSize:13, fontFamily:"monospace" }}>{t("csvFormat")}</div>
          <div style={{ color:C.textMuted, fontSize:12, marginTop:6, fontFamily:"monospace" }}>26.03.2026,21:30,23:00,2</div>
        </div>

        {imported ? (
          <div style={{ background:"#0d2a10", border:`1px solid ${C.greenHigh}`, borderRadius:14, padding:"20px", textAlign:"center", marginBottom:20 }}>
            <div style={{ fontSize:40, marginBottom:8 }}>✅</div>
            <div style={{ color:C.greenHigh, fontSize:16, fontWeight:700 }}>{t("csvSuccess")}</div>
            <div style={{ color:C.text2, fontSize:13, marginTop:6 }}>{fileName}</div>
          </div>
        ) : (
          <div onClick={() => fileRef.current?.click()}
            style={{ border:`2px dashed ${C.green}`, borderRadius:16, padding:"36px 20px", textAlign:"center", cursor:"pointer", marginBottom:20 }}>
            <div style={{ fontSize:40, marginBottom:10 }}>📂</div>
            <div style={{ color:C.greenBright, fontSize:15, fontWeight:600 }}>{t("selectFile")}</div>
            <div style={{ color:C.textMuted, fontSize:12, marginTop:6 }}>{fileName || "CSV, max. 10 MB"}</div>
          </div>
        )}
        <input ref={fileRef} type="file" accept=".csv" style={{ display:"none" }} onChange={handleFile} />

        {!imported && (
          <button onClick={() => fileRef.current?.click()}
            style={{ width:"100%", padding:"15px", borderRadius:14, background:`linear-gradient(135deg,${C.green},${C.greenHigh})`, border:"none", color:"#fff", fontSize:15, fontWeight:700, cursor:"pointer" }}>
            {t("selectFile")}
          </button>
        )}
      </div>
    </div>
  );
}

function SupportSubPage({ onBack }) {
  const { t } = useLang();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const send = () => {
    if (!subject || !message) return;
    setSent(true);
  };

  return (
    <div style={{ flex:1, overflowY:"auto" }}>
      <ScreenHeader title={t("supportTitle")} onBack={onBack} />
      <div style={{ padding:"20px 20px 0" }}>
        <div style={{ color:C.text2, fontSize:14, marginBottom:20 }}>{t("supportDesc")}</div>

        {sent ? (
          <div style={{ background:"#0d2a10", border:`1px solid ${C.greenHigh}`, borderRadius:14, padding:"20px", textAlign:"center", marginBottom:24 }}>
            <div style={{ fontSize:40, marginBottom:8 }}>✉️</div>
            <div style={{ color:C.greenHigh, fontSize:16, fontWeight:700 }}>{t("supportSent")}</div>
          </div>
        ) : (
          <>
            <div style={{ marginBottom:16 }}><FieldLabel label={t("subject")} /><input value={subject} onChange={e=>setSubject(e.target.value)} style={inputStyle()} /></div>
            <div style={{ marginBottom:20 }}>
              <FieldLabel label={t("message")} />
              <textarea value={message} onChange={e=>setMessage(e.target.value)} rows={4}
                style={{ ...inputStyle(), resize:"none", lineHeight:1.6, padding:"14px 16px" }} />
            </div>
            <button onClick={send}
              style={{ width:"100%", padding:"15px", borderRadius:14, background:`linear-gradient(135deg,${C.green},${C.greenHigh})`, border:"none", color:"#fff", fontSize:15, fontWeight:700, cursor:"pointer", marginBottom:28, opacity: (!subject||!message) ? 0.5 : 1 }}>
              {t("send")}
            </button>
          </>
        )}

        <div style={{ color:C.text2, fontSize:12, fontWeight:600, letterSpacing:0.5, marginBottom:12 }}>{t("faq")}</div>
        {t("faqItems").map(([q, a], i) => (
          <div key={i} style={{ background:C.card, borderRadius:12, border:`1px solid ${C.border}`, marginBottom:8, overflow:"hidden" }}>
            <div onClick={() => setOpenFaq(openFaq===i?null:i)}
              style={{ padding:"14px 16px", display:"flex", alignItems:"center", cursor:"pointer" }}>
              <span style={{ color:C.text, fontSize:14, flex:1 }}>{q}</span>
              <span style={{ color:C.text2, fontSize:18, transform: openFaq===i?"rotate(90deg)":"none", transition:"0.2s" }}>›</span>
            </div>
            {openFaq===i && <div style={{ padding:"0 16px 14px", color:C.text2, fontSize:13, lineHeight:1.6, borderTop:`1px solid ${C.border}`, paddingTop:12 }}>{a}</div>}
          </div>
        ))}
        <div style={{ height:20 }} />
      </div>
    </div>
  );
}

function AboutSubPage({ onBack }) {
  const { t } = useLang();
  return (
    <div style={{ flex:1, overflowY:"auto" }}>
      <ScreenHeader title={t("aboutTitle")} onBack={onBack} />
      <div style={{ padding:"32px 20px", textAlign:"center" }}>
        <div style={{ fontSize:64, marginBottom:12 }}>🐗</div>
        <div style={{ color:C.text, fontSize:22, fontWeight:800, marginBottom:4 }}>{t("appName")}</div>
        <div style={{ color:C.text2, fontSize:13, marginBottom:24 }}>{t("version")}</div>
        <div style={{ color:C.text2, fontSize:14, lineHeight:1.8, marginBottom:32, textAlign:"left" }}>{t("aboutDesc")}</div>
      </div>
      <div style={{ borderTop:`1px solid ${C.border}` }}>
        {[
          { icon:"👨‍💻", label: t("developer"), val:"Wildlytics Team" },
          { icon:"🔒", label: t("legal") },
          { icon:"📦", label: t("licenses") },
        ].map((it, i) => (
          <div key={i} style={{ display:"flex", alignItems:"center", padding:"16px 20px", borderBottom:`1px solid ${C.border}`, cursor:"pointer" }}>
            <span style={{ fontSize:20, marginRight:14 }}>{it.icon}</span>
            <span style={{ color:C.text, fontSize:15, flex:1 }}>{it.label}</span>
            {it.val ? <span style={{ color:C.text2, fontSize:13, marginRight:8 }}>{it.val}</span> : null}
            <span style={{ color:C.textMuted, fontSize:18 }}>›</span>
          </div>
        ))}
      </div>
      <div style={{ padding:"20px", textAlign:"center" }}>
        <div style={{ color:C.textMuted, fontSize:11 }}>{t("madeWith")}</div>
        <div style={{ color:C.textMuted, fontSize:11, marginTop:4 }}>© 2026 Wildlytics</div>
      </div>
    </div>
  );
}

// ─── SETTINGS ROOT ────────────────────────────────────────────────────────────
function SettingsScreen({ user, lang, onLogout, onSelectLang, onUpdateUser }) {
  const { t } = useLang();
  const [subPage, setSubPage] = useState(null); // null | 'account' | 'language' | 'wind' | 'csv' | 'support' | 'about'

  if (subPage === "account")   return <AccountSubPage  user={user} onBack={() => setSubPage(null)} onUpdateUser={onUpdateUser} />;
  if (subPage === "language")  return <LanguageSubPage lang={lang} onSelectLang={onSelectLang} onBack={() => setSubPage(null)} />;
  if (subPage === "wind")      return <WindUnlockSubPage onBack={() => setSubPage(null)} />;
  if (subPage === "csv")       return <CsvImportSubPage onBack={() => setSubPage(null)} />;
  if (subPage === "support")   return <SupportSubPage onBack={() => setSubPage(null)} />;
  if (subPage === "about")     return <AboutSubPage onBack={() => setSubPage(null)} />;

  return (
    <div style={{ flex:1, overflowY:"auto" }}>
      <div style={{ textAlign:"center", padding:"16px 0 18px", color:C.text, fontSize:17, fontWeight:700 }}>{t("settings")}</div>

      {/* User card */}
      <div style={{ margin:"0 16px 16px", background:C.card, borderRadius:16, padding:"16px 18px", border:`1px solid ${C.border}`, display:"flex", alignItems:"center", gap:16, cursor:"pointer" }}
        onClick={() => setSubPage("account")}>
        <div style={{ width:50, height:50, borderRadius:25, background:`linear-gradient(135deg,${C.green},${C.greenHigh})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0 }}>
          {user?.name ? user.name[0].toUpperCase() : "🐗"}
        </div>
        <div style={{ flex:1 }}>
          <div style={{ color:C.text, fontSize:16, fontWeight:600 }}>{user?.name || "Jäger"}</div>
          <div style={{ color:C.text2, fontSize:12, marginTop:2 }}>{user?.email || ""}</div>
        </div>
        <span style={{ color:C.textMuted, fontSize:20 }}>›</span>
      </div>

      <SettingsRow icon="🌐" label={t("languageItem")} sub={lang === "de" ? "Deutsch 🇩🇪" : "English 🇬🇧"} onPress={() => setSubPage("language")} />

      {/* Wind unlock card */}
      <div onClick={() => setSubPage("wind")}
        style={{ margin:"16px 16px 4px", background:`linear-gradient(135deg,${C.pro},#1b5e20)`, borderRadius:16, padding:"18px 16px", border:`1px solid ${C.greenHigh}`, cursor:"pointer" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:8 }}>
          <span style={{ fontSize:28 }}>🌬</span>
          <div>
            <div style={{ color:C.text, fontSize:16, fontWeight:700 }}>{t("windUnlock")}</div>
            <div style={{ color:"#a5d6a7", fontSize:12 }}>{t("windSub")}</div>
          </div>
          <span style={{ color:"#a5d6a7", fontSize:20, marginLeft:"auto" }}>›</span>
        </div>
        <div style={{ background:C.greenHigh, borderRadius:10, padding:"11px", textAlign:"center" }}>
          <span style={{ color:"#fff", fontSize:15, fontWeight:700 }}>{t("windBtn")}</span>
        </div>
      </div>

      <div style={{ height:12 }} />
      <SettingsRow icon="📥" label={t("csvItem")}    onPress={() => setSubPage("csv")} />
      <SettingsRow icon="💬" label={t("supportItem")} onPress={() => setSubPage("support")} />
      <SettingsRow icon="ℹ️" label={t("aboutItem")}  onPress={() => setSubPage("about")} />
      <SettingsRow icon="🚪" label={t("logout")} onPress={onLogout} danger />
      <div style={{ height:20 }} />
    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const [authScreen, setAuthScreen] = useState("login");
  const [user, setUser] = useState(null);
  const [screen, setScreen] = useState(0);
  const [showDetail, setShowDetail] = useState(false);
  const [lang, setLang] = useState("de");

  const t = key => LANGS[lang][key] ?? LANGS.de[key] ?? key;
  const ctxValue = { lang, t };

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(u => {
      if (u) setUser({ email: u.email || u.phoneNumber, name: u.displayName || "User" });
      else setUser(null);
    });
    return unsub;
  }, []);

  // Auth flow
  if (!user) {
    let content;
    if (authScreen === "login") {
      content = <LoginScreen onLogin={u => setUser(u)} onGoSignup={() => setAuthScreen("signup")} onGoForgot={() => setAuthScreen("forgot")} onGoPhone={() => setAuthScreen("phone")} />;
    } else if (authScreen === "signup") {
      content = <SignupScreen onSignup={u => setUser(u)} onGoLogin={() => setAuthScreen("login")} />;
    } else if (authScreen === "forgot") {
      content = <ForgotPasswordScreen onBack={() => setAuthScreen("login")} />;
    } else if (authScreen === "phone") {
      content = <MobileLoginScreen onLogin={u => setUser(u)} onBack={() => setAuthScreen("login")} />;
    }

    return (
      <LangCtx.Provider value={ctxValue}>
        <div className="app-shell">
          <div className="app-frame">
            {content}
          </div>
        </div>
      </LangCtx.Provider>
    );
  }

  const renderScreen = () => {
    if (showDetail) return <DetailScreen onBack={() => setShowDetail(false)} />;
    switch (screen) {
      case 0: return <OverviewScreen onDetail={() => setShowDetail(true)} />;
      case 1: return <EntryScreen />;
      case 2: return <OverviewScreen onDetail={() => setShowDetail(true)} />;
      case 3: return <TrackingScreen />;
      case 4: return (
        <SettingsScreen
          user={user}
          lang={lang}
          onLogout={() => auth.signOut()}
          onSelectLang={setLang}
          onUpdateUser={u => setUser(u)}
        />
      );
      default: return null;
    }
  };

  return (
    <LangCtx.Provider value={ctxValue}>
      <div className="app-shell">
        <div className="app-frame">
          <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", minHeight:0 }}>
            {renderScreen()}
          </div>
          <Nav active={showDetail ? -1 : screen} onTap={i => { setShowDetail(false); setScreen(i); }} />
        </div>
      </div>
    </LangCtx.Provider>
  );
}
