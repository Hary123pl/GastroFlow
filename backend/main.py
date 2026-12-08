import os
from datetime import datetime, date
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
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
DB_PASSWORD = os.getenv("DB_PASSWORD", "gastro123")
DB_DSN = os.getenv("DB_DSN", "gastro-db:1521/FREEPDB1")


def get_connection():
    return oracledb.connect(user=DB_USER, password=DB_PASSWORD, dsn=DB_DSN)


def handle_oracle_error(e):
    error_obj, = e.args
    msg = error_obj.message
    if "ORA-20" in msg:
        first_line = msg.splitlines()[0]
        clean_msg = first_line.split(": ", 1)[-1]
        raise HTTPException(status_code=400, detail=clean_msg)
    if "ORA-00001" in msg:
        raise HTTPException(status_code=400, detail="Taki rekord (login, telefon lub nazwa) już istnieje w bazie.")
    raise HTTPException(status_code=500, detail=msg)


class RegisterInput(BaseModel):
    imie: str
    nazwisko: str
    rola: str
    login: str
    haslo: str


class LoginInput(BaseModel):
    login: str
    haslo: str


class KlientInput(BaseModel):
    imie: str
    nazwisko: str
    telefon: str
    email: str = ""


class MenuInput(BaseModel):
    nazwa: str
    kategoria: str
    cena: float


class RezerwacjaInput(BaseModel):
    stolik_id: int
    klient_id: int
    data_od: datetime
    data_do: datetime


class OtworzZamowienieInput(BaseModel):
    rezerwacja_id: int
    pracownik_id: int


class DodajPozycjeInput(BaseModel):
    zamowienie_id: int
    pozycja_id: int
    ilosc: int


class DostawaInput(BaseModel):
    skladnik_id: int
    ilosc: float


@app.post("/api/auth/register")
def register_pracownik(dane: RegisterInput):
    try:
        przelozony = None if dane.rola == "MENEDZER" else 1
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT INTO Pracownik (imie, nazwisko, rola, przelozony_id, login, haslo, na_zmianie)
                    VALUES (:1, :2, :3, :4, :5, :6, 1)
                    """,
                    [dane.imie, dane.nazwisko, dane.rola, przelozony, dane.login, dane.haslo],
                )
            conn.commit()
        return {"message": f"Konto pracownika ({dane.rola}) zostało utworzone."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/auth/login")
def login_pracownik(dane: LoginInput):
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id_pracownika, imie, nazwisko, rola, login
                FROM Pracownik
                WHERE login = :1 AND haslo = :2
                """,
                [dane.login, dane.haslo],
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


@app.get("/api/team")
def get_team():
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT p.id_pracownika,
                       p.imie,
                       p.nazwisko,
                       p.rola,
                       p.login,
                       p.na_zmianie,
                       NVL(m.imie || ' ' || m.nazwisko, 'Zarząd / Brak') AS przelozony
                FROM Pracownik p
                LEFT JOIN Pracownik m ON p.przelozony_id = m.id_pracownika
                ORDER BY p.na_zmianie DESC, p.id_pracownika ASC
            """)
            return [
                {
                    "id_pracownika": r[0],
                    "imie": r[1],
                    "nazwisko": r[2],
                    "rola": r[3],
                    "login": r[4],
                    "na_zmianie": bool(r[5]),
                    "przelozony": r[6],
                }
                for r in cur.fetchall()
            ]


@app.post("/api/team/{pracownik_id}/zmiana")
def toggle_zmiana(pracownik_id: int):
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                UPDATE Pracownik
                SET na_zmianie = CASE WHEN na_zmianie = 1 THEN 0 ELSE 1 END
                WHERE id_pracownika = :1
                """,
                [pracownik_id],
            )
        conn.commit()
    return {"message": "Status zmiany pracownika został zaktualizowany."}


@app.get("/api/menu")
def get_menu():
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT id_pozycji, nazwa, cena, kategoria FROM Pozycja_Menu ORDER BY kategoria, id_pozycji")
            return [
                {"id_pozycji": r[0], "nazwa": r[1], "cena": float(r[2]), "kategoria": r[3]}
                for r in cur.fetchall()
            ]


@app.post("/api/menu")
def add_menu_item(dane: MenuInput):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    "INSERT INTO Pozycja_Menu (nazwa, kategoria, cena) VALUES (:1, :2, :3)",
                    [dane.nazwa, dane.kategoria, dane.cena],
                )
            conn.commit()
        return {"message": f"Dodano '{dane.nazwa}' do karty menu."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.get("/api/stoliki")
def get_stoliki():
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT st.id_stolika, s.nazwa, st.pojemnosc, st.status
                FROM Stolik st
                JOIN Strefa s ON st.strefa_id = s.id_strefy
                ORDER BY st.id_stolika
            """)
            return [
                {"id_stolika": r[0], "strefa": r[1], "liczba_miejsc": r[2], "status": r[3]}
                for r in cur.fetchall()
            ]


@app.get("/api/klienci")
def get_klienci():
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT id_klienta, imie, nazwisko, telefon FROM Klient ORDER BY id_klienta DESC")
            return [
                {"id_klienta": r[0], "nazwa": f"{r[1]} {r[2]} ({r[3]})"}
                for r in cur.fetchall()
            ]


@app.post("/api/klienci")
def add_klient(dane: KlientInput):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    "INSERT INTO Klient (imie, nazwisko, telefon, email) VALUES (:1, :2, :3, :4)",
                    [dane.imie, dane.nazwisko, dane.telefon, dane.email or None],
                )
            conn.commit()
        return {"message": f"Dodano gościa: {dane.imie} {dane.nazwisko}."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.get("/api/rezerwacje")
def get_rezerwacje():
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT r.id_rezerwacji, r.stolik_id, k.imie || ' ' || k.nazwisko, r.data_od, r.data_do, r.status
                FROM Rezerwacja r
                JOIN Klient k ON r.klient_id = k.id_klienta
                ORDER BY r.id_rezerwacji DESC
            """)
            return [
                {
                    "id_rezerwacji": r[0],
                    "stolik_id": r[1],
                    "klient": r[2],
                    "data_od": r[3],
                    "data_do": r[4],
                    "status": r[5],
                }
                for r in cur.fetchall()
            ]


@app.post("/api/rezerwacje/{rezerwacja_id}/anuluj")
def anuluj_rezerwacje(rezerwacja_id: int):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc("pkg_gastro_flow.anuluj_rezerwacje", [rezerwacja_id])
        return {"message": f"Rezerwacja #{rezerwacja_id} została anulowana, a stolik zwolniony."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.get("/api/zamowienia/aktywne")
def get_aktywne_zamowienia():
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM v_aktywne_zamowienia ORDER BY id_zamowienia")
            return [
                {
                    "id_zamowienia": r[0],
                    "strefa": r[1],
                    "id_stolika": r[2],
                    "klient": r[3],
                    "kelner": r[4],
                    "data_otwarcia": r[5],
                    "kwota_total": float(r[6]),
                }
                for r in cur.fetchall()
            ]


@app.get("/api/zamowienia/historia")
def get_historia_zamowien():
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM v_historia_zamowien ORDER BY data_zamkniecia DESC")
            return [
                {
                    "id_zamowienia": r[0],
                    "strefa": r[1],
                    "id_stolika": r[2],
                    "klient": r[3],
                    "kelner": r[4],
                    "data_otwarcia": r[5],
                    "data_zamkniecia": r[6],
                    "kwota_total": float(r[7]),
                }
                for r in cur.fetchall()
            ]


@app.get("/api/zamowienia/{zamowienie_id}/pozycje")
def get_zamowienie_pozycje(zamowienie_id: int):
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT zi.id_pozycji_zamowienia, pm.nazwa, zi.ilosc, zi.cena_chwilowa, (zi.ilosc * zi.cena_chwilowa)
                FROM Zamowienie_Item zi
                JOIN Pozycja_Menu pm ON zi.pozycja_id = pm.id_pozycji
                WHERE zi.zamowienie_id = :1
                ORDER BY zi.id_pozycji_zamowienia
            """, [zamowienie_id])
            return [
                {
                    "id": r[0],
                    "nazwa": r[1],
                    "ilosc": r[2],
                    "cena_chwilowa": float(r[3]),
                    "wartosc": float(r[4]),
                }
                for r in cur.fetchall()
            ]


@app.get("/api/magazyn")
def get_magazyn():
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM v_stan_magazynu ORDER BY nazwa")
            return [
                {
                    "id_skladnika": r[0],
                    "nazwa": r[1],
                    "stan_magazynowy": float(r[2]),
                    "jednostka": r[3],
                    "status_zapasu": r[4],
                }
                for r in cur.fetchall()
            ]


@app.post("/api/magazyn/zamow")
def zamow_dostawe(dane: DostawaInput):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc("pkg_gastro_flow.uzupelnij_magazyn", [dane.skladnik_id, dane.ilosc])
        return {"message": "Dostawa przyjęta — stan magazynowy został zaktualizowany."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/rezerwacje")
def utworz_rezerwacje(dane: RezerwacjaInput):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc(
                    "pkg_gastro_flow.utworz_rezerwacje",
                    [dane.stolik_id, dane.klient_id, dane.data_od, dane.data_do],
                )
        return {"message": "Rezerwacja została utworzona."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/zamowienia/otworz")
def otworz_zamowienie(dane: OtworzZamowienieInput):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc(
                    "pkg_gastro_flow.otworz_zamowienie",
                    [dane.rezerwacja_id, dane.pracownik_id],
                )
        return {"message": "Rachunek został otwarty przy stoliku."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/zamowienia/dodaj-pozycje")
def dodaj_pozycje(dane: DodajPozycjeInput):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc(
                    "pkg_gastro_flow.dodaj_pozycje",
                    [dane.zamowienie_id, dane.pozycja_id, dane.ilosc],
                )
        return {"message": "Pozycja dodana — składniki zdjęto ze stanu."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.delete("/api/zamowienia/pozycje/{item_id}")
def usun_pozycje(item_id: int):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc("pkg_gastro_flow.usun_pozycje", [item_id])
        return {"message": "Pozycja usunięta z rachunku, składniki wróciły na magazyn."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/zamowienia/{zamowienie_id}/zamknij")
def zamknij_zamowienie(zamowienie_id: int):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc("pkg_gastro_flow.zamknij_zamowienie", [zamowienie_id])
        return {"message": "Zamówienie rozliczone, stolik zwolniony."}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.get("/api/raport/utarg")
def get_utarg_dnia(dzien: date = None):
    if dzien is None:
        dzien = date.today()
    with get_connection() as conn:
        with conn.cursor() as cur:
            utarg = cur.callfunc("pkg_gastro_flow.oblicz_utarg_dnia", oracledb.NUMBER, [dzien])
            return {"data": str(dzien), "utarg": float(utarg or 0)}


@app.get("/api/raport/analityka")
def get_analityka():
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT pm.nazwa,
                       pm.kategoria,
                       NVL(SUM(zi.ilosc), 0) AS sprzedane_szt,
                       NVL(SUM(zi.ilosc * zi.cena_chwilowa), 0) AS przychod
                FROM Pozycja_Menu pm
                LEFT JOIN Zamowienie_Item zi ON pm.id_pozycji = zi.pozycja_id
                GROUP BY pm.nazwa, pm.kategoria
                ORDER BY sprzedane_szt DESC, przychod DESC
                FETCH FIRST 8 ROWS ONLY
            """)
            bestsellery = [
                {
                    "nazwa": r[0],
                    "kategoria": r[1],
                    "sprzedane_szt": int(r[2]),
                    "przychod": float(r[3]),
                }
                for r in cur.fetchall()
            ]

            cur.execute("""
                SELECT p.imie || ' ' || p.nazwisko AS kelner,
                       p.rola,
                       COUNT(z.id_zamowienia) AS liczba_rachunkow,
                       NVL(SUM(z.kwota_total), 0) AS suma_sprzedazy
                FROM Pracownik p
                LEFT JOIN Zamowienie z ON p.id_pracownika = z.pracownik_id AND z.data_zamkniecia IS NOT NULL
                GROUP BY p.imie, p.nazwisko, p.rola
                ORDER BY suma_sprzedazy DESC
            """)
            kelnerzy = [
                {
                    "kelner": r[0],
                    "rola": r[1],
                    "liczba_rachunkow": int(r[2]),
                    "suma_sprzedazy": float(r[3]),
                }
                for r in cur.fetchall()
            ]

            return {"bestsellery": bestsellery, "kelnerzy": kelnerzy}