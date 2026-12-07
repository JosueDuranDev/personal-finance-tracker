# Personal Finance Tracker

Aplicación web de código abierto para controlar tus finanzas personales.

![Resumen mensual con datos de ejemplo](docs/dashboard.png)

*Captura con datos de ejemplo.*

## Funciones

- Alta, edición, borrado y filtrado de ingresos y gastos.
- Resumen mensual: balance, tasa de ahorro y comparación con el mes anterior.
- Gráficas de los últimos 6 meses y de gastos por categoría.
- Categorías personalizables y presupuestos mensuales con avisos.
- Exportación a CSV de los movimientos filtrados.
- Tema claro y oscuro, adaptado a móvil.

**Tecnologías:** Python · FastAPI · PostgreSQL · React · Vite · Docker

> [!WARNING]
> La aplicación es **monousuario y no tiene autenticación**. Úsala en tu equipo;
> no la expongas a Internet sin añadir antes autenticación y HTTPS.

## Inicio rápido (Docker)

```bash
cp .env.example .env
docker compose up --build
```

Abre <http://localhost:8080>.

## Desarrollo local

Requisitos: Python 3.12+, Node.js 22+ y Docker (o un PostgreSQL 16 propio).

```bash
# 1. Base de datos
docker compose up -d db

# 2. API (http://localhost:8000, documentación en /docs)
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload

# 3. Interfaz (http://localhost:5173), en otra terminal
cd frontend
npm install
npm run dev
```

Las migraciones se aplican solas al arrancar la API.

| Variable | Valor por defecto | Descripción |
|---|---|---|
| `DATABASE_URL` | `postgresql://finance:finance@localhost:5432/finance` | Conexión a PostgreSQL |
| `ALLOWED_HOSTS` | `localhost,127.0.0.1` | Cabeceras `Host` aceptadas |

Si cambias la contraseña en `.env`, define también `DATABASE_URL` al desarrollar en local.

## Tests

```bash
# Backend. Los tests de API BORRAN los datos de la base indicada: usa una aparte.
docker compose exec db createdb -U finance finance_test
cd backend
TEST_DATABASE_URL=postgresql://finance:finance@localhost:5432/finance_test pytest

# Frontend
cd frontend && npm test
```

Sin `TEST_DATABASE_URL` solo se ejecutan los tests unitarios.

## API

| Método | Ruta | Descripción |
|---|---|---|
| GET, POST | `/api/categories` | Listar y crear categorías |
| PUT, DELETE | `/api/categories/{id}` | Editar y borrar |
| GET, POST | `/api/transactions` | Listar (con filtros y paginación) y crear |
| PUT, DELETE | `/api/transactions/{id}` | Editar y borrar |
| GET | `/api/transactions/export.csv` | Exportar a CSV |
| GET, PUT | `/api/budgets` | Consultar y guardar presupuestos |
| DELETE | `/api/budgets/{id}` | Borrar presupuesto |
| GET | `/api/stats/summary`, `/by-category`, `/monthly` | Estadísticas (bajo `/api/stats`) |

## Estructura

```text
backend/
  app/
    routers/       Endpoints HTTP
    repositories/  Consultas SQL
    migrations/    Esquema de la base de datos
    schemas.py     Validación (Pydantic)
  tests/
frontend/
  src/
    pages/         Pantallas
    components/    Piezas reutilizables
    hooks/         Carga y guardado de datos
    lib/           Cliente de la API y formato
```

## Decisiones de diseño

- **SQL explícito con psycopg 3**, sin ORM: el modelo es pequeño y las consultas se leen tal cual.
- **El tipo (ingreso o gasto) pertenece a la categoría**, así un movimiento no puede contradecirla.
- **Gráficas en SVG y CSS**, sin librerías de gráficos.
- **Una sola moneda** (EUR); se cambia en `frontend/src/lib/format.js`
  y en las etiquetas de los formularios.

## Ideas para el futuro

Autenticación y varios usuarios · importar CSV · movimientos recurrentes · varias monedas.

## Contribuir y licencia

Lee [CONTRIBUTING.md](CONTRIBUTING.md). Licencia [MIT](LICENSE).
