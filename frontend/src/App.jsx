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
        padding: "14px 40px",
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
        maxWidth: "1320px",
        margin: "0 auto",
        padding: "32px 28px",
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
        fontSize: "12px",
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
        padding: "9px 16px",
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
        fontSize: "12px",
        textTransform: "uppercase",
        letterSpacing: "0.04em",
    },
    td: {
        padding: "14px",
        borderBottom: "1px solid rgba(51, 65, 85, 0.4)",
    },
};

export default function App() {
    const [user, setUser] = useState(null);
    const [authMode, setAuthMode] = useState("login");
    const [activeTab, setActiveTab] = useState("sala");

    const [login, setLogin] = useState("admin");
    const [haslo, setHaslo] = useState("admin123");
    const [imie, setImie] = useState("");
    const [nazwisko, setNazwisko] = useState("");
    const [rola, setRola] = useState("MENEDZER");

    const [stoliki, setStoliki] = useState([]);
    const [klienci, setKlienci] = useState([]);
    const [menu, setMenu] = useState([]);
    const [rezerwacje, setRezerwacje] = useState([]);
    const [zamowienia, setZamowienia] = useState([]);
    const [magazyn, setMagazyn] = useState([]);
    const [team, setTeam] = useState([]);
    const [utarg, setUtarg] = useState(0);

    const [podgladId, setPodgladId] = useState(null);
    const [pozycjeRachunku, setPozycjeRachunku] = useState([]);

    const [komunikat, setKomunikat] = useState("");
    const [blad, setBlad] = useState("");

    const [stolikId, setStolikId] = useState(1);
    const [klientId, setKlientId] = useState(1);
    const [dataOd, setDataOd] = useState("2026-12-08T18:00");
    const [dataDo, setDataDo] = useState("2026-12-08T20:00");
    const [rezerwacjaId, setRezerwacjaId] = useState("");
    const [zamowienieId, setZamowienieId] = useState("");
    const [pozycjaId, setPozycjaId] = useState(1);
    const [ilosc, setIlosc] = useState(1);

    const [dostawaSkladnikId, setDostawaSkladnikId] = useState(1);
    const [dostawaIlosc, setDostawaIlosc] = useState(5);

    const odswiezDane = async () => {
        try {
            const [rStoliki, rKlienci, rMenu, rRez, rZam, rMag, rUtarg, rTeam] = await Promise.all([
                fetch(`${API}/stoliki`).then((r) => r.json()),
                fetch(`${API}/klienci`).then((r) => r.json()),
                fetch(`${API}/menu`).then((r) => r.json()),
                fetch(`${API}/rezerwacje`).then((r) => r.json()),
                fetch(`${API}/zamowienia/aktywne`).then((r) => r.json()),
                fetch(`${API}/magazyn`).then((r) => r.json()),
                fetch(`${API}/raport/utarg`).then((r) => r.json()),
                fetch(`${API}/team`).then((r) => r.json()),
            ]);
            setStoliki(rStoliki);
            setKlienci(rKlienci);
            setMenu(rMenu);
            setRezerwacje(rRez);
            setZamowienia(rZam);
            setMagazyn(rMag);
            setUtarg(rUtarg.utarg);
            setTeam(rTeam);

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
            setBlad("Błąd połączenia z serwerem API.");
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
        setBlad("");
        setKomunikat("");
        try {
            const res = await fetch(`${API}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ login, haslo }),
            });
            const data = await res.json();
            if (!res.ok) {
                setBlad(data.detail || "Błąd logowania");
            } else {
                setUser(data);
            }
        } catch {
            setBlad("Brak połączenia z backendem.");
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setBlad("");
        setKomunikat("");
        try {
            const res = await fetch(`${API}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ imie, nazwisko, rola, login, haslo }),
            });
            const data = await res.json();
            if (!res.ok) {
                setBlad(data.detail || "Błąd rejestracji");
            } else {
                setKomunikat(data.message);
                setAuthMode("login");
            }
        } catch {
            setBlad("Brak połączenia z backendem.");
        }
    };

    const wyslijPost = async (endpoint, body = null) => {
        setKomunikat("");
        setBlad("");
        try {
            const res = await fetch(`${API}${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: body ? JSON.stringify(body) : null,
            });
            const data = await res.json();
            if (!res.ok) {
                setBlad(data.detail || "Operacja odrzucona przez bazę danych");
            } else {
                setKomunikat(data.message);
                odswiezDane();
            }
        } catch {
            setBlad("Nie udało się połączyć z serwerem.");
        }
    };

    if (!user) {
        return (
            <div style={styles.authWrapper}>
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

                    {komunikat && (
                        <div className="gf-fade" style={{ background: "rgba(6, 78, 59, 0.7)", border: "1px solid #059669", color: "#a7f3d0", padding: "12px", borderRadius: "10px", marginBottom: "16px", fontSize: "13px" }}>
                            {komunikat}
                        </div>
                    )}
                    {blad && (
                        <div className="gf-fade" style={{ background: "rgba(127, 29, 29, 0.7)", border: "1px solid #dc2626", color: "#fecaca", padding: "12px", borderRadius: "10px", marginBottom: "16px", fontSize: "13px" }}>
                            {blad}
                        </div>
                    )}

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
                                onClick={() => {
                                    setAuthMode("register");
                                    setBlad("");
                                    setKomunikat("");
                                }}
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
                                onClick={() => {
                                    setAuthMode("login");
                                    setBlad("");
                                }}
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
            <nav style={styles.navbar}>
                <div style={{ display: "flex", alignItems: "center", gap: "24px", flexWrap: "wrap" }}>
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
                                        padding: "8px 16px",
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

                <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
                    <div style={{ background: "rgba(16, 185, 129, 0.12)", border: "1px solid rgba(16, 185, 129, 0.3)", padding: "8px 16px", borderRadius: "10px", fontSize: "13px" }}>
                        <span style={{ color: "#94a3b8" }}>Utarg dnia: </span>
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
                {komunikat && (
                    <div className="gf-fade" style={{ background: "rgba(6, 78, 59, 0.65)", border: "1px solid #10b981", color: "#a7f3d0", padding: "14px 18px", borderRadius: "12px", marginBottom: "24px", fontSize: "14px" }}>
                        {komunikat}
                    </div>
                )}
                {blad && (
                    <div className="gf-fade" style={{ background: "rgba(127, 29, 29, 0.65)", border: "1px solid #ef4444", color: "#fecaca", padding: "14px 18px", borderRadius: "12px", marginBottom: "24px", fontSize: "14px", fontWeight: "500" }}>
                        {blad}
                    </div>
                )}

                {/* ZAKŁADKA 1: SALA I ZAMÓWIENIA */}
                {activeTab === "sala" && (
                    <div className="gf-fade">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "14px" }}>
                            <h2 style={{ margin: 0, fontSize: "18px", fontWeight: "700", color: "#f8fafc" }}>
                                Stoliki w restauracji
                            </h2>
                            <span style={{ fontSize: "12px", color: "#64748b" }}>
                Kliknij stolik, aby wybrać go do rezerwacji
              </span>
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px", marginBottom: "28px" }}>
                            {stoliki.map((s) => {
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
                                <h3 style={{ marginTop: 0, marginBottom: "18px", fontSize: "16px", color: "#f8fafc" }}>
                                    Nowa rezerwacja
                                </h3>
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
                                        onClick={() => wyslijPost("/rezerwacje", { stolik_id: stolikId, klient_id: klientId, data_od: dataOd, data_do: dataDo })}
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
                                        onClick={() => rezerwacjaId && wyslijPost("/zamowienia/otworz", { rezerwacja_id: Number(rezerwacjaId), pracownik_id: user.id_pracownika })}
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
                                        onClick={() => zamowienieId && wyslijPost("/zamowienia/dodaj-pozycje", { zamowienie_id: Number(zamowienieId), pozycja_id: pozycjaId, ilosc })}
                                    >
                                        Dodaj do rachunku
                                    </button>
                                </div>
                            </div>
                        </div>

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
                                                    <button className="gf-btn" style={styles.btnPrimary} onClick={() => wyslijPost(`/zamowienia/${z.id_zamowienia}/zamknij`)}>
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
                                            </tr>
                                            </thead>
                                            <tbody>
                                            {pozycjeRachunku.map((p) => (
                                                <tr key={p.id}>
                                                    <td style={styles.td}>{p.nazwa}</td>
                                                    <td style={styles.td}>{p.ilosc} szt.</td>
                                                    <td style={styles.td}>{p.cena_chwilowa.toFixed(2)} zł</td>
                                                    <td style={{ ...styles.td, fontWeight: "700", color: "#f8fafc" }}>{p.wartosc.toFixed(2)} zł</td>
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

                {/* ZAKŁADKA 2: KARTA MENU */}
                {activeTab === "menu" && (
                    <div className="gf-fade">
                        <div style={{ marginBottom: "24px" }}>
                            <h2 style={{ margin: 0, fontSize: "22px", fontWeight: "800" }}>Karta Dań, Piw i Win</h2>
                            <p style={{ color: "#94a3b8", margin: "6px 0 0 0", fontSize: "14px" }}>
                                Kuchnia polska, przystawki warzywne, desery owocowe oraz osobne sekcje piw i win.
                            </p>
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

                {/* ZAKŁADKA 3: MAGAZYN */}
                {activeTab === "magazyn" && (
                    <div className="gf-fade" style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "24px", alignItems: "start" }}>
                        <div style={styles.card}>
                            <div style={{ marginBottom: "18px" }}>
                                <h2 style={{ margin: 0, fontSize: "20px", fontWeight: "700" }}>Magazyn Surowców i Alkoholi</h2>
                                <p style={{ color: "#94a3b8", margin: "4px 0 0 0", fontSize: "13px" }}>
                                    Automatycznie pomniejszany przy wydawaniu dań i napojów. Gdy surowiec się skończy, zamów dostawę obok.
                                </p>
                            </div>
                            <div style={{ overflowX: "auto" }}>
                                <table style={styles.table}>
                                    <thead>
                                    <tr>
                                        <th style={styles.th}>Składnik</th>
                                        <th style={styles.th}>Stan aktualny</th>
                                        <th style={styles.th}>Jednostka</th>
                                        <th style={styles.th}>Status</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {magazyn.map((m) => (
                                        <tr key={m.id_skladnika}>
                                            <td style={{ ...styles.td, fontWeight: "600" }}>{m.nazwa}</td>
                                            <td style={styles.td}>{m.stan_magazynowy}</td>
                                            <td style={styles.td}>{m.jednostka}</td>
                                            <td style={styles.td}>
                          <span
                              style={{
                                  padding: "4px 10px",
                                  borderRadius: "999px",
                                  fontSize: "11px",
                                  fontWeight: "700",
                                  background: m.status_zapasu === "OK" ? "rgba(16, 185, 129, 0.15)" : "rgba(245, 158, 11, 0.15)",
                                  border: m.status_zapasu === "OK" ? "1px solid rgba(16, 185, 129, 0.35)" : "1px solid rgba(245, 158, 11, 0.35)",
                                  color: m.status_zapasu === "OK" ? "#34d399" : "#fbbf24",
                              }}
                          >
                            {m.status_zapasu === "OK" ? "W normie" : "Niski stan"}
                          </span>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="gf-card" style={styles.card}>
                            <h3 style={{ marginTop: 0, marginBottom: "8px", fontSize: "16px", color: "#f59e0b" }}>
                                Zamów dostawę do magazynu
                            </h3>
                            <p style={{ color: "#94a3b8", fontSize: "13px", marginTop: 0, marginBottom: "18px", lineHeight: "1.4" }}>
                                Przyjęcie towaru na stan magazynu restauracji.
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
                                    onClick={() => wyslijPost("/magazyn/zamow", { skladnik_id: dostawaSkladnikId, ilosc: dostawaIlosc })}
                                >
                                    Przyjmij dostawę na stan
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* ZAKŁADKA 4: TEAM (PERSONEL NA ZMIANIE) */}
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
                                                onClick={() => wyslijPost(`/team/${p.id_pracownika}/zmiana`)}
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
                                                        onClick={() => wyslijPost(`/team/${p.id_pracownika}/zmiana`)}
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
            </div>
        </div>
    );
}