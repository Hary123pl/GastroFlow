import { useState, useEffect } from "react";

const API = "http://localhost:8000/api";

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
        maxWidth: "1360px",
        margin: "0 auto",
        padding: "28px",
    },
    card: {
        background: "#131c31",
        border: "1px solid rgba(148, 163, 184, 0.12)",
        borderRadius: "16px",
        padding: "24px",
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
        padding: "12px 18px",
        borderRadius: "10px",
        fontWeight: "700",
        cursor: "pointer",
        fontSize: "14px",
        letterSpacing: "0.01em",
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
        background: "rgba(239, 68, 68, 0.14)",
        color: "#f87171",
        border: "1px solid rgba(239, 68, 68, 0.35)",
        padding: "7px 12px",
        borderRadius: "8px",
        fontWeight: "600",
        cursor: "pointer",
        fontSize: "12px",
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

export default function App() {
    const [user, setUser] = useState(null);
    const [authMode, setAuthMode] = useState("login");
    const [activeTab, setActiveTab] = useState("sala");
    const [zegar, setZegar] = useState(new Date());

    const [login, setLogin] = useState("admin");
    const [haslo, setHaslo] = useState("admin123");
    const [imie, setImie] = useState("");
    const [nazwisko, setNazwisko] = useState("");
    const [rola, setRola] = useState("MENEDZER");

    const [stoliki, setStoliki] = useState([]);
    const [filtrStrefy, setFiltrStrefy] = useState("WSZYSTKIE");
    const [klienci, setKlienci] = useState([]);
    const [menu, setMenu] = useState([]);
    const [rezerwacje, setRezerwacje] = useState([]);
    const [zamowienia, setZamowienia] = useState([]);
    const [historia, setHistoria] = useState([]);
    const [magazyn, setMagazyn] = useState([]);
    const [team, setTeam] = useState([]);
    const [analityka, setAnalityka] = useState({ bestsellery: [], kelnerzy: [] });
    const [utarg, setUtarg] = useState(0);

    const [podgladId, setPodgladId] = useState(null);
    const [pozycjeRachunku, setPozycjeRachunku] = useState([]);

    const [toast, setToast] = useState(null);

    const [stolikId, setStolikId] = useState(1);
    const [klientId, setKlientId] = useState(1);
    const [dataOd, setDataOd] = useState("2026-12-08T18:00");
    const [dataDo, setDataDo] = useState("2026-12-08T20:00");
    const [rezerwacjaId, setRezerwacjaId] = useState("");
    const [zamowienieId, setZamowienieId] = useState("");
    const [pozycjaId, setPozycjaId] = useState(1);
    const [ilosc, setIlosc] = useState(1);

    const [pokazNowegoKlienta, setPokazNowegoKlienta] = useState(false);
    const [klientImie, setKlientImie] = useState("");
    const [klientNazwisko, setKlientNazwisko] = useState("");
    const [klientTelefon, setKlientTelefon] = useState("");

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
        const interval = setInterval(() => setZegar(new Date()), 1000);
        return () => clearInterval(interval);
    }, []);

    const odswiezDane = async () => {
        try {
            const [rStoliki, rKlienci, rMenu, rRez, rZam, rHist, rMag, rUtarg, rTeam, rAnalit] = await Promise.all([
                fetch(`${API}/stoliki`).then((r) => r.json()),
                fetch(`${API}/klienci`).then((r) => r.json()),
                fetch(`${API}/menu`).then((r) => r.json()),
                fetch(`${API}/rezerwacje`).then((r) => r.json()),
                fetch(`${API}/zamowienia/aktywne`).then((r) => r.json()),
                fetch(`${API}/zamowienia/historia`).then((r) => r.json()),
                fetch(`${API}/magazyn`).then((r) => r.json()),
                fetch(`${API}/raport/utarg`).then((r) => r.json()),
                fetch(`${API}/team`).then((r) => r.json()),
                fetch(`${API}/raport/analityka`).then((r) => r.json()),
            ]);
            setStoliki(rStoliki);
            setKlienci(rKlienci);
            setMenu(rMenu);
            setRezerwacje(rRez);
            setZamowienia(rZam);
            setHistoria(rHist);
            setMagazyn(rMag);
            setUtarg(rUtarg.utarg);
            setTeam(rTeam);
            setAnalityka(rAnalit);

            const aktywneRez = rRez.filter((r) => r.status === "POTWIERDZONA");
            if (aktywneRez.length > 0 && !aktywneRez.some((r) => r.id_rezerwacji === Number(rezerwacjaId))) {
                setRezerwacjaId(aktywneRez[0].id_rezerwacji);
            } else if (aktywneRez.length === 0) {
                setRezerwacjaId("");
            }

            if (rZam.length > 0 && !rZam.some((z) => z.id_zamowienia === Number(zamowienieId))) {
                setZamowienieId(rZam[0].id_zamowienia);
            } else if (rZam.length === 0) {
                setZamowienieId("");
            }

            if (rKlienci.length > 0 && !rKlienci.some((k) => k.id_klienta === klientId)) {
                setKlientId(rKlienci[0].id_klienta);
            }
            if (rMenu.length > 0 && !rMenu.some((m) => m.id_pozycji === pozycjaId)) {
                setPozycjaId(rMenu[0].id_pozycji);
            }
            if (rMag.length > 0 && !rMag.some((m) => m.id_skladnika === dostawaSkladnikId)) {
                setDostawaSkladnikId(rMag[0].id_skladnika);
            }

            if (podgladId && rZam.some((z) => z.id_zamowienia === podgladId)) {
                zaladujPozycje(podgladId);
            } else {
                setPodgladId(null);
                setPozycjeRachunku([]);
            }
        } catch {
            pokazToast("error", "Błąd połączenia z serwerem API.");
        }
    };

    const zaladujPozycje = async (id) => {
        setPodgladId(id);
        const res = await fetch(`${API}/zamowienia/${id}/pozycje`).then((r) => r.json());
        setPozycjeRachunku(res);
    };

    useEffect(() => {
        if (user) {
            odswiezDane();
        }
    }, [user]);

    const handleLogin = async (e) => {
        e.preventDefault();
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
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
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
        }
    };

    const wyslijZadanie = async (method, endpoint, body = null) => {
        try {
            const res = await fetch(`${API}${endpoint}`, {
                method,
                headers: { "Content-Type": "application/json" },
                body: body ? JSON.stringify(body) : null,
            });
            const data = await res.json();
            if (!res.ok) {
                pokazToast("error", data.detail || "Operacja odrzucona przez bazę danych");
                return false;
            } else {
                pokazToast("success", data.message);
                odswiezDane();
                return true;
            }
        } catch {
            pokazToast("error", "Nie udało się połączyć z serwerem.");
            return false;
        }
    };

    const dodajKlienta = async (e) => {
        e.preventDefault();
        const ok = await wyslijZadanie("POST", "/klienci", {
            imie: klientImie,
            nazwisko: klientNazwisko,
            telefon: klientTelefon,
        });
        if (ok) {
            setKlientImie("");
            setKlientNazwisko("");
            setKlientTelefon("");
            setPokazNowegoKlienta(false);
        }
    };

    const dodajDoMenu = async (e) => {
        e.preventDefault();
        const ok = await wyslijZadanie("POST", "/menu", {
            nazwa: noweDanieNazwa,
            kategoria: noweDanieKategoria,
            cena: Number(noweDanieCena),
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
                            Hospitality & POS Suite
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
                            <button className="gf-btn" type="submit" style={{ ...styles.btnPrimary, marginTop: "6px" }}>
                                Zaloguj się
                            </button>
                            <button
                                className="gf-btn"
                                type="button"
                                style={styles.btnGhost}
                                onClick={() => setAuthMode("register")}
                            >
                                Rejestracja nowego administratora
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
                            <button className="gf-btn" type="submit" style={{ ...styles.btnPrimary, marginTop: "6px" }}>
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
    const strefyLista = ["WSZYSTKIE", ...new Set(stoliki.map((s) => s.strefa))];
    const widoczneStoliki = filtrStrefy === "WSZYSTKIE" ? stoliki : stoliki.filter((s) => s.strefa === filtrStrefy);
    const wolneStolikiCount = stoliki.filter((s) => s.status === "WOLNY").length;
    const potwierdzoneRezerwacje = rezerwacje.filter((r) => r.status === "POTWIERDZONA");
    const niskieStany = magazyn.filter((m) => m.status_zapasu !== "OK").length;
    const pracujacyTeraz = team.filter((t) => t.na_zmianie);
    const pozaZmiana = team.filter((t) => !t.na_zmianie);

    const statusBadge = (status) => {
        if (status === "WOLNY") return { bg: "rgba(16, 185, 129, 0.15)", border: "1px solid rgba(16, 185, 129, 0.35)", text: "#34d399", label: "Wolny" };
        if (status === "ZAREZERWOWANY") return { bg: "rgba(245, 158, 11, 0.15)", border: "1px solid rgba(245, 158, 11, 0.35)", text: "#fbbf24", label: "Zarezerwowany" };
        return { bg: "rgba(239, 68, 68, 0.15)", border: "1px solid rgba(239, 68, 68, 0.35)", text: "#f87171", label: "Zajęty" };
    };

    const rolaBadge = (r) => {
        if (r === "MENEDZER") return { bg: "rgba(245, 158, 11, 0.15)", border: "1px solid rgba(245, 158, 11, 0.35)", text: "#fbbf24", label: "Menedżer" };
        if (r === "KUCHARZ") return { bg: "rgba(59, 130, 246, 0.15)", border: "1px solid rgba(59, 130, 246, 0.35)", text: "#60a5fa", label: "Kucharz" };
        return { bg: "rgba(168, 85, 247, 0.15)", border: "1px solid rgba(168, 85, 247, 0.35)", text: "#c084fc", label: "Kelner" };
    };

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
                            { id: "magazyn", label: niskieStany > 0 ? `Magazyn (${niskieStany} niskie)` : "Magazyn" },
                            { id: "team", label: `Team (${pracujacyTeraz.length}/${team.length})` },
                            { id: "raporty", label: "Raporty" },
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
                            {zegar.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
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
                    <div className="gf-fade">
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginBottom: "28px" }}>
                            <div style={styles.card}>
                                <div style={styles.label}>Wolne stoliki</div>
                                <div style={{ fontSize: "26px", fontWeight: "800", color: "#34d399" }}>
                                    {wolneStolikiCount} <span style={{ fontSize: "14px", color: "#64748b", fontWeight: "500" }}>/ {stoliki.length}</span>
                                </div>
                            </div>
                            <div style={styles.card}>
                                <div style={styles.label}>Oczekujące rezerwacje</div>
                                <div style={{ fontSize: "26px", fontWeight: "800", color: "#fbbf24" }}>
                                    {potwierdzoneRezerwacje.length}
                                </div>
                            </div>
                            <div style={styles.card}>
                                <div style={styles.label}>Otwarte rachunki</div>
                                <div style={{ fontSize: "26px", fontWeight: "800", color: "#60a5fa" }}>
                                    {zamowienia.length}
                                </div>
                            </div>
                            <div style={styles.card}>
                                <div style={styles.label}>Braki magazynowe</div>
                                <div style={{ fontSize: "26px", fontWeight: "800", color: niskieStany > 0 ? "#f87171" : "#34d399" }}>
                                    {niskieStany}
                                </div>
                            </div>
                        </div>

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "14px" }}>
                            <h2 style={{ margin: 0, fontSize: "18px", fontWeight: "700", color: "#f8fafc" }}>
                                Stoliki w restauracji
                            </h2>
                            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                                {strefyLista.map((strefa) => {
                                    const active = filtrStrefy === strefa;
                                    return (
                                        <button
                                            key={strefa}
                                            className="gf-btn"
                                            onClick={() => setFiltrStrefy(strefa)}
                                            style={{
                                                background: active ? "rgba(245, 158, 11, 0.18)" : "rgba(30, 41, 59, 0.7)",
                                                color: active ? "#fbbf24" : "#94a3b8",
                                                border: active ? "1px solid #f59e0b" : "1px solid rgba(148, 163, 184, 0.15)",
                                                padding: "6px 12px",
                                                borderRadius: "999px",
                                                fontSize: "12px",
                                                fontWeight: "600",
                                                cursor: "pointer",
                                            }}
                                        >
                                            {strefa === "WSZYSTKIE" ? `Wszystkie (${stoliki.length})` : strefa}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px", marginBottom: "28px" }}>
                            {widoczneStoliki.map((s) => {
                                const badge = statusBadge(s.status);
                                const isSelected = stolikId === s.id_stolika;
                                return (
                                    <div
                                        className="gf-card"
                                        key={s.id_stolika}
                                        onClick={() => setStolikId(s.id_stolika)}
                                        style={{
                                            ...styles.card,
                                            cursor: "pointer",
                                            border: isSelected ? "1px solid #f59e0b" : "1px solid rgba(148, 163, 184, 0.12)",
                                        }}
                                    >
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                            <span style={{ fontSize: "17px", fontWeight: "700" }}>Stolik {s.id_stolika}</span>
                                            <span style={{ background: badge.bg, border: badge.border, color: badge.text, padding: "4px 10px", borderRadius: "999px", fontSize: "11px", fontWeight: "700" }}>
                        {badge.label}
                      </span>
                                        </div>
                                        <div style={{ color: "#94a3b8", fontSize: "13px", marginTop: "12px" }}>
                                            Strefa: <span style={{ color: "#e2e8f0", fontWeight: "500" }}>{s.strefa}</span>
                                        </div>
                                        <div style={{ color: "#94a3b8", fontSize: "13px", marginTop: "4px" }}>
                                            Pojemność: <span style={{ color: "#e2e8f0", fontWeight: "500" }}>{s.liczba_miejsc} os.</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "20px", marginBottom: "28px" }}>
                            <div className="gf-card" style={styles.card}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
                                    <h3 style={{ margin: 0, fontSize: "16px", color: "#f8fafc" }}>Nowa rezerwacja</h3>
                                    <button
                                        type="button"
                                        className="gf-btn"
                                        style={{ ...styles.btnGhost, padding: "5px 10px", fontSize: "12px" }}
                                        onClick={() => setPokazNowegoKlienta(!pokazNowegoKlienta)}
                                    >
                                        {pokazNowegoKlienta ? "Anuluj" : "+ Nowy gość"}
                                    </button>
                                </div>

                                {pokazNowegoKlienta && (
                                    <form onSubmit={dodajKlienta} className="gf-fade" style={{ background: "#0b1120", padding: "14px", borderRadius: "12px", border: "1px solid #334155", marginBottom: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
                                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                                            <input style={styles.input} placeholder="Imię" value={klientImie} onChange={(e) => setKlientImie(e.target.value)} required />
                                            <input style={styles.input} placeholder="Nazwisko" value={klientNazwisko} onChange={(e) => setKlientNazwisko(e.target.value)} required />
                                        </div>
                                        <input style={styles.input} placeholder="Telefon (np. 500600700)" value={klientTelefon} onChange={(e) => setKlientTelefon(e.target.value)} required />
                                        <button type="submit" className="gf-btn" style={{ ...styles.btnPrimary, padding: "9px" }}>
                                            Zapisz gościa w bazie
                                        </button>
                                    </form>
                                )}

                                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                                    <div>
                                        <label style={styles.label}>Stolik</label>
                                        <select style={styles.input} value={stolikId} onChange={(e) => setStolikId(Number(e.target.value))}>
                                            {stoliki.map((s) => (
                                                <option key={s.id_stolika} value={s.id_stolika}>
                                                    Stolik {s.id_stolika} — {s.strefa} ({s.liczba_miejsc} os.)
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label style={styles.label}>Gość</label>
                                        <select style={styles.input} value={klientId} onChange={(e) => setKlientId(Number(e.target.value))}>
                                            {klienci.map((k) => (
                                                <option key={k.id_klienta} value={k.id_klienta}>{k.nazwa}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label style={styles.label}>Od</label>
                                        <input style={styles.input} type="datetime-local" value={dataOd} onChange={(e) => setDataOd(e.target.value)} />
                                    </div>
                                    <div>
                                        <label style={styles.label}>Do</label>
                                        <input style={styles.input} type="datetime-local" value={dataDo} onChange={(e) => setDataDo(e.target.value)} />
                                    </div>
                                    <button
                                        className="gf-btn"
                                        style={{ ...styles.btnPrimary, marginTop: "4px" }}
                                        onClick={() => wyslijZadanie("POST", "/rezerwacje", { stolik_id: stolikId, klient_id: klientId, data_od: dataOd, data_do: dataDo })}
                                    >
                                        Zarezerwuj stolik
                                    </button>
                                </div>
                            </div>

                            <div className="gf-card" style={styles.card}>
                                <h3 style={{ marginTop: 0, marginBottom: "18px", fontSize: "16px", color: "#f8fafc" }}>
                                    Otwórz rachunek
                                </h3>
                                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                                    <div>
                                        <label style={styles.label}>Oczekująca rezerwacja</label>
                                        <select style={styles.input} value={rezerwacjaId} onChange={(e) => setRezerwacjaId(Number(e.target.value))}>
                                            {potwierdzoneRezerwacje.length === 0 && <option value="">Brak oczekujących rezerwacji</option>}
                                            {potwierdzoneRezerwacje.map((r) => (
                                                <option key={r.id_rezerwacji} value={r.id_rezerwacji}>
                                                    Rezerwacja #{r.id_rezerwacji} — Stolik {r.stolik_id}, {r.klient}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label style={styles.label}>Kelner prowadzący</label>
                                        <div style={{ ...styles.input, color: "#cbd5e1", background: "rgba(11, 17, 32, 0.6)" }}>
                                            {user.imie} {user.nazwisko}
                                        </div>
                                    </div>
                                    <button
                                        className="gf-btn"
                                        disabled={!rezerwacjaId}
                                        style={{ ...styles.btnPrimary, marginTop: "auto", opacity: rezerwacjaId ? 1 : 0.45 }}
                                        onClick={() => rezerwacjaId && wyslijZadanie("POST", "/zamowienia/otworz", { rezerwacja_id: Number(rezerwacjaId), pracownik_id: user.id_pracownika })}
                                    >
                                        Otwórz rachunek przy stoliku
                                    </button>
                                </div>
                            </div>

                            <div className="gf-card" style={styles.card}>
                                <h3 style={{ marginTop: 0, marginBottom: "18px", fontSize: "16px", color: "#f8fafc" }}>
                                    Dodaj pozycję do rachunku
                                </h3>
                                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                                    <div>
                                        <label style={styles.label}>Otwarty rachunek</label>
                                        <select style={styles.input} value={zamowienieId} onChange={(e) => setZamowienieId(Number(e.target.value))}>
                                            {zamowienia.length === 0 && <option value="">Brak otwartych rachunków</option>}
                                            {zamowienia.map((z) => (
                                                <option key={z.id_zamowienia} value={z.id_zamowienia}>
                                                    Rachunek #{z.id_zamowienia} — Stolik {z.id_stolika} ({z.klient})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label style={styles.label}>Pozycja z karty dań</label>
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
                                    </div>
                                    <div>
                                        <label style={styles.label}>Liczba porcji</label>
                                        <input style={styles.input} type="number" min="1" value={ilosc} onChange={(e) => setIlosc(Number(e.target.value))} />
                                    </div>
                                    <button
                                        className="gf-btn"
                                        disabled={!zamowienieId}
                                        style={{ ...styles.btnPrimary, marginTop: "4px", opacity: zamowienieId ? 1 : 0.45 }}
                                        onClick={() => zamowienieId && wyslijZadanie("POST", "/zamowienia/dodaj-pozycje", { zamowienie_id: Number(zamowienieId), pozycja_id: pozycjaId, ilosc })}
                                    >
                                        Dodaj do rachunku
                                    </button>
                                </div>
                            </div>
                        </div>

                        {potwierdzoneRezerwacje.length > 0 && (
                            <div style={{ ...styles.card, marginBottom: "28px" }}>
                                <h3 style={{ marginTop: 0, marginBottom: "12px", fontSize: "16px" }}>
                                    Zaplanowane rezerwacje ({potwierdzoneRezerwacje.length})
                                </h3>
                                <div style={{ overflowX: "auto" }}>
                                    <table style={styles.table}>
                                        <thead>
                                        <tr>
                                            <th style={styles.th}>ID</th>
                                            <th style={styles.th}>Stolik</th>
                                            <th style={styles.th}>Gość</th>
                                            <th style={styles.th}>Termin</th>
                                            <th style={styles.th}>Akcja</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {potwierdzoneRezerwacje.map((r) => (
                                            <tr key={r.id_rezerwacji}>
                                                <td style={{ ...styles.td, fontWeight: "700" }}>#{r.id_rezerwacji}</td>
                                                <td style={styles.td}>Stolik {r.stolik_id}</td>
                                                <td style={styles.td}>{r.klient}</td>
                                                <td style={styles.td}>
                                                    {new Date(r.data_od).toLocaleString("pl-PL", { dateStyle: "short", timeStyle: "short" })} – {new Date(r.data_do).toLocaleTimeString("pl-PL", { timeStyle: "short" })}
                                                </td>
                                                <td style={styles.td}>
                                                    <button
                                                        className="gf-btn"
                                                        style={styles.btnDanger}
                                                        onClick={() => wyslijZadanie("POST", `/rezerwacje/${r.id_rezerwacji}/anuluj`)}
                                                    >
                                                        Anuluj rezerwację
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        <div style={styles.card}>
                            <h3 style={{ marginTop: 0, marginBottom: "14px", fontSize: "16px" }}>
                                Otwarte rachunki w lokalu
                            </h3>
                            <div style={{ overflowX: "auto" }}>
                                <table style={styles.table}>
                                    <thead>
                                    <tr>
                                        <th style={styles.th}>Rachunek</th>
                                        <th style={styles.th}>Strefa</th>
                                        <th style={styles.th}>Stolik</th>
                                        <th style={styles.th}>Gość</th>
                                        <th style={styles.th}>Kelner</th>
                                        <th style={styles.th}>Kwota bieżąca</th>
                                        <th style={styles.th}>Akcje</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {zamowienia.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" style={{ ...styles.td, color: "#64748b", textAlign: "center", padding: "24px" }}>
                                                Brak aktywnych rachunków w tym momencie.
                                            </td>
                                        </tr>
                                    ) : (
                                        zamowienia.map((z) => (
                                            <tr key={z.id_zamowienia}>
                                                <td style={{ ...styles.td, fontWeight: "700" }}>#{z.id_zamowienia}</td>
                                                <td style={styles.td}>{z.strefa}</td>
                                                <td style={styles.td}>Stolik {z.id_stolika}</td>
                                                <td style={styles.td}>{z.klient}</td>
                                                <td style={styles.td}>{z.kelner}</td>
                                                <td style={{ ...styles.td, color: "#34d399", fontWeight: "700", fontSize: "15px" }}>
                                                    {z.kwota_total.toFixed(2)} zł
                                                </td>
                                                <td style={{ ...styles.td, display: "flex", gap: "8px" }}>
                                                    <button className="gf-btn" style={styles.btnGhost} onClick={() => zaladujPozycje(z.id_zamowienia)}>
                                                        Pozycje
                                                    </button>
                                                    <button className="gf-btn" style={styles.btnPrimary} onClick={() => wyslijZadanie("POST", `/zamowienia/${z.id_zamowienia}/zamknij`)}>
                                                        Rozlicz i zamknij
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                    </tbody>
                                </table>
                            </div>

                            {podgladId && (
                                <div className="gf-fade" style={{ marginTop: "20px", padding: "18px", background: "#0b1120", borderRadius: "12px", border: "1px solid #26334d" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                                        <strong style={{ color: "#f59e0b", fontSize: "14px" }}>Szczegóły rachunku #{podgladId}</strong>
                                        <button className="gf-btn" style={{ ...styles.btnGhost, padding: "4px 10px", fontSize: "12px" }} onClick={() => setPodgladId(null)}>
                                            Zamknij podgląd
                                        </button>
                                    </div>
                                    {pozycjeRachunku.length === 0 ? (
                                        <div style={{ color: "#64748b", fontSize: "13px" }}>Rachunek jest jeszcze pusty.</div>
                                    ) : (
                                        <table style={styles.table}>
                                            <thead>
                                            <tr>
                                                <th style={styles.th}>Pozycja</th>
                                                <th style={styles.th}>Ilość</th>
                                                <th style={styles.th}>Cena jednostkowa</th>
                                                <th style={styles.th}>Wartość</th>
                                                <th style={styles.th}>Akcja</th>
                                            </tr>
                                            </thead>
                                            <tbody>
                                            {pozycjeRachunku.map((p) => (
                                                <tr key={p.id}>
                                                    <td style={styles.td}>{p.nazwa}</td>
                                                    <td style={styles.td}>{p.ilosc} szt.</td>
                                                    <td style={styles.td}>{p.cena_chwilowa.toFixed(2)} zł</td>
                                                    <td style={{ ...styles.td, fontWeight: "700", color: "#f8fafc" }}>{p.wartosc.toFixed(2)} zł</td>
                                                    <td style={styles.td}>
                                                        <button
                                                            className="gf-btn"
                                                            style={styles.btnDanger}
                                                            onClick={() => wyslijZadanie("DELETE", `/zamowienia/pozycje/${p.id}`)}
                                                        >
                                                            Usuń
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            </tbody>
                                        </table>
                                    )}
                                </div>
                            )}
                        </div>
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
                                    <button type="submit" className="gf-btn" style={{ ...styles.btnPrimary, padding: "10px 16px" }}>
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
                    <div className="gf-fade" style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "24px", alignItems: "start" }}>
                        <div style={styles.card}>
                            <div style={{ marginBottom: "18px" }}>
                                <h2 style={{ margin: 0, fontSize: "20px", fontWeight: "700" }}>Magazyn Surowców i Alkoholi</h2>
                                <p style={{ color: "#94a3b8", margin: "4px 0 0 0", fontSize: "13px" }}>
                                    Automatycznie pomniejszany przy wydawaniu dań i napojów. Możesz szybko uzupełnić stan przyciskami po prawej.
                                </p>
                            </div>
                            <div style={{ overflowX: "auto" }}>
                                <table style={styles.table}>
                                    <thead>
                                    <tr>
                                        <th style={styles.th}>Składnik</th>
                                        <th style={styles.th}>Stan aktualny</th>
                                        <th style={styles.th}>Status</th>
                                        <th style={styles.th}>Szybka dostawa</th>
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
                                                            className="gf-btn"
                                                            style={{ ...styles.btnGhost, padding: "5px 10px", fontSize: "12px" }}
                                                            onClick={() => wyslijZadanie("POST", "/magazyn/zamow", { skladnik_id: m.id_skladnika, ilosc: ile })}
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

                        <div className="gf-card" style={styles.card}>
                            <h3 style={{ marginTop: 0, marginBottom: "8px", fontSize: "16px", color: "#f59e0b" }}>
                                Zamów dostawę do magazynu
                            </h3>
                            <p style={{ color: "#94a3b8", fontSize: "13px", marginTop: 0, marginBottom: "18px", lineHeight: "1.4" }}>
                                Przyjęcie dowolnej ilości towaru na stan magazynu restauracji.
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
                                    <input style={styles.input} type="number" step="0.5" min="0.5" value={dostawaIlosc} onChange={(e) => setDostawaIlosc(Number(e.target.value))} />
                                </div>
                                <button
                                    className="gf-btn"
                                    style={styles.btnPrimary}
                                    onClick={() => wyslijZadanie("POST", "/magazyn/zamow", { skladnik_id: dostawaSkladnikId, ilosc: dostawaIlosc })}
                                >
                                    Przyjmij dostawę na stan
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === "team" && (
                    <div className="gf-fade">
                        <div style={{ marginBottom: "24px" }}>
                            <h2 style={{ margin: 0, fontSize: "22px", fontWeight: "800" }}>Zespół Restauracji</h2>
                            <p style={{ color: "#94a3b8", margin: "6px 0 0 0", fontSize: "14px" }}>
                                Personel obecny aktualnie na zmianie oraz struktura podległości służbowej.
                            </p>
                        </div>

                        <h3 style={{ fontSize: "15px", color: "#34d399", marginBottom: "14px", display: "flex", alignItems: "center", gap: "8px" }}>
                            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#10b981", boxShadow: "0 0 8px #10b981" }} />
                            Obecnie na zmianie ({pracujacyTeraz.length})
                        </h3>

                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "18px", marginBottom: "32px" }}>
                            {pracujacyTeraz.map((p) => {
                                const badge = rolaBadge(p.rola);
                                const inicjaly = `${p.imie[0]}${p.nazwisko[0]}`.toUpperCase();
                                return (
                                    <div className="gf-card" key={p.id_pracownika} style={styles.card}>
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                                <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "rgba(245, 158, 11, 0.15)", border: "1px solid rgba(245, 158, 11, 0.35)", color: "#fbbf24", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "800", fontSize: "15px" }}>
                                                    {inicjaly}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: "700", fontSize: "16px", color: "#f8fafc" }}>
                                                        {p.imie} {p.nazwisko}
                                                    </div>
                                                    <div style={{ fontSize: "12px", color: "#64748b" }}>
                                                        Login: {p.login || "brak"}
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
                                                style={{ ...styles.btnGhost, padding: "6px 12px", fontSize: "12px" }}
                                                onClick={() => wyslijZadanie("POST", `/team/${p.id_pracownika}/zmiana`)}
                                            >
                                                Zakończ zmianę
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {pozaZmiana.length > 0 && (
                            <>
                                <h3 style={{ fontSize: "15px", color: "#94a3b8", marginBottom: "14px" }}>
                                    Poza zmianą ({pozaZmiana.length})
                                </h3>
                                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "18px" }}>
                                    {pozaZmiana.map((p) => {
                                        const badge = rolaBadge(p.rola);
                                        const inicjaly = `${p.imie[0]}${p.nazwisko[0]}`.toUpperCase();
                                        return (
                                            <div className="gf-card" key={p.id_pracownika} style={{ ...styles.card, opacity: 0.72 }}>
                                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
                                                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                                        <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "#1e293b", border: "1px solid #334155", color: "#94a3b8", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "800", fontSize: "15px" }}>
                                                            {inicjaly}
                                                        </div>
                                                        <div>
                                                            <div style={{ fontWeight: "700", fontSize: "16px", color: "#cbd5e1" }}>
                                                                {p.imie} {p.nazwisko}
                                                            </div>
                                                            <div style={{ fontSize: "12px", color: "#64748b" }}>
                                                                Login: {p.login || "brak"}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <span style={{ background: badge.bg, border: badge.border, color: badge.text, padding: "4px 10px", borderRadius: "999px", fontSize: "11px", fontWeight: "700" }}>
                            {badge.label}
                          </span>
                                                </div>

                                                <div style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px solid rgba(51, 65, 85, 0.5)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                    <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                                                        Przełożony: <strong style={{ color: "#cbd5e1" }}>{p.przelozony}</strong>
                                                    </div>
                                                    <button
                                                        className="gf-btn"
                                                        style={{ ...styles.btnPrimary, padding: "6px 12px", fontSize: "12px" }}
                                                        onClick={() => wyslijZadanie("POST", `/team/${p.id_pracownika}/zmiana`)}
                                                    >
                                                        Rozpocznij zmianę
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        )}
                    </div>
                )}

                {activeTab === "raporty" && (
                    <div className="gf-fade">
                        <div style={{ marginBottom: "24px" }}>
                            <h2 style={{ margin: 0, fontSize: "22px", fontWeight: "800" }}>Raporty i Analityka Sprzedaży</h2>
                            <p style={{ color: "#94a3b8", margin: "6px 0 0 0", fontSize: "14px" }}>
                                Zestawienia agregujące z bazy Oracle: najpopularniejsze pozycje, wyniki personelu oraz historia rozliczonych rachunków.
                            </p>
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))", gap: "20px", marginBottom: "24px" }}>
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

                        <div style={styles.card}>
                            <h3 style={{ marginTop: 0, marginBottom: "14px", fontSize: "16px" }}>
                                Historia zamkniętych rachunków ({historia.length})
                            </h3>
                            <div style={{ overflowX: "auto" }}>
                                <table style={styles.table}>
                                    <thead>
                                    <tr>
                                        <th style={styles.th}>Rachunek</th>
                                        <th style={styles.th}>Strefa</th>
                                        <th style={styles.th}>Stolik</th>
                                        <th style={styles.th}>Gość</th>
                                        <th style={styles.th}>Kelner</th>
                                        <th style={styles.th}>Zamknięto</th>
                                        <th style={styles.th}>Kwota</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {historia.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" style={{ ...styles.td, color: "#64748b", textAlign: "center", padding: "24px" }}>
                                                Brak rozliczonych rachunków w historii.
                                            </td>
                                        </tr>
                                    ) : (
                                        historia.map((h) => (
                                            <tr key={h.id_zamowienia}>
                                                <td style={{ ...styles.td, fontWeight: "700" }}>#{h.id_zamowienia}</td>
                                                <td style={styles.td}>{h.strefa}</td>
                                                <td style={styles.td}>Stolik {h.id_stolika}</td>
                                                <td style={styles.td}>{h.klient}</td>
                                                <td style={styles.td}>{h.kelner}</td>
                                                <td style={styles.td}>
                                                    {new Date(h.data_zamkniecia).toLocaleString("pl-PL", { dateStyle: "short", timeStyle: "short" })}
                                                </td>
                                                <td style={{ ...styles.td, color: "#34d399", fontWeight: "700" }}>
                                                    {h.kwota_total.toFixed(2)} zł
                                                </td>
                                            </tr>
                                        ))
                                    )}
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