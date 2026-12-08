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
    raise HTTPException(status_code=500, detail=msg)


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


@app.get("/api/menu")
def get_menu():
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT id_pozycji, nazwa, cena, kategoria FROM Pozycja_Menu ORDER BY id_pozycji")
            return [
                {"id_pozycji": r[0], "nazwa": r[1], "cena": float(r[2]), "kategoria": r[3]}
                for r in cur.fetchall()
            ]


@app.get("/api/stoliki")
def get_stoliki():
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT st.id_stolika, s.nazwa, st.liczba_miejsc, st.status
                FROM Stolik st
                JOIN Strefa s ON st.strefa_id = s.id_strefy
                ORDER BY st.id_stolika
            """)
            return [
                {"id_stolika": r[0], "strefa": r[1], "liczba_miejsc": r[2], "status": r[3]}
                for r in cur.fetchall()
            ]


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


@app.get("/api/magazyn")
def get_magazyn():
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM v_stan_magazynu ORDER BY id_skladnika")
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


@app.post("/api/rezerwacje")
def utworz_rezerwacje(dane: RezerwacjaInput):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc(
                    "pkg_gastro_flow.utworz_rezerwacje",
                    [dane.stolik_id, dane.klient_id, dane.data_od, dane.data_do],
                )
        return {"message": "Rezerwacja zostala utworzona"}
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
        return {"message": "Zamowienie zostalo otwarte"}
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
        return {"message": "Pozycja zostala dodana do zamowienia"}
    except oracledb.DatabaseError as e:
        handle_oracle_error(e)


@app.post("/api/zamowienia/{zamowienie_id}/zamknij")
def zamknij_zamowienie(zamowienie_id: int):
    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.callproc("pkg_gastro_flow.zamknij_zamowienie", [zamowienie_id])
        return {"message": "Zamowienie zamkniete, stolik zwolniony"}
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