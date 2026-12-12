import os
from datetime import datetime, timedelta
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import oracledb

app = FastAPI(title="GastroFlow API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_USER = os.getenv("DB_USER", "GASTRO_ADMIN")
DB_PASSWORD = os.getenv("DB_PASSWORD", "GastroPass123!")
DB_DSN = os.getenv("DB_DSN", "oracle-db:1521/FREEPDB1")


def get_connection():
    return oracledb.connect(user=DB_USER, password=DB_PASSWORD, dsn=DB_DSN)


def handle_oracle_error(e: Exception):
    err_msg = str(e)
    for line in err_msg.splitlines():
        if "ORA-20" in line:
            parts = line.split(":", 1)
            raise HTTPException(status_code=400, detail=parts[1].strip() if len(parts) > 1 else line)
    raise HTTPException(status_code=500, detail=f"Błąd bazy danych: {err_msg}")


class LoginInput(BaseModel):
    login: str
    haslo: str


class RegisterInput(BaseModel):
    imie: str
    nazwisko: str
    rola: str
    login: str
    haslo: str


class RezerwacjaInput(BaseModel):
    stolik_id: int
    klient_id: Optional[int] = None
    data_od: str
    liczba_gosci: int = Field(default=2, gt=0)


class OtworzZamowienieInput(BaseModel):
    rezerwacja_id: int
    pracownik_id: int


class SzybkieWejscieInput(BaseModel):
    stolik_id: int
    pracownik_id: int
    liczba_gosci: int = Field(default=2, gt=0)


class DodajPozycjeInput(BaseModel):
    zamowienie_id: int
    pozycja_id: int
    ilosc: int = Field(gt=0)


class DostawaInput(BaseModel):
    skladnik_id: int
    ilosc: float = Field(gt=0)


class NoweDanieInput(BaseModel):
    nazwa: str
    kategoria: str
    cena: float = Field(gt=0)


@app.post("/api/auth/login")
def login_user(dane: LoginInput):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT id_pracownika, imie, nazwisko, rola, login
                    FROM Pracownik
                    WHERE LOWER(login) = LOWER(:1) AND haslo = :2
                    """,
                    [dane.login.strip(), dane.haslo],
                )
                row = cur.fetchone()
                if not row:
                    raise HTTPException(status_code=401, detail="Nieprawidłowy login lub hasło.")
                return {
                    "id_pracownika": row[0],
                    "imie": row[1],
                    "nazwisko": row[2],
                    "rola": row[3],
                    "login": row[4],
                }
    except HTTPException:
        raise
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/auth/register")
def register_user(dane: RegisterInput):
    if dane.rola not in ("MENEDZER", "KELNER", "KUCHARZ"):
        raise HTTPException(status_code=400, detail="Nieprawidłowa rola pracownika.")
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT COUNT(*) FROM Pracownik WHERE LOWER(login) = LOWER(:1)", [dane.login.strip()])
                if cur.fetchone()[0] > 0:
                    raise HTTPException(status_code=400, detail="Ten login jest już zajęty.")

                cur.execute(
                    """
                    INSERT INTO Pracownik (imie, nazwisko, rola, przelozony_id, login, haslo, na_zmianie)
                    VALUES (:1, :2, :3, 1, :4, :5, 1)
                    """,
                    [dane.imie.strip(), dane.nazwisko.strip(), dane.rola, dane.login.strip(), dane.haslo],
                )
                conn.commit()
                return {"message": f"Konto dla {dane.imie} {dane.nazwisko} zostało utworzone."}
    except HTTPException:
        raise
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.get("/api/stoliki")
def get_stoliki():
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT st.id_stolika, s.nazwa AS strefa, st.pojemnosc, st.status
                    FROM Stolik st
                    JOIN Strefa s ON st.strefa_id = s.id_strefy
                    ORDER BY s.id_strefy, st.id_stolika
                """)
                return [
                    {"id_stolika": r[0], "strefa": r[1], "liczba_miejsc": r[2], "status": r[3]}
                    for r in cur.fetchall()
                ]
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.get("/api/klienci")
def get_klienci():
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT id_klienta, imie || ' ' || nazwisko || ' (' || telefon || ')'
                    FROM Klient
                    WHERE telefon != '000000000'
                    ORDER BY nazwisko
                """)
                return [{"id_klienta": r[0], "nazwa": r[1]} for r in cur.fetchall()]
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.get("/api/menu")
def get_menu():
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT id_pozycji, nazwa, kategoria, cena
                    FROM Pozycja_Menu
                    ORDER BY
                        CASE kategoria
                            WHEN 'Przystawki' THEN 1
                            WHEN 'Zupy' THEN 2
                            WHEN 'Dania główne' THEN 3
                            WHEN 'Desery' THEN 4
                            WHEN 'Piwa' THEN 5
                            WHEN 'Wina' THEN 6
                            ELSE 7
                        END,
                        id_pozycji
                """)
                return [
                    {"id_pozycji": r[0], "nazwa": r[1], "kategoria": r[2], "cena": float(r[3])}
                    for r in cur.fetchall()
                ]
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/menu")
def dodaj_pozycje_menu(dane: NoweDanieInput):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    "INSERT INTO Pozycja_Menu (nazwa, kategoria, cena) VALUES (:1, :2, :3)",
                    [dane.nazwa.strip(), dane.kategoria.strip(), dane.cena],
                )
                conn.commit()
        return {"message": f"Dodano do karty: {dane.nazwa} ({dane.cena:.2f} zł)."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.get("/api/rezerwacje")
def get_rezerwacje():
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT r.id_rezerwacji, r.stolik_id, s.nazwa,
                           CASE WHEN k.telefon = '000000000' THEN 'Gość (' || r.liczba_gosci || ' os.)' ELSE k.imie || ' ' || k.nazwisko END,
                           r.data_od, r.data_do, r.liczba_gosci, r.status
                    FROM Rezerwacja r
                    JOIN Stolik st ON r.stolik_id = st.id_stolika
                    JOIN Strefa s ON st.strefa_id = s.id_strefy
                    JOIN Klient k ON r.klient_id = k.id_klienta
                    WHERE r.status IN ('OCZEKUJACA', 'POTWIERDZONA')
                    ORDER BY r.data_od ASC
                """)
                return [
                    {
                        "id_rezerwacji": r[0],
                        "stolik_id": r[1],
                        "strefa": r[2],
                        "klient": r[3],
                        "data_od": r[4].isoformat(),
                        "data_do": r[5].isoformat(),
                        "liczba_gosci": r[6],
                        "status": r[7],
                    }
                    for r in cur.fetchall()
                ]
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/rezerwacje")
def utworz_rezerwacje(dane: RezerwacjaInput):
    try:
        try:
            parsed_dt = datetime.fromisoformat(dane.data_od)
        except ValueError:
            raise HTTPException(status_code=400, detail="Niepoprawny format daty lub godziny.")

        if parsed_dt.year < 2024 or parsed_dt.year > 2099:
            raise HTTPException(status_code=400, detail="Rok rezerwacji musi mieścić się w przedziale 2024–2099.")

        if parsed_dt < datetime.now() - timedelta(minutes=15):
            raise HTTPException(status_code=400, detail="Nie można utworzyć rezerwacji w przeszłości.")

        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc(
                    "pkg_gastro_flow.utworz_rezerwacje",
                    [dane.stolik_id, dane.klient_id, parsed_dt, dane.liczba_gosci],
                )
        return {"message": f"Stolik {dane.stolik_id} zarezerwowany ({dane.liczba_gosci} os.)."}
    except HTTPException:
        raise
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/rezerwacje/{rezerwacja_id}/anuluj")
def anuluj_rezerwacje(rezerwacja_id: int):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc("pkg_gastro_flow.anuluj_rezerwacje", [rezerwacja_id])
        return {"message": f"Rezerwacja #{rezerwacja_id} została anulowana."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.get("/api/zamowienia/aktywne")
def get_aktywne_zamowienia():
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT id_zamowienia, strefa, id_stolika, liczba_gosci, klient, kelner, data_otwarcia, kwota_total
                    FROM v_aktywne_zamowienia
                    ORDER BY id_zamowienia DESC
                """)
                return [
                    {
                        "id_zamowienia": r[0],
                        "strefa": r[1],
                        "id_stolika": r[2],
                        "liczba_gosci": r[3],
                        "klient": r[4],
                        "kelner": r[5],
                        "data_otwarcia": r[6].isoformat(),
                        "kwota_total": float(r[7]),
                    }
                    for r in cur.fetchall()
                ]
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.get("/api/zamowienia/{zamowienie_id}/pozycje")
def get_pozycje_zamowienia(zamowienie_id: int):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT zi.id_pozycji_zamowienia, pm.nazwa, zi.ilosc, zi.cena_chwilowa, (zi.ilosc * zi.cena_chwilowa)
                    FROM Zamowienie_Item zi
                    JOIN Pozycja_Menu pm ON zi.pozycja_id = pm.id_pozycji
                    WHERE zi.zamowienie_id = :1
                    ORDER BY zi.id_pozycji_zamowienia
                    """,
                    [zamowienie_id],
                )
                return [
                    {
                        "id": r[0],
                        "nazwa": r[1],
                        "ilosc": r[2],
                        "cena": float(r[3]),
                        "wartosc": float(r[4]),
                    }
                    for r in cur.fetchall()
                ]
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.get("/api/zamowienia/historia")
def get_historia_zamowien():
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT id_zamowienia, strefa, id_stolika, liczba_gosci, data_otwarcia, data_zamkniecia, kwota_total, pozycje_paragonu
                    FROM v_historia_zamowien
                    ORDER BY data_zamkniecia DESC
                """)
                return [
                    {
                        "id_zamowienia": r[0],
                        "strefa": r[1],
                        "id_stolika": r[2],
                        "liczba_gosci": r[3],
                        "data_otwarcia": r[4].isoformat(),
                        "data_zamkniecia": r[5].isoformat(),
                        "kwota_total": float(r[6]),
                        "pozycje_paragonu": r[7],
                    }
                    for r in cur.fetchall()
                ]
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/zamowienia/otworz")
def otworz_zamowienie(dane: OtworzZamowienieInput):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc("pkg_gastro_flow.otworz_zamowienie", [dane.rezerwacja_id, dane.pracownik_id])
        return {"message": "Otwarto nowy rachunek z rezerwacji."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/zamowienia/szybkie-wejscie")
def szybkie_wejscie(dane: SzybkieWejscieInput):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc(
                    "pkg_gastro_flow.szybkie_wejscie",
                    [dane.stolik_id, dane.pracownik_id, dane.liczba_gosci],
                )
        return {"message": f"Otwarto rachunek na stoliku #{dane.stolik_id} ({dane.liczba_gosci} os.)."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/zamowienia/dodaj-pozycje")
def dodaj_pozycje(dane: DodajPozycjeInput):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc("pkg_gastro_flow.dodaj_pozycje", [dane.zamowienie_id, dane.pozycja_id, dane.ilosc])
        return {"message": "Dodano pozycję do rachunku."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.delete("/api/zamowienia/pozycje/{item_id}")
def usun_pozycje(item_id: int):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc("pkg_gastro_flow.usun_pozycje", [item_id])
        return {"message": "Usunięto pozycję i przywrócono stan magazynu."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.delete("/api/zamowienia/{zamowienie_id}")
def usun_zamowienie(zamowienie_id: int):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc("pkg_gastro_flow.usun_zamowienie", [zamowienie_id])
        return {"message": f"Usunięto rachunek #{zamowienie_id}, zwrócono składniki i zwolniono stolik."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/zamowienia/{zamowienie_id}/zamknij")
def zamknij_zamowienie(zamowienie_id: int):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc("pkg_gastro_flow.zamknij_zamowienie", [zamowienie_id])
        return {"message": f"Rachunek #{zamowienie_id} rozliczony i zamknięty."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.get("/api/magazyn")
def get_magazyn():
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT id_skladnika, nazwa, stan_magazynowy, jednostka, prog_ostrzegawczy,
                           CASE WHEN stan_magazynowy <= prog_ostrzegawczy THEN 'NISKI' ELSE 'OK' END
                    FROM Skladnik
                    ORDER BY
                        CASE WHEN stan_magazynowy <= prog_ostrzegawczy THEN 0 ELSE 1 END,
                        nazwa
                """)
                return [
                    {
                        "id_skladnika": r[0],
                        "nazwa": r[1],
                        "stan_magazynowy": float(r[2]),
                        "jednostka": r[3],
                        "prog_ostrzegawczy": float(r[4]),
                        "status_zapasu": r[5],
                    }
                    for r in cur.fetchall()
                ]
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.get("/api/magazyn/dostawy")
def get_dostawy():
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT d.id_dostawy, d.skladnik_id, s.nazwa, d.ilosc, s.jednostka,
                           d.status, d.data_zamowienia, d.data_odbioru
                    FROM Dostawa d
                    JOIN Skladnik s ON d.skladnik_id = s.id_skladnika
                    ORDER BY
                        CASE WHEN d.status = 'OCZEKUJE' THEN 0 ELSE 1 END,
                        d.data_zamowienia DESC
                """)
                return [
                    {
                        "id_dostawy": r[0],
                        "skladnik_id": r[1],
                        "nazwa": r[2],
                        "ilosc": float(r[3]),
                        "jednostka": r[4],
                        "status": r[5],
                        "data_zamowienia": r[6].isoformat(),
                        "data_odbioru": r[7].isoformat() if r[7] else None,
                    }
                    for r in cur.fetchall()
                ]
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/magazyn/zamow")
def zamow_dostawe(dane: DostawaInput):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc("pkg_gastro_flow.zamow_dostawe", [dane.skladnik_id, dane.ilosc])
        return {"message": "Złożono zamówienie dostawy. Potwierdź odbiór, gdy towar dotrze."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/magazyn/uzupelnij")
def uzupelnij_magazyn(dane: DostawaInput):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc("pkg_gastro_flow.uzupelnij_magazyn", [dane.skladnik_id, dane.ilosc])
        return {"message": "Uzupełniono stan magazynu od ręki."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/magazyn/dostawy/{dostawa_id}/odbierz")
def odbierz_dostawe(dostawa_id: int):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc("pkg_gastro_flow.odbierz_dostawe", [dostawa_id])
        return {"message": f"Dostawa #{dostawa_id} odebrana i dodana na stan magazynu."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/magazyn/dostawy/{dostawa_id}/anuluj")
def anuluj_dostawe(dostawa_id: int):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc("pkg_gastro_flow.anuluj_dostawe", [dostawa_id])
        return {"message": f"Dostawa #{dostawa_id} została anulowana."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.get("/api/team")
def get_team():
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT p.id_pracownika, p.imie, p.nazwisko, p.rola, p.na_zmianie,
                           NVL(szef.imie || ' ' || szef.nazwisko, 'Zarząd')
                    FROM Pracownik p
                    LEFT JOIN Pracownik szef ON p.przelozony_id = szef.id_pracownika
                    ORDER BY
                        CASE p.rola WHEN 'MENEDZER' THEN 1 WHEN 'KUCHARZ' THEN 2 ELSE 3 END,
                        p.id_pracownika
                """)
                return [
                    {
                        "id_pracownika": r[0],
                        "imie": r[1],
                        "nazwisko": r[2],
                        "rola": r[3],
                        "na_zmianie": bool(r[4]),
                        "przelozony": r[5],
                    }
                    for r in cur.fetchall()
                ]
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/team/{pracownik_id}/zmiana")
def przelacz_zmiane(pracownik_id: int):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    "UPDATE Pracownik SET na_zmianie = CASE WHEN na_zmianie = 1 THEN 0 ELSE 1 END WHERE id_pracownika = :1",
                    [pracownik_id],
                )
                conn.commit()
        return {"message": "Zaktualizowano status zmiany pracownika."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.get("/api/raport/utarg")
def get_utarg():
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                wynik = cur.callfunc("pkg_gastro_flow.oblicz_utarg_dnia", float, [datetime.now()])
        return {"utarg": float(wynik or 0)}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.get("/api/raport/analityka")
def get_analityka():
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT pm.nazwa, pm.kategoria, NVL(SUM(zi.ilosc), 0) AS sprzedane_szt,
                           NVL(SUM(zi.ilosc * zi.cena_chwilowa), 0) AS przychod
                    FROM Pozycja_Menu pm
                    LEFT JOIN Zamowienie_Item zi ON pm.id_pozycji = zi.pozycja_id
                    LEFT JOIN Zamowienie z ON zi.zamowienie_id = z.id_zamowienia AND z.data_zamkniecia IS NOT NULL
                    GROUP BY pm.nazwa, pm.kategoria
                    HAVING NVL(SUM(zi.ilosc), 0) > 0
                    ORDER BY sprzedane_szt DESC, przychod DESC
                """)
                bestsellery = [
                    {"nazwa": r[0], "kategoria": r[1], "sprzedane_szt": int(r[2]), "przychod": float(r[3])}
                    for r in cur.fetchall()
                ]

                cur.execute("""
                    SELECT p.imie || ' ' || p.nazwisko, p.rola,
                           COUNT(z.id_zamowienia) AS liczba_rachunkow,
                           NVL(SUM(z.kwota_total), 0) AS suma_sprzedazy
                    FROM Pracownik p
                    LEFT JOIN Zamowienie z ON p.id_pracownika = z.pracownik_id AND z.data_zamkniecia IS NOT NULL
                    GROUP BY p.imie, p.nazwisko, p.rola
                    ORDER BY suma_sprzedazy DESC
                """)
                kelnerzy = [
                    {"kelner": r[0], "rola": r[1], "liczba_rachunkow": int(r[2]), "suma_sprzedazy": float(r[3])}
                    for r in cur.fetchall()
                ]

                return {"bestsellery": bestsellery, "kelnerzy": kelnerzy}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)