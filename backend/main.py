import os
import oracledb
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="GastroFlow API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_connection():
    return oracledb.connect(
        user=os.getenv("DB_USER", "GASTRO_ADMIN"),
        password=os.getenv("DB_PASSWORD", "gastro123"),
        dsn=os.getenv("DB_DSN", "database:1521/FREEPDB1")
    )

@app.get("/api/health")
def health_check():
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT 'Połączono z Oracle!' FROM dual")
            msg = cur.fetchone()[0]
    return {"status": "ok", "database": msg}

@app.get("/api/menu")
def get_menu():
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT d.id_dania, d.nazwa, d.cena, k.nazwa_kategorii
                FROM dania d
                JOIN kategorie k ON d.id_kategorii = k.id_kategorii
                ORDER BY d.id_dania
            """)
            rows = cur.fetchall()
    return [
        {"id": r[0], "nazwa": r[1], "cena": float(r[2]), "kategoria": r[3]}
        for r in rows
    ]
