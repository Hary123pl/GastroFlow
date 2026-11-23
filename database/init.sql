ALTER SESSION SET CONTAINER = FREEPDB1;
ALTER SESSION SET CURRENT_SCHEMA = GASTRO_ADMIN;

CREATE TABLE kategorie (
    id_kategorii    NUMBER PRIMARY KEY,
    nazwa_kategorii VARCHAR2(50) NOT NULL
);

CREATE TABLE dania (
    id_dania     NUMBER PRIMARY KEY,
    nazwa        VARCHAR2(100) NOT NULL,
    cena         NUMBER(6,2) NOT NULL,
    id_kategorii NUMBER REFERENCES kategorie(id_kategorii)
);

INSERT INTO kategorie VALUES (1, 'Pizza');
INSERT INTO kategorie VALUES (2, 'Makarony');
INSERT INTO kategorie VALUES (3, 'Desery');

INSERT INTO dania VALUES (1, 'Margherita', 32.00, 1);
INSERT INTO dania VALUES (2, 'Pepperoni', 41.00, 1);
INSERT INTO dania VALUES (3, 'Carbonara', 39.00, 2);
INSERT INTO dania VALUES (4, 'Tiramisu', 22.00, 3);

COMMIT;