import { useState, useEffect } from "react";

const API = "http://localhost:8000/api";

const GODZINY_SLOTY = [
    "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
    "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
    "18:00", "18:30", "19:00", "19:30", "20:00", "20:30",
    "21:00", "21:30", "22:00",
];

const MIESIACE = [
    { val: 1, label: "Styczeń" },
    { val: 2, label: "Luty" },
    { val: 3, label: "Marzec" },
    { val: 4, label: "Kwiecień" },
    { val: 5, label: "Maj" },
    { val: 6, label: "Czerwiec" },
    { val: 7, label: "Lipiec" },
    { val: 8, label: "Sierpień" },
    { val: 9, label: "Wrzesień" },
    { val: 10, label: "Październik" },
    { val: 11, label: "Listopad" },
    { val: 12, label: "Grudzień" },
];

const LATA = [2026, 2027, 2028, 2029, 2030];

const getDniWMiesiacu = (rok, miesiac) => new Date(rok, miesiac, 0).getDate();

const getDataParts = (offsetDni = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDni);
    return {
        dzien: d.getDate(),
        miesiac: d.getMonth() + 1,
        rok: d.getFullYear(),
    };
};

const czySlotWPrzeszlosci = (rok, miesiac, dzien, godzinaStr) => {
    const [hh, mm] = godzinaStr.split(":").map(Number);
    const slotDate = new Date(rok, miesiac - 1, dzien, hh, mm, 0);
    const granica = new Date(Date.now() - 15 * 60 * 1000);
    return slotDate < granica;
};

const formatDateSafe = (val, options) => {
    if (!val) return "-";
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return String(val);
    return d.toLocaleString("pl-PL", options);
};

const styles = {
    page: {
        minHeight: "100vh",
        width: "100%",
        background: "#0b1120",
        color: "#f8fafc",
    },
    authWrapper: {
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "radial-gradient(circle at 50% 0%, #1e293b 0%, #0b1120 75%)",
        padding: "24px",
    },
    authCard: {
        background: "rgba(30, 41, 59, 0.85)",
        backdropFilter: "blur(12px)",
        border: "1px solid rgba(148, 163, 184, 0.15)",
        borderRadius: "20px",
        padding: "40px",
        width: "100%",
        maxWidth: "430px",
        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.6)",
    },
    navbar: {
        background: "rgba(15, 23, 42, 0.92)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(148, 163, 184, 0.12)",
        padding: "14px 36px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "16px",
        position: "sticky",
        top: 0,
        zIndex: 50,
    },
    container: {
        maxWidth: "1420px",
        margin: "0 auto",
        padding: "28px",
    },
    card: {
        background: "#131c31",
        border: "1px solid rgba(148, 163, 184, 0.12)",
        borderRadius: "16px",
        padding: "22px",
        boxShadow: "0 10px 30px -10px rgba(0, 0, 0, 0.4)",
    },
    label: {
        display: "block",
        fontSize: "11px",
        fontWeight: "600",
        textTransform: "uppercase",
        letterSpacing: "0.05em",
        color: "#94a3b8",
        marginBottom: "6px",
    },
    input: {
        width: "100%",
        boxSizing: "border-box",
        padding: "11px 14px",
        borderRadius: "10px",
        border: "1px solid #334155",
        background: "#0b1120",
        color: "#f8fafc",
        fontSize: "14px",
        outline: "none",
        transition: "border-color 0.18s ease, box-shadow 0.18s ease",
    },
    btnPrimary: {
        background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
        color: "#0b1120",
        border: "none",
        padding: "12px 16px",
        borderRadius: "10px",
        fontWeight: "700",
        cursor: "pointer",
        fontSize: "14px",
    },
    btnGreen: {
        background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
        color: "#052e16",
        border: "none",
        padding: "12px 16px",
        borderRadius: "10px",
        fontWeight: "700",
        cursor: "pointer",
        fontSize: "14px",
    },
    btnGhost: {
        background: "rgba(51, 65, 85, 0.5)",
        color: "#e2e8f0",
        border: "1px solid rgba(148, 163, 184, 0.15)",
        padding: "9px 14px",
        borderRadius: "10px",
        fontWeight: "600",
        cursor: "pointer",
        fontSize: "13px",
    },
    btnDanger: {
        background: "rgba(239, 68, 68, 0.15)",
        color: "#f87171",
        border: "1px solid rgba(239, 68, 68, 0.35)",
        padding: "9px 14px",
        borderRadius: "10px",
        fontWeight: "600",
        cursor: "pointer",
        fontSize: "13px",
    },
    table: {
        width: "100%",
        borderCollapse: "collapse",
        marginTop: "8px",
        fontSize: "14px",
    },
    th: {
        textAlign: "left",
        padding: "12px 14px",
        borderBottom: "1px solid #26334d",
        color: "#94a3b8",
        fontWeight: "600",
        fontSize: "11px",
        textTransform: "uppercase",
        letterSpacing: "0.04em",
    },
    td: {
        padding: "13px 14px",
        borderBottom: "1px solid rgba(51, 65, 85, 0.4)",
    },
};

function TableGraphic({ pojemnosc, status }) {
    const color = status === "WOLNY" ? "#10b981" : status === "ZAREZERWOWANY" ? "#f59e0b" : "#ef4444";
    const topChairs = Math.ceil(pojemnosc / 2);
    const bottomChairs = Math.floor(pojemnosc / 2);

    return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "5px", margin: "10px 0" }}>
            <div style={{ display: "flex", gap: "8px" }}>
                {Array.from({ length: topChairs }).map((_, i) => (
                    <div key={i} style={{ width: "18px", height: "6px", borderRadius: "4px", background: color, opacity: 0.75 }} />
                ))}
            </div>
            <div
                style={{
                    width: pojemnosc >= 6 ? "118px" : "82px",
                    height: "44px",
                    borderRadius: "10px",
                    background: `${color}22`,
                    border: `2px solid ${color}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "800",
                    fontSize: "13px",
                    color: "#f8fafc",
                }}
            >
                {pojemnosc} os.
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
                {Array.from({ length: bottomChairs }).map((_, i) => (
                    <div key={i} style={{ width: "18px", height: "6px", borderRadius: "4px", background: color, opacity: 0.75 }} />
                ))}
            </div>
        </div>
    );
}

export default function App() {
    const [user, setUser] = useState(null);
    const [authMode, setAuthMode] = useState("login");
    const [activeTab, setActiveTab] = useState("sala");
    const [zegar, setZegar] = useState(new Date());
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [login, setLogin] = useState("admin");
    const [haslo, setHaslo] = useState("admin123");
    const [imie, setImie] = useState("");
    const [nazwisko, setNazwisko] = useState("");
    const [rola, setRola] = useState("MENEDZER");

    const [stoliki, setStoliki] = useState([]);
    const [wybranyStolikId, setWybranyStolikId] = useState(1);
    const [klienci, setKlienci] = useState([]);
    const [menu, setMenu] = useState([]);
    const [rezerwacje, setRezerwacje] = useState([]);
    const [zamowienia, setZamowienia] = useState([]);
    const [historia, setHistoria] = useState([]);
    const [magazyn, setMagazyn] = useState([]);
    const [dostawy, setDostawy] = useState([]);
    const [team, setTeam] = useState([]);
    const [filtrTeamRola, setFiltrTeamRola] = useState("WSZYSCY");
    const [szukajTeam, setSzukajTeam] = useState("");
    const [analityka, setAnalityka] = useState({ bestsellery: [], kelnerzy: [] });
    const [utarg, setUtarg] = useState(0);

    const [pozycjeRachunku, setPozycjeRachunku] = useState([]);
    const [toast, setToast] = useState(null);

    const dzisStart = getDataParts(0);
    const [liczbaGosci, setLiczbaGosci] = useState(2);
    const [klientId, setKlientId] = useState("");
    const [rezDzien, setRezDzien] = useState(dzisStart.dzien);
    const [rezMiesiac, setRezMiesiac] = useState(dzisStart.miesiac);
    const [rezRok, setRezRok] = useState(dzisStart.rok);
    const [wybranaGodzina, setWybranaGodzina] = useState("18:00");
    const [pozycjaId, setPozycjaId] = useState(1);
    const [ilosc, setIlosc] = useState(1);

    const [noweDanieNazwa, setNoweDanieNazwa] = useState("");
    const [noweDanieKategoria, setNoweDanieKategoria] = useState("Dania główne");
    const [noweDanieCena, setNoweDanieCena] = useState("");

    const [dostawaSkladnikId, setDostawaSkladnikId] = useState(1);
    const [dostawaIlosc, setDostawaIlosc] = useState(5);

    const pokazToast = (type, text) => {
        setToast({ type, text });
    };

    useEffect(() => {
        if (!toast) return;
        const t = setTimeout(() => setToast(null), 4000);
        return () => clearTimeout(t);
    }, [toast]);

    useEffect(() => {
        const interval = setInterval(() => setZegar(new Date()), 30000);
        return () => clearInterval(interval);
    }, []);

    const zaladujPozycje = async (id) => {
        const res = await fetch(`${API}/zamowienia/${id}/pozycje`).then((r) => r.json());
        setPozycjeRachunku(res);
    };

    const odswiezDane = async (cicho = false) => {
        try {
            const fetchJsonSafe = async (url, fallback) => {
                const res = await fetch(url);
                const data = await res.json();
                if (!res.ok) {
                    throw new Error(typeof data.detail === "string" ? data.detail : `Błąd HTTP ${res.status} (${url})`);
                }
                return data;
            };

            const [rStoliki, rKlienci, rMenu, rRez, rZam, rHist, rMag, rDost, rUtarg, rTeam, rAnalit] = await Promise.all([
                fetchJsonSafe(`${API}/stoliki`, []),
                fetchJsonSafe(`${API}/klienci`, []),
                fetchJsonSafe(`${API}/menu`, []),
                fetchJsonSafe(`${API}/rezerwacje`, []),
                fetchJsonSafe(`${API}/zamowienia/aktywne`, []),
                fetchJsonSafe(`${API}/zamowienia/historia`, []),
                fetchJsonSafe(`${API}/magazyn`, []),
                fetchJsonSafe(`${API}/magazyn/dostawy`, []),
                fetchJsonSafe(`${API}/raport/utarg`, { utarg: 0 }),
                fetchJsonSafe(`${API}/team`, []),
                fetchJsonSafe(`${API}/raport/analityka`, { bestsellery: [], kelnerzy: [] }),
            ]);

            const safeStoliki = Array.isArray(rStoliki) ? rStoliki : [];
            const safeKlienci = Array.isArray(rKlienci) ? rKlienci : [];
            const safeMenu = Array.isArray(rMenu) ? rMenu : [];
            const safeRez = Array.isArray(rRez) ? rRez : [];
            const safeZam = Array.isArray(rZam) ? rZam : [];
            const safeHist = Array.isArray(rHist) ? rHist : [];
            const safeMag = Array.isArray(rMag) ? rMag : [];
            const safeDost = Array.isArray(rDost) ? rDost : [];
            const safeTeam = Array.isArray(rTeam) ? rTeam : [];

            setStoliki(safeStoliki);
            setKlienci(safeKlienci);
            setMenu(safeMenu);
            setRezerwacje(safeRez);
            setZamowienia(safeZam);
            setHistoria(safeHist);
            setMagazyn(safeMag);
            setDostawy(safeDost);
            setUtarg(typeof rUtarg?.utarg === "number" ? rUtarg.utarg : 0);
            setTeam(safeTeam);
            setAnalityka({
                bestsellery: Array.isArray(rAnalit?.bestsellery) ? rAnalit.bestsellery : [],
                kelnerzy: Array.isArray(rAnalit?.kelnerzy) ? rAnalit.kelnerzy : [],
            });

            if (safeMenu.length > 0 && !safeMenu.some((m) => m.id_pozycji === pozycjaId)) {
                setPozycjaId(safeMenu[0].id_pozycji);
            }
            if (safeMag.length > 0 && !safeMag.some((m) => m.id_skladnika === dostawaSkladnikId)) {
                setDostawaSkladnikId(safeMag[0].id_skladnika);
            }

            const aktywneDlaWybranego = safeZam.find((z) => z.id_stolika === wybranyStolikId);
            if (aktywneDlaWybranego) {
                zaladujPozycje(aktywneDlaWybranego.id_zamowienia);
            } else {
                setPozycjeRachunku([]);
            }
        } catch (err) {
            if (!cicho) {
                pokazToast("error", err.message || "Błąd połączenia z serwerem API.");
            }
        }
    };

    useEffect(() => {
        if (!user) return;
        odswiezDane();
        const syncTimer = setInterval(() => odswiezDane(true), 15000);
        return () => clearInterval(syncTimer);
    }, [user]);

    useEffect(() => {
        const aktywneDlaWybranego = zamowienia.find((z) => z.id_stolika === wybranyStolikId);
        if (aktywneDlaWybranego) {
            zaladujPozycje(aktywneDlaWybranego.id_zamowienia);
        } else {
            setPozycjeRachunku([]);
        }
    }, [wybranyStolikId, zamowienia]);

    const handleLogin = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;
        setIsSubmitting(true);
        try {
            const res = await fetch(`${API}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ login, haslo }),
            });
            const data = await res.json();
            if (!res.ok) {
                pokazToast("error", data.detail || "Błąd logowania");
            } else {
                setUser(data);
                pokazToast("success", `Witaj ponownie, ${data.imie}!`);
            }
        } catch {
            pokazToast("error", "Brak połączenia z backendem.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;
        setIsSubmitting(true);
        try {
            const res = await fetch(`${API}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ imie, nazwisko, rola, login, haslo }),
            });
            const data = await res.json();
            if (!res.ok) {
                pokazToast("error", data.detail || "Błąd rejestracji");
            } else {
                pokazToast("success", data.message);
                setAuthMode("login");
            }
        } catch {
            pokazToast("error", "Brak połączenia z backendem.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const wyslijZadanie = async (method, endpoint, body = null) => {
        if (isSubmitting) return false;
        setIsSubmitting(true);
        try {
            const res = await fetch(`${API}${endpoint}`, {
                method,
                headers: { "Content-Type": "application/json" },
                body: body ? JSON.stringify(body) : null,
            });
            const data = await res.json();
            if (!res.ok) {
                const msg = typeof data.detail === "string" ? data.detail : "Nieprawidłowe dane formularza.";
                pokazToast("error", msg);
                return false;
            } else {
                pokazToast("success", data.message);
                await odswiezDane(true);
                return true;
            }
        } catch {
            pokazToast("error", "Nie udało się połączyć z serwerem.");
            return false;
        } finally {
            setIsSubmitting(false);
        }
    };

    const zmienMiesiacLubRok = (nowyMiesiac, nowyRok) => {
        setRezMiesiac(nowyMiesiac);
        setRezRok(nowyRok);
        const maxDni = getDniWMiesiacu(nowyRok, nowyMiesiac);
        if (rezDzien > maxDni) {
            setRezDzien(maxDni);
        }
    };

    const ustawSzybkiDzien = (offsetDni) => {
        const p = getDataParts(offsetDni);
        setRezDzien(p.dzien);
        setRezMiesiac(p.miesiac);
        setRezRok(p.rok);
        const pierwszyWolnySlot = GODZINY_SLOTY.find((g) => !czySlotWPrzeszlosci(p.rok, p.miesiac, p.dzien, g));
        if (pierwszyWolnySlot && czySlotWPrzeszlosci(p.rok, p.miesiac, p.dzien, wybranaGodzina)) {
            setWybranaGodzina(pierwszyWolnySlot);
        }
    };

    const obsluzRezerwacje = () => {
        if (czySlotWPrzeszlosci(rezRok, rezMiesiac, rezDzien, wybranaGodzina)) {
            pokazToast("error", "Wybrany termin już minął. Wybierz przyszłą godzinę lub dzień.");
            return;
        }
        const mm = String(rezMiesiac).padStart(2, "0");
        const dd = String(rezDzien).padStart(2, "0");
        wyslijZadanie("POST", "/rezerwacje", {
            stolik_id: wybranyStolik.id_stolika,
            klient_id: klientId || null,
            data_od: `${rezRok}-${mm}-${dd}T${wybranaGodzina}`,
            liczba_gosci: liczbaGosci,
        });
    };

    const dodajDoMenu = async (e) => {
        e.preventDefault();
        const cenaNum = Number(noweDanieCena);
        if (!Number.isFinite(cenaNum) || cenaNum <= 0) {
            pokazToast("error", "Cena pozycji musi być większa od zera.");
            return;
        }
        const ok = await wyslijZadanie("POST", "/menu", {
            nazwa: noweDanieNazwa,
            kategoria: noweDanieKategoria,
            cena: cenaNum,
        });
        if (ok) {
            setNoweDanieNazwa("");
            setNoweDanieCena("");
        }
    };

    const toastElement = toast && (
        <div
            className="gf-toast"
            style={{
                position: "fixed",
                bottom: "24px",
                right: "24px",
                zIndex: 999,
                maxWidth: "420px",
                padding: "14px 20px",
                borderRadius: "12px",
                fontSize: "14px",
                fontWeight: "600",
                boxShadow: "0 20px 40px rgba(0, 0, 0, 0.6)",
                background: toast.type === "success" ? "rgba(6, 78, 59, 0.95)" : "rgba(127, 29, 29, 0.95)",
                border: toast.type === "success" ? "1px solid #10b981" : "1px solid #ef4444",
                color: toast.type === "success" ? "#a7f3d0" : "#fecaca",
                display: "flex",
                alignItems: "center",
                gap: "12px",
            }}
        >
            <span>{toast.text}</span>
            <button
                onClick={() => setToast(null)}
                style={{ background: "transparent", border: "none", color: "inherit", cursor: "pointer", fontWeight: "800", fontSize: "16px" }}
            >
                ×
            </button>
        </div>
    );

    if (!user) {
        return (
            <div style={styles.authWrapper}>
                {toastElement}
                <div className="gf-fade" style={styles.authCard}>
                    <div style={{ textAlign: "center", marginBottom: "28px" }}>
                        <div style={{ fontSize: "11px", letterSpacing: "2.5px", color: "#f59e0b", fontWeight: "700", textTransform: "uppercase" }}>
                            System Zarządzania Restauracją
                        </div>
                        <h1 style={{ margin: "8px 0 6px", fontSize: "30px", fontWeight: "800", letterSpacing: "-0.02em" }}>
                            GastroFlow
                        </h1>
                        <p style={{ color: "#94a3b8", fontSize: "14px", margin: 0 }}>
                            {authMode === "login" ? "Zaloguj się do panelu restauracji" : "Rejestracja konta personelu"}
                        </p>
                    </div>

                    {authMode === "login" ? (
                        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                            <div>
                                <label style={styles.label}>Login pracownika</label>
                                <input style={styles.input} value={login} onChange={(e) => setLogin(e.target.value)} required />
                            </div>
                            <div>
                                <label style={styles.label}>Hasło</label>
                                <input style={styles.input} type="password" value={haslo} onChange={(e) => setHaslo(e.target.value)} required />
                            </div>
                            <button className="gf-btn" type="submit" disabled={isSubmitting} style={{ ...styles.btnPrimary, marginTop: "6px" }}>
                                Zaloguj się
                            </button>
                            <button
                                className="gf-btn"
                                type="button"
                                style={styles.btnGhost}
                                onClick={() => setAuthMode("register")}
                            >
                                Rejestracja nowego pracownika
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                                <div>
                                    <label style={styles.label}>Imię</label>
                                    <input style={styles.input} value={imie} onChange={(e) => setImie(e.target.value)} required />
                                </div>
                                <div>
                                    <label style={styles.label}>Nazwisko</label>
                                    <input style={styles.input} value={nazwisko} onChange={(e) => setNazwisko(e.target.value)} required />
                                </div>
                            </div>
                            <div>
                                <label style={styles.label}>Stanowisko</label>
                                <select style={styles.input} value={rola} onChange={(e) => setRola(e.target.value)}>
                                    <option value="MENEDZER">Menedżer (Administrator)</option>
                                    <option value="KELNER">Kelner</option>
                                    <option value="KUCHARZ">Kucharz</option>
                                </select>
                            </div>
                            <div>
                                <label style={styles.label}>Login</label>
                                <input style={styles.input} value={login} onChange={(e) => setLogin(e.target.value)} required />
                            </div>
                            <div>
                                <label style={styles.label}>Hasło</label>
                                <input style={styles.input} type="password" value={haslo} onChange={(e) => setHaslo(e.target.value)} required />
                            </div>
                            <button className="gf-btn" type="submit" disabled={isSubmitting} style={{ ...styles.btnPrimary, marginTop: "6px" }}>
                                Utwórz konto
                            </button>
                            <button
                                className="gf-btn"
                                type="button"
                                style={styles.btnGhost}
                                onClick={() => setAuthMode("login")}
                            >
                                Powrót do logowania
                            </button>
                        </form>
                    )}
                </div>
            </div>
        );
    }

    const kategorieMenu = [...new Set(menu.map((m) => m.kategoria))];
    const strefyLista = [...new Set(stoliki.map((s) => s.strefa))];
    const wybranyStolik = stoliki.find((s) => s.id_stolika === wybranyStolikId) || stoliki[0];
    const aktywneZamowienieStolika = zamowienia.find((z) => z.id_stolika === wybranyStolikId);
    const rezerwacjeStolika = rezerwacje.filter((r) => r.stolik_id === wybranyStolikId && r.status === "POTWIERDZONA");

    const niskieStany = magazyn.filter((m) => m.status_zapasu !== "OK").length;
    const oczekujaceDostawy = dostawy.filter((d) => d.status === "OCZEKUJE");
    const pracujacyTeraz = team.filter((t) => t.na_zmianie);

    const filtrowanyTeam = team.filter((p) => {
        const pasujeRola = filtrTeamRola === "WSZYSCY" || p.rola === filtrTeamRola;
        const fraza = szukajTeam.trim().toLowerCase();
        const pasujeTekst = !fraza || `${p.imie} ${p.nazwisko}`.toLowerCase().includes(fraza);
        return pasujeRola && pasujeTekst;
    });

    const statusBadge = (status) => {
        if (status === "WOLNY") return { bg: "rgba(16, 185, 129, 0.16)", border: "1px solid rgba(16, 185, 129, 0.45)", text: "#34d399", label: "Wolny" };
        if (status === "ZAREZERWOWANY") return { bg: "rgba(245, 158, 11, 0.16)", border: "1px solid rgba(245, 158, 11, 0.45)", text: "#fbbf24", label: "Zarezerwowany" };
        return { bg: "rgba(239, 68, 68, 0.16)", border: "1px solid rgba(239, 68, 68, 0.45)", text: "#f87171", label: "Zajęty" };
    };

    const rolaBadge = (r) => {
        if (r === "MENEDZER") return { bg: "rgba(245, 158, 11, 0.15)", border: "1px solid rgba(245, 158, 11, 0.35)", text: "#fbbf24", label: "Menedżer" };
        if (r === "KUCHARZ") return { bg: "rgba(59, 130, 246, 0.15)", border: "1px solid rgba(59, 130, 246, 0.35)", text: "#60a5fa", label: "Kucharz" };
        return { bg: "rgba(168, 85, 247, 0.15)", border: "1px solid rgba(168, 85, 247, 0.35)", text: "#c084fc", label: "Kelner" };
    };

    const maxDniAktualnyMiesiac = getDniWMiesiacu(rezRok, rezMiesiac);
    const dniSzybkie = [
        { label: "Dzisiaj", offset: 0 },
        { label: "Jutro", offset: 1 },
        { label: "Pojutrze", offset: 2 },
    ];

    const formularzRezerwacjiSekcja = (
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div>
                <label style={styles.label}>Dzień przyjścia</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px", marginBottom: "8px" }}>
                    {dniSzybkie.map((d) => {
                        const p = getDataParts(d.offset);
                        const active = rezDzien === p.dzien && rezMiesiac === p.miesiac && rezRok === p.rok;
                        return (
                            <button
                                key={d.label}
                                type="button"
                                className="gf-btn"
                                onClick={() => ustawSzybkiDzien(d.offset)}
                                style={{
                                    padding: "8px 6px",
                                    borderRadius: "8px",
                                    fontSize: "12px",
                                    fontWeight: "700",
                                    cursor: "pointer",
                                    background: active ? "rgba(245, 158, 11, 0.2)" : "#0b1120",
                                    color: active ? "#fbbf24" : "#94a3b8",
                                    border: active ? "1px solid #f59e0b" : "1px solid #334155",
                                }}
                            >
                                {d.label}
                            </button>
                        );
                    })}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "78px 1fr 94px", gap: "8px" }}>
                    <select
                        style={styles.input}
                        value={rezDzien}
                        onChange={(e) => setRezDzien(Number(e.target.value))}
                    >
                        {Array.from({ length: maxDniAktualnyMiesiac }).map((_, i) => (
                            <option key={i + 1} value={i + 1}>
                                {String(i + 1).padStart(2, "0")}
                            </option>
                        ))}
                    </select>

                    <select
                        style={styles.input}
                        value={rezMiesiac}
                        onChange={(e) => zmienMiesiacLubRok(Number(e.target.value), rezRok)}
                    >
                        {MIESIACE.map((m) => (
                            <option key={m.val} value={m.val}>
                                {m.label}
                            </option>
                        ))}
                    </select>

                    <select
                        style={styles.input}
                        value={rezRok}
                        onChange={(e) => zmienMiesiacLubRok(rezMiesiac, Number(e.target.value))}
                    >
                        {LATA.map((r) => (
                            <option key={r} value={r}>
                                {r}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div>
                <label style={styles.label}>Godzina przyjścia: <span style={{ color: "#fbbf24" }}>{wybranaGodzina}</span></label>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "6px", maxHeight: "148px", overflowY: "auto", paddingRight: "2px" }}>
                    {GODZINY_SLOTY.map((g) => {
                        const active = wybranaGodzina === g;
                        const wPrzeszlosci = czySlotWPrzeszlosci(rezRok, rezMiesiac, rezDzien, g);
                        return (
                            <button
                                key={g}
                                type="button"
                                disabled={wPrzeszlosci}
                                className="gf-btn"
                                onClick={() => setWybranaGodzina(g)}
                                style={{
                                    padding: "7px 4px",
                                    borderRadius: "8px",
                                    fontSize: "12px",
                                    fontWeight: "700",
                                    cursor: wPrzeszlosci ? "not-allowed" : "pointer",
                                    opacity: wPrzeszlosci ? 0.35 : 1,
                                    background: active ? "#f59e0b" : "#0b1120",
                                    color: active ? "#0b1120" : "#cbd5e1",
                                    border: active ? "1px solid #f59e0b" : "1px solid #334155",
                                }}
                            >
                                {g}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div>
                <label style={styles.label}>Gość (opcjonalnie)</label>
                <select style={styles.input} value={klientId} onChange={(e) => setKlientId(e.target.value ? Number(e.target.value) : "")}>
                    <option value="">Bez podawania nazwiska ({liczbaGosci} os.)</option>
                    {klienci.map((k) => (
                        <option key={k.id_klienta} value={k.id_klienta}>{k.nazwa}</option>
                    ))}
                </select>
            </div>

            <button
                className="gf-btn"
                disabled={isSubmitting}
                style={styles.btnPrimary}
                onClick={obsluzRezerwacje}
            >
                Zarezerwuj ({String(rezDzien).padStart(2, "0")}.{String(rezMiesiac).padStart(2, "0")}, {wybranaGodzina})
            </button>
        </div>
    );

    return (
        <div style={styles.page}>
            {toastElement}

            <nav style={styles.navbar}>
                <div style={{ display: "flex", alignItems: "center", gap: "22px", flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#f59e0b", boxShadow: "0 0 12px #f59e0b" }} />
                        <span style={{ fontSize: "20px", fontWeight: "800", letterSpacing: "-0.02em", color: "#f8fafc" }}>
              GastroFlow
            </span>
                    </div>

                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        {[
                            { id: "sala", label: "Sala i Zamówienia" },
                            { id: "menu", label: `Karta Menu (${menu.length})` },
                            {
                                id: "magazyn",
                                label: oczekujaceDostawy.length > 0
                                    ? `Magazyn (${oczekujaceDostawy.length} dost.)`
                                    : niskieStany > 0
                                        ? `Magazyn (${niskieStany} niskie)`
                                        : "Magazyn",
                            },
                            { id: "team", label: `Team (${pracujacyTeraz.length}/${team.length})` },
                            { id: "raporty", label: `Raporty (${historia.length})` },
                        ].map((tab) => {
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    className="gf-btn"
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    style={{
                                        background: isActive ? "#f59e0b" : "transparent",
                                        color: isActive ? "#0b1120" : "#cbd5e1",
                                        border: isActive ? "1px solid #f59e0b" : "1px solid rgba(148, 163, 184, 0.2)",
                                        padding: "8px 15px",
                                        borderRadius: "10px",
                                        fontWeight: isActive ? "700" : "500",
                                        cursor: "pointer",
                                        fontSize: "13px",
                                    }}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <div style={{ fontSize: "12px", color: "#94a3b8", textAlign: "right" }}>
                        <div style={{ fontWeight: "700", color: "#e2e8f0" }}>
                            {zegar.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })}
                        </div>
                        <div>{zegar.toLocaleDateString("pl-PL")}</div>
                    </div>

                    <div style={{ background: "rgba(16, 185, 129, 0.12)", border: "1px solid rgba(16, 185, 129, 0.3)", padding: "8px 14px", borderRadius: "10px", fontSize: "13px" }}>
                        <span style={{ color: "#94a3b8" }}>Utarg: </span>
                        <strong style={{ color: "#34d399", fontSize: "15px" }}>{utarg.toFixed(2)} zł</strong>
                    </div>

                    <div style={{ textAlign: "right", lineHeight: "1.3" }}>
                        <div style={{ fontSize: "13px", fontWeight: "600", color: "#f8fafc" }}>
                            {user.imie} {user.nazwisko}
                        </div>
                        <div style={{ fontSize: "11px", color: "#f59e0b", fontWeight: "600", letterSpacing: "0.04em" }}>
                            {user.rola}
                        </div>
                    </div>

                    <button className="gf-btn" style={styles.btnGhost} onClick={() => setUser(null)}>
                        Wyloguj
                    </button>
                </div>
            </nav>

            <div style={styles.container}>
                {activeTab === "sala" && (
                    <div className="gf-fade" style={{ display: "grid", gridTemplateColumns: "1fr 430px", gap: "24px", alignItems: "start" }}>
                        <div>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px", flexWrap: "wrap", gap: "12px" }}>
                                <div>
                                    <h2 style={{ margin: 0, fontSize: "20px", fontWeight: "800" }}>Mapa Sali Restauracyjnej</h2>
                                    <p style={{ margin: "4px 0 0 0", color: "#94a3b8", fontSize: "13px" }}>
                                        Kliknij wybrany stolik na planie, aby otworzyć rachunek, dodać rezerwację lub nabić pozycje.
                                    </p>
                                </div>
                                <div style={{ display: "flex", gap: "14px", fontSize: "12px" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "#34d399" }}>
                    <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#10b981" }} /> Wolny
                  </span>
                                    <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "#fbbf24" }}>
                    <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#f59e0b" }} /> Zarezerwowany
                  </span>
                                    <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "#f87171" }}>
                    <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#ef4444" }} /> Zajęty
                  </span>
                                </div>
                            </div>

                            {strefyLista.map((strefa) => (
                                <div key={strefa} style={{ marginBottom: "24px" }}>
                                    <div style={{ fontSize: "13px", fontWeight: "700", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "12px" }}>
                                        {strefa}
                                    </div>
                                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: "14px" }}>
                                        {stoliki
                                            .filter((s) => s.strefa === strefa)
                                            .map((s) => {
                                                const badge = statusBadge(s.status);
                                                const isSelected = wybranyStolikId === s.id_stolika;
                                                const zam = zamowienia.find((z) => z.id_stolika === s.id_stolika);
                                                const rezLista = rezerwacje.filter((r) => r.stolik_id === s.id_stolika && r.status === "POTWIERDZONA");
                                                const najblizszaRez = rezLista[0];

                                                return (
                                                    <div
                                                        className="gf-card"
                                                        key={s.id_stolika}
                                                        onClick={() => {
                                                            setWybranyStolikId(s.id_stolika);
                                                            setLiczbaGosci(Math.min(2, s.liczba_miejsc));
                                                        }}
                                                        style={{
                                                            ...styles.card,
                                                            padding: "16px",
                                                            cursor: "pointer",
                                                            textAlign: "center",
                                                            border: isSelected ? "2px solid #f59e0b" : "1px solid rgba(148, 163, 184, 0.14)",
                                                            background: isSelected ? "#18233c" : "#131c31",
                                                        }}
                                                    >
                                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                            <span style={{ fontWeight: "800", fontSize: "15px" }}>Stolik #{s.id_stolika}</span>
                                                            <span style={{ background: badge.bg, border: badge.border, color: badge.text, padding: "3px 9px", borderRadius: "999px", fontSize: "10px", fontWeight: "700" }}>
                                {badge.label}
                              </span>
                                                        </div>

                                                        <TableGraphic pojemnosc={s.liczba_miejsc} status={s.status} />

                                                        {zam && (
                                                            <div style={{ marginTop: "6px", fontSize: "13px", fontWeight: "700", color: "#34d399" }}>
                                                                {zam.kwota_total.toFixed(2)} zł ({zam.liczba_gosci} os.)
                                                            </div>
                                                        )}
                                                        {najblizszaRez && !zam && (
                                                            <div style={{ marginTop: "6px", fontSize: "12px", color: "#fbbf24" }}>
                                                                {formatDateSafe(najblizszaRez.data_od, { hour: "2-digit", minute: "2-digit" })} • {najblizszaRez.liczba_gosci} os.
                                                                {rezLista.length > 1 ? ` (+${rezLista.length - 1})` : ""}
                                                            </div>
                                                        )}
                                                        {!zam && !najblizszaRez && (
                                                            <div style={{ marginTop: "6px", fontSize: "12px", color: "#64748b" }}>
                                                                Gotowy do obsługi
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {wybranyStolik && (
                            <div style={{ ...styles.card, position: "sticky", top: "84px", border: "1px solid rgba(245, 158, 11, 0.35)", maxHeight: "calc(100vh - 110px)", overflowY: "auto" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #26334d", paddingBottom: "14px", marginBottom: "18px" }}>
                                    <div>
                                        <div style={{ fontSize: "11px", color: "#f59e0b", fontWeight: "700", textTransform: "uppercase" }}>
                                            {wybranyStolik.strefa} • max {wybranyStolik.liczba_miejsc} os.
                                        </div>
                                        <h3 style={{ margin: "2px 0 0 0", fontSize: "20px", fontWeight: "800" }}>
                                            Stolik #{wybranyStolik.id_stolika}
                                        </h3>
                                    </div>
                                    <span
                                        style={{
                                            background: statusBadge(wybranyStolik.status).bg,
                                            border: statusBadge(wybranyStolik.status).border,
                                            color: statusBadge(wybranyStolik.status).text,
                                            padding: "5px 12px",
                                            borderRadius: "999px",
                                            fontSize: "11px",
                                            fontWeight: "700",
                                        }}
                                    >
                    {statusBadge(wybranyStolik.status).label}
                  </span>
                                </div>

                                {wybranyStolik.status === "WOLNY" && (
                                    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                                        <div>
                                            <label style={styles.label}>Liczba gości przy stoliku</label>
                                            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                                                {Array.from({ length: wybranyStolik.liczba_miejsc }).map((_, idx) => {
                                                    const n = idx + 1;
                                                    const active = liczbaGosci === n;
                                                    return (
                                                        <button
                                                            key={n}
                                                            type="button"
                                                            className="gf-btn"
                                                            onClick={() => setLiczbaGosci(n)}
                                                            style={{
                                                                width: "40px",
                                                                height: "40px",
                                                                borderRadius: "10px",
                                                                fontWeight: "700",
                                                                cursor: "pointer",
                                                                background: active ? "#f59e0b" : "#0b1120",
                                                                color: active ? "#0b1120" : "#e2e8f0",
                                                                border: active ? "1px solid #f59e0b" : "1px solid #334155",
                                                            }}
                                                        >
                                                            {n}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        <button
                                            className="gf-btn"
                                            disabled={isSubmitting}
                                            style={styles.btnGreen}
                                            onClick={() =>
                                                wyslijZadanie("POST", "/zamowienia/szybkie-wejscie", {
                                                    stolik_id: wybranyStolik.id_stolika,
                                                    pracownik_id: user.id_pracownika,
                                                    liczba_gosci: liczbaGosci,
                                                })
                                            }
                                        >
                                            Otwórz rachunek od razu ({liczbaGosci} os.)
                                        </button>

                                        <div style={{ borderTop: "1px solid #26334d", paddingTop: "16px", display: "flex", flexDirection: "column", gap: "14px" }}>
                                            <div style={{ fontSize: "13px", fontWeight: "700", color: "#fbbf24" }}>
                                                Lub zarezerwuj na konkretną godzinę
                                            </div>
                                            {formularzRezerwacjiSekcja}
                                        </div>
                                    </div>
                                )}

                                {wybranyStolik.status === "ZAREZERWOWANY" && (
                                    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                                        <div style={{ fontSize: "12px", fontWeight: "700", color: "#fbbf24", textTransform: "uppercase" }}>
                                            Aktywne rezerwacje ({rezerwacjeStolika.length})
                                        </div>

                                        {rezerwacjeStolika.map((rez) => (
                                            <div key={rez.id_rezerwacji} style={{ background: "#0b1120", padding: "14px", borderRadius: "12px", border: "1px solid #26334d", fontSize: "13px", lineHeight: "1.6", display: "flex", flexDirection: "column", gap: "10px" }}>
                                                <div>
                                                    <div>Gość: <strong>{rez.klient}</strong></div>
                                                    <div>Liczba osób: <strong>{rez.liczba_gosci} os.</strong></div>
                                                    <div>
                                                        Termin:{" "}
                                                        <strong style={{ color: "#fbbf24" }}>
                                                            {formatDateSafe(rez.data_od, { dateStyle: "short", timeStyle: "short" })}
                                                        </strong>
                                                    </div>
                                                </div>

                                                <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "8px" }}>
                                                    <button
                                                        className="gf-btn"
                                                        disabled={isSubmitting}
                                                        style={{ ...styles.btnGreen, padding: "9px 12px", fontSize: "12px" }}
                                                        onClick={() =>
                                                            wyslijZadanie("POST", "/zamowienia/otworz", {
                                                                rezerwacja_id: rez.id_rezerwacji,
                                                                pracownik_id: user.id_pracownika,
                                                            })
                                                        }
                                                    >
                                                        Otwórz rachunek
                                                    </button>

                                                    <button
                                                        className="gf-btn"
                                                        disabled={isSubmitting}
                                                        style={{ ...styles.btnDanger, padding: "9px 12px", fontSize: "12px" }}
                                                        onClick={() => wyslijZadanie("POST", `/rezerwacje/${rez.id_rezerwacji}/anuluj`)}
                                                    >
                                                        Anuluj
                                                    </button>
                                                </div>
                                            </div>
                                        ))}

                                        <div style={{ borderTop: "1px solid #26334d", paddingTop: "14px", display: "flex", flexDirection: "column", gap: "12px" }}>
                                            <div style={{ fontSize: "13px", fontWeight: "700", color: "#cbd5e1" }}>
                                                Dodaj kolejną rezerwację na inną godzinę
                                            </div>
                                            {formularzRezerwacjiSekcja}
                                        </div>
                                    </div>
                                )}

                                {wybranyStolik.status === "ZAJETY" && aktywneZamowienieStolika && (
                                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0b1120", padding: "12px 14px", borderRadius: "12px", border: "1px solid #26334d" }}>
                                            <div>
                                                <div style={{ fontSize: "12px", color: "#94a3b8" }}>Rachunek #{aktywneZamowienieStolika.id_zamowienia} • {aktywneZamowienieStolika.liczba_gosci} os.</div>
                                                <div style={{ fontSize: "20px", fontWeight: "800", color: "#34d399" }}>
                                                    {aktywneZamowienieStolika.kwota_total.toFixed(2)} zł
                                                </div>
                                            </div>
                                            <button
                                                className="gf-btn"
                                                disabled={isSubmitting}
                                                style={styles.btnDanger}
                                                onClick={() => wyslijZadanie("DELETE", `/zamowienia/${aktywneZamowienieStolika.id_zamowienia}`)}
                                            >
                                                Usuń rachunek
                                            </button>
                                        </div>

                                        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                            <label style={styles.label}>Dodaj pozycję z karty</label>
                                            <select style={styles.input} value={pozycjaId} onChange={(e) => setPozycjaId(Number(e.target.value))}>
                                                {kategorieMenu.map((kat) => (
                                                    <optgroup key={kat} label={kat}>
                                                        {menu
                                                            .filter((m) => m.kategoria === kat)
                                                            .map((m) => (
                                                                <option key={m.id_pozycji} value={m.id_pozycji}>
                                                                    {m.nazwa} — {m.cena.toFixed(2)} zł
                                                                </option>
                                                            ))}
                                                    </optgroup>
                                                ))}
                                            </select>
                                            <div style={{ display: "flex", gap: "8px" }}>
                                                <input
                                                    style={{ ...styles.input, width: "80px" }}
                                                    type="number"
                                                    min="1"
                                                    step="1"
                                                    value={ilosc}
                                                    onChange={(e) => setIlosc(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                                                />
                                                <button
                                                    className="gf-btn"
                                                    disabled={isSubmitting}
                                                    style={{ ...styles.btnPrimary, flex: 1 }}
                                                    onClick={() => {
                                                        if (ilosc < 1) {
                                                            pokazToast("error", "Ilość musi wynosić co najmniej 1.");
                                                            return;
                                                        }
                                                        wyslijZadanie("POST", "/zamowienia/dodaj-pozycje", {
                                                            zamowienie_id: aktywneZamowienieStolika.id_zamowienia,
                                                            pozycja_id: pozycjaId,
                                                            ilosc,
                                                        });
                                                    }}
                                                >
                                                    + Nabij na stolik
                                                </button>
                                            </div>
                                        </div>

                                        <div style={{ background: "#0b1120", borderRadius: "12px", border: "1px solid #26334d", padding: "12px", maxHeight: "230px", overflowY: "auto" }}>
                                            <div style={{ fontSize: "11px", fontWeight: "700", color: "#94a3b8", textTransform: "uppercase", marginBottom: "8px" }}>
                                                Pozycje na paragonie ({pozycjeRachunku.length})
                                            </div>
                                            {pozycjeRachunku.length === 0 ? (
                                                <div style={{ color: "#64748b", fontSize: "13px" }}>Brak nabitych pozycji.</div>
                                            ) : (
                                                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                                    {pozycjeRachunku.map((p) => (
                                                        <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "13px", borderBottom: "1px solid rgba(51,65,85,0.4)", paddingBottom: "6px" }}>
                                                            <div>
                                                                <div style={{ fontWeight: "600", color: "#f8fafc" }}>{p.ilosc}× {p.nazwa}</div>
                                                                <div style={{ fontSize: "11px", color: "#94a3b8" }}>{p.wartosc.toFixed(2)} zł</div>
                                                            </div>
                                                            <button
                                                                className="gf-btn"
                                                                disabled={isSubmitting}
                                                                style={{ ...styles.btnDanger, padding: "4px 8px", fontSize: "11px" }}
                                                                onClick={() => wyslijZadanie("DELETE", `/zamowienia/pozycje/${p.id}`)}
                                                            >
                                                                Usuń
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <button
                                            className="gf-btn"
                                            disabled={isSubmitting}
                                            style={styles.btnGreen}
                                            onClick={() => wyslijZadanie("POST", `/zamowienia/${aktywneZamowienieStolika.id_zamowienia}/zamknij`)}
                                        >
                                            Rozlicz i zamknij rachunek ({aktywneZamowienieStolika.kwota_total.toFixed(2)} zł)
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === "menu" && (
                    <div className="gf-fade">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "16px", marginBottom: "24px" }}>
                            <div>
                                <h2 style={{ margin: 0, fontSize: "22px", fontWeight: "800" }}>Karta Dań, Piw i Win</h2>
                                <p style={{ color: "#94a3b8", margin: "6px 0 0 0", fontSize: "14px" }}>
                                    Kuchnia polska, przystawki warzywne, desery owocowe oraz osobne sekcje piw i win.
                                </p>
                            </div>

                            {user.rola === "MENEDZER" && (
                                <form onSubmit={dodajDoMenu} style={{ display: "flex", gap: "10px", flexWrap: "wrap", background: "#131c31", padding: "12px", borderRadius: "14px", border: "1px solid rgba(148, 163, 184, 0.15)" }}>
                                    <input
                                        style={{ ...styles.input, width: "220px" }}
                                        placeholder="Nazwa nowej pozycji"
                                        value={noweDanieNazwa}
                                        onChange={(e) => setNoweDanieNazwa(e.target.value)}
                                        required
                                    />
                                    <select
                                        style={{ ...styles.input, width: "160px" }}
                                        value={noweDanieKategoria}
                                        onChange={(e) => setNoweDanieKategoria(e.target.value)}
                                    >
                                        {kategorieMenu.map((k) => (
                                            <option key={k} value={k}>{k}</option>
                                        ))}
                                    </select>
                                    <input
                                        style={{ ...styles.input, width: "100px" }}
                                        type="number"
                                        step="0.5"
                                        min="1"
                                        placeholder="Cena zł"
                                        value={noweDanieCena}
                                        onChange={(e) => setNoweDanieCena(e.target.value)}
                                        required
                                    />
                                    <button type="submit" disabled={isSubmitting} className="gf-btn" style={{ ...styles.btnPrimary, padding: "10px 16px" }}>
                                        + Dodaj do karty
                                    </button>
                                </form>
                            )}
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: "20px" }}>
                            {kategorieMenu.map((kat) => (
                                <div className="gf-card" key={kat} style={styles.card}>
                                    <h3 style={{ marginTop: 0, marginBottom: "16px", color: "#f59e0b", fontSize: "16px", letterSpacing: "0.02em", borderBottom: "1px solid #26334d", paddingBottom: "12px" }}>
                                        {kat}
                                    </h3>
                                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                                        {menu
                                            .filter((m) => m.kategoria === kat)
                                            .map((item) => (
                                                <div key={item.id_pozycji} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "16px" }}>
                          <span style={{ fontWeight: "500", fontSize: "14px", color: "#e2e8f0", lineHeight: "1.4" }}>
                            {item.nazwa}
                          </span>
                                                    <span style={{ fontWeight: "700", color: "#fbbf24", whiteSpace: "nowrap", fontSize: "14px" }}>
                            {item.cena.toFixed(2)} zł
                          </span>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === "magazyn" && (
                    <div className="gf-fade" style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: "24px", alignItems: "start" }}>
                        <div style={styles.card}>
                            <div style={{ marginBottom: "18px" }}>
                                <h2 style={{ margin: 0, fontSize: "20px", fontWeight: "700" }}>Magazyn Surowców i Alkoholi</h2>
                                <p style={{ color: "#94a3b8", margin: "4px 0 0 0", fontSize: "13px" }}>
                                    Automatycznie pomniejszany przy wydawaniu dań. Przyciski po prawej uzupełniają stan od ręki, a panel obok składa zamówienie u dostawcy.
                                </p>
                            </div>
                            <div style={{ overflowX: "auto" }}>
                                <table style={styles.table}>
                                    <thead>
                                    <tr>
                                        <th style={styles.th}>Składnik</th>
                                        <th style={styles.th}>Stan aktualny</th>
                                        <th style={styles.th}>Status</th>
                                        <th style={styles.th}>Szybkie uzupełnienie</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {magazyn.map((m) => {
                                        const niski = m.status_zapasu !== "OK";
                                        return (
                                            <tr key={m.id_skladnika} style={{ background: niski ? "rgba(239, 68, 68, 0.06)" : "transparent" }}>
                                                <td style={{ ...styles.td, fontWeight: "600" }}>{m.nazwa}</td>
                                                <td style={styles.td}>{m.stan_magazynowy} {m.jednostka}</td>
                                                <td style={styles.td}>
                            <span
                                style={{
                                    padding: "4px 10px",
                                    borderRadius: "999px",
                                    fontSize: "11px",
                                    fontWeight: "700",
                                    background: !niski ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
                                    border: !niski ? "1px solid rgba(16, 185, 129, 0.35)" : "1px solid rgba(239, 68, 68, 0.35)",
                                    color: !niski ? "#34d399" : "#f87171",
                                }}
                            >
                              {!niski ? "W normie" : "Niski stan"}
                            </span>
                                                </td>
                                                <td style={{ ...styles.td, display: "flex", gap: "6px" }}>
                                                    {[5, 10].map((ile) => (
                                                        <button
                                                            key={ile}
                                                            disabled={isSubmitting}
                                                            className="gf-btn"
                                                            style={{ ...styles.btnGhost, padding: "5px 10px", fontSize: "12px" }}
                                                            onClick={() => wyslijZadanie("POST", "/magazyn/uzupelnij", { skladnik_id: m.id_skladnika, ilosc: ile })}
                                                        >
                                                            +{ile} {m.jednostka}
                                                        </button>
                                                    ))}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                            <div className="gf-card" style={styles.card}>
                                <h3 style={{ marginTop: 0, marginBottom: "8px", fontSize: "16px", color: "#f59e0b" }}>
                                    Zamów dostawę od hurtowni
                                </h3>
                                <p style={{ color: "#94a3b8", fontSize: "13px", marginTop: 0, marginBottom: "16px", lineHeight: "1.4" }}>
                                    Towar pojawi się na liście oczekujących dostaw i trafi na stan dopiero po kliknięciu potwierdzenia odbioru.
                                </p>
                                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                                    <div>
                                        <label style={styles.label}>Surowiec / Alkohol</label>
                                        <select style={styles.input} value={dostawaSkladnikId} onChange={(e) => setDostawaSkladnikId(Number(e.target.value))}>
                                            {magazyn.map((m) => (
                                                <option key={m.id_skladnika} value={m.id_skladnika}>
                                                    {m.nazwa} ({m.stan_magazynowy} {m.jednostka})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label style={styles.label}>Ilość dostawy</label>
                                        <input
                                            style={styles.input}
                                            type="number"
                                            step="0.5"
                                            min="0.5"
                                            value={dostawaIlosc}
                                            onChange={(e) => setDostawaIlosc(Math.max(0.5, Number(e.target.value) || 0.5))}
                                        />
                                    </div>
                                    <button
                                        className="gf-btn"
                                        disabled={isSubmitting}
                                        style={styles.btnPrimary}
                                        onClick={() => {
                                            if (dostawaIlosc <= 0) {
                                                pokazToast("error", "Ilość dostawy musi być większa od zera.");
                                                return;
                                            }
                                            wyslijZadanie("POST", "/magazyn/zamow", { skladnik_id: dostawaSkladnikId, ilosc: dostawaIlosc });
                                        }}
                                    >
                                        Złóż zamówienie dostawy
                                    </button>
                                </div>
                            </div>

                            <div className="gf-card" style={styles.card}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                                    <h3 style={{ margin: 0, fontSize: "16px", color: "#f8fafc" }}>
                                        Dostawy w drodze ({oczekujaceDostawy.length})
                                    </h3>
                                </div>

                                {dostawy.length === 0 ? (
                                    <div style={{ color: "#64748b", fontSize: "13px", padding: "12px 0" }}>
                                        Brak zarejestrowanych dostaw.
                                    </div>
                                ) : (
                                    <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxHeight: "380px", overflowY: "auto" }}>
                                        {dostawy.map((d) => {
                                            const oczekuje = d.status === "OCZEKUJE";
                                            return (
                                                <div
                                                    key={d.id_dostawy}
                                                    style={{
                                                        background: "#0b1120",
                                                        border: oczekuje ? "1px solid rgba(245, 158, 11, 0.45)" : "1px solid #26334d",
                                                        borderRadius: "12px",
                                                        padding: "12px",
                                                        opacity: oczekuje ? 1 : 0.65,
                                                    }}
                                                >
                                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                                                        <strong style={{ fontSize: "14px", color: "#f8fafc" }}>
                                                            {d.nazwa} (+{d.ilosc} {d.jednostka})
                                                        </strong>
                                                        <span
                                                            style={{
                                                                fontSize: "10px",
                                                                fontWeight: "700",
                                                                padding: "3px 8px",
                                                                borderRadius: "999px",
                                                                background: oczekuje
                                                                    ? "rgba(245, 158, 11, 0.16)"
                                                                    : d.status === "ODEBRANA"
                                                                        ? "rgba(16, 185, 129, 0.16)"
                                                                        : "rgba(239, 68, 68, 0.16)",
                                                                color: oczekuje ? "#fbbf24" : d.status === "ODEBRANA" ? "#34d399" : "#f87171",
                                                            }}
                                                        >
                              {oczekuje ? "W drodze" : d.status === "ODEBRANA" ? "Odebrana" : "Anulowana"}
                            </span>
                                                    </div>

                                                    <div style={{ fontSize: "11px", color: "#94a3b8", marginBottom: oczekuje ? "10px" : 0 }}>
                                                        Zamówiono: {formatDateSafe(d.data_zamowienia, { dateStyle: "short", timeStyle: "short" })}
                                                        {d.data_odbioru && ` • Odebrano: ${formatDateSafe(d.data_odbioru, { timeStyle: "short" })}`}
                                                    </div>

                                                    {oczekuje && (
                                                        <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "8px" }}>
                                                            <button
                                                                className="gf-btn"
                                                                disabled={isSubmitting}
                                                                style={{ ...styles.btnGreen, padding: "7px 10px", fontSize: "12px" }}
                                                                onClick={() => wyslijZadanie("POST", `/magazyn/dostawy/${d.id_dostawy}/odbierz`)}
                                                            >
                                                                Potwierdź odbiór ✓
                                                            </button>
                                                            <button
                                                                className="gf-btn"
                                                                disabled={isSubmitting}
                                                                style={{ ...styles.btnDanger, padding: "7px 10px", fontSize: "12px" }}
                                                                onClick={() => wyslijZadanie("POST", `/magazyn/dostawy/${d.id_dostawy}/anuluj`)}
                                                            >
                                                                Anuluj
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === "team" && (
                    <div className="gf-fade">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "16px", marginBottom: "24px" }}>
                            <div>
                                <h2 style={{ margin: 0, fontSize: "22px", fontWeight: "800" }}>Zespół Restauracji ({team.length})</h2>
                                <p style={{ color: "#94a3b8", margin: "6px 0 0 0", fontSize: "14px" }}>
                                    Filtruj personel według stanowiska lub wyszukaj po nazwisku.
                                </p>
                            </div>

                            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                                <input
                                    style={{ ...styles.input, width: "210px" }}
                                    placeholder="Szukaj pracownika..."
                                    value={szukajTeam}
                                    onChange={(e) => setSzukajTeam(e.target.value)}
                                />
                                {[
                                    { id: "WSZYSCY", label: `Wszyscy (${team.length})` },
                                    { id: "MENEDZER", label: "Menedżerowie" },
                                    { id: "KELNER", label: "Kelnerzy" },
                                    { id: "KUCHARZ", label: "Kucharze" },
                                ].map((f) => {
                                    const active = filtrTeamRola === f.id;
                                    return (
                                        <button
                                            key={f.id}
                                            className="gf-btn"
                                            onClick={() => setFiltrTeamRola(f.id)}
                                            style={{
                                                background: active ? "#f59e0b" : "rgba(30, 41, 59, 0.8)",
                                                color: active ? "#0b1120" : "#cbd5e1",
                                                border: active ? "1px solid #f59e0b" : "1px solid rgba(148, 163, 184, 0.2)",
                                                padding: "9px 14px",
                                                borderRadius: "10px",
                                                fontWeight: "700",
                                                fontSize: "13px",
                                                cursor: "pointer",
                                            }}
                                        >
                                            {f.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: "18px" }}>
                            {filtrowanyTeam.map((p) => {
                                const badge = rolaBadge(p.rola);
                                const inicjaly = `${p.imie[0]}${p.nazwisko[0]}`.toUpperCase();
                                return (
                                    <div className="gf-card" key={p.id_pracownika} style={{ ...styles.card, opacity: p.na_zmianie ? 1 : 0.68 }}>
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                                <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: p.na_zmianie ? "rgba(16, 185, 129, 0.15)" : "#1e293b", border: p.na_zmianie ? "1px solid rgba(16, 185, 129, 0.4)" : "1px solid #334155", color: p.na_zmianie ? "#34d399" : "#94a3b8", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "800", fontSize: "15px" }}>
                                                    {inicjaly}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: "700", fontSize: "16px", color: "#f8fafc" }}>
                                                        {p.imie} {p.nazwisko}
                                                    </div>
                                                    <div style={{ fontSize: "12px", color: p.na_zmianie ? "#34d399" : "#64748b", fontWeight: "600" }}>
                                                        {p.na_zmianie ? "● Na zmianie" : "○ Poza zmianą"}
                                                    </div>
                                                </div>
                                            </div>
                                            <span style={{ background: badge.bg, border: badge.border, color: badge.text, padding: "4px 10px", borderRadius: "999px", fontSize: "11px", fontWeight: "700" }}>
                        {badge.label}
                      </span>
                                        </div>

                                        <div style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px solid rgba(51, 65, 85, 0.5)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                            <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                                                Przełożony: <strong style={{ color: "#e2e8f0" }}>{p.przelozony}</strong>
                                            </div>
                                            <button
                                                className="gf-btn"
                                                disabled={isSubmitting}
                                                style={p.na_zmianie ? { ...styles.btnGhost, padding: "6px 12px", fontSize: "12px" } : { ...styles.btnPrimary, padding: "6px 12px", fontSize: "12px" }}
                                                onClick={() => wyslijZadanie("POST", `/team/${p.id_pracownika}/zmiana`)}
                                            >
                                                {p.na_zmianie ? "Zakończ zmianę" : "Rozpocznij zmianę"}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {activeTab === "raporty" && (
                    <div className="gf-fade">
                        <div style={{ marginBottom: "24px" }}>
                            <h2 style={{ margin: 0, fontSize: "22px", fontWeight: "800" }}>Raporty i Historia Paragonów</h2>
                            <p style={{ color: "#94a3b8", margin: "6px 0 0 0", fontSize: "14px" }}>
                                Pełny zapis rozliczonych rachunków z wyszczególnieniem wszystkich zamówionych pozycji oraz statystyki sprzedaży.
                            </p>
                        </div>

                        <div style={{ ...styles.card, marginBottom: "24px" }}>
                            <h3 style={{ marginTop: 0, marginBottom: "16px", fontSize: "17px", color: "#f59e0b" }}>
                                Historia zamkniętych rachunków ({historia.length})
                            </h3>
                            {historia.length === 0 ? (
                                <div style={{ color: "#64748b", textAlign: "center", padding: "24px" }}>
                                    Brak rozliczonych rachunków w historii.
                                </div>
                            ) : (
                                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))", gap: "16px" }}>
                                    {historia.map((h) => (
                                        <div key={h.id_zamowienia} style={{ background: "#0b1120", border: "1px solid #26334d", borderRadius: "14px", padding: "18px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "12px" }}>
                                            <div>
                                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px dashed #334155", paddingBottom: "10px", marginBottom: "10px" }}>
                                                    <div>
                                                        <span style={{ fontWeight: "800", fontSize: "15px", color: "#f8fafc" }}>Paragon #{h.id_zamowienia}</span>
                                                        <span style={{ marginLeft: "8px", fontSize: "12px", color: "#94a3b8" }}>
                              Stolik #{h.id_stolika} ({h.liczba_gosci} os.)
                            </span>
                                                    </div>
                                                    <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                            {formatDateSafe(h.data_zamkniecia, { dateStyle: "short", timeStyle: "short" })}
                          </span>
                                                </div>

                                                <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "13px", color: "#e2e8f0" }}>
                                                    {h.pozycje_paragonu.split(" | ").map((poz, idx) => (
                                                        <div key={idx} style={{ display: "flex", justifyContent: "space-between" }}>
                                                            <span>{poz}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            <div style={{ borderTop: "1px dashed #334155", paddingTop: "10px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                <span style={{ fontSize: "12px", color: "#94a3b8", textTransform: "uppercase", fontWeight: "700" }}>Suma zapłacona</span>
                                                <span style={{ fontSize: "17px", fontWeight: "800", color: "#34d399" }}>{h.kwota_total.toFixed(2)} zł</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))", gap: "20px" }}>
                            <div style={styles.card}>
                                <h3 style={{ marginTop: 0, marginBottom: "14px", fontSize: "16px", color: "#f59e0b" }}>
                                    Najpopularniejsze pozycje z karty
                                </h3>
                                <table style={styles.table}>
                                    <thead>
                                    <tr>
                                        <th style={styles.th}>Pozycja</th>
                                        <th style={styles.th}>Kategoria</th>
                                        <th style={styles.th}>Sprzedano</th>
                                        <th style={styles.th}>Przychód</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {analityka.bestsellery.map((b, idx) => (
                                        <tr key={idx}>
                                            <td style={{ ...styles.td, fontWeight: "600" }}>{b.nazwa}</td>
                                            <td style={styles.td}>{b.kategoria}</td>
                                            <td style={styles.td}>{b.sprzedane_szt} szt.</td>
                                            <td style={{ ...styles.td, color: "#34d399", fontWeight: "700" }}>{b.przychod.toFixed(2)} zł</td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>

                            <div style={styles.card}>
                                <h3 style={{ marginTop: 0, marginBottom: "14px", fontSize: "16px", color: "#f59e0b" }}>
                                    Wyniki sprzedaży zespołu
                                </h3>
                                <table style={styles.table}>
                                    <thead>
                                    <tr>
                                        <th style={styles.th}>Pracownik</th>
                                        <th style={styles.th}>Stanowisko</th>
                                        <th style={styles.th}>Rachunki</th>
                                        <th style={styles.th}>Suma sprzedaży</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {analityka.kelnerzy.map((k, idx) => (
                                        <tr key={idx}>
                                            <td style={{ ...styles.td, fontWeight: "600" }}>{k.kelner}</td>
                                            <td style={styles.td}>{k.rola}</td>
                                            <td style={styles.td}>{k.liczba_rachunkow}</td>
                                            <td style={{ ...styles.td, color: "#34d399", fontWeight: "700" }}>{k.suma_sprzedazy.toFixed(2)} zł</td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}