"""Application entry point: ``uvicorn app.main:app``."""

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse

from app.config import Settings, get_settings
from app.db import create_pool, run_migrations
from app.errors import AppError, ConflictError, InvalidDataError, NotFoundError
from app.routers import budgets, categories, stats, transactions

_STATUS_BY_ERROR = {
    NotFoundError: status.HTTP_404_NOT_FOUND,
    ConflictError: status.HTTP_409_CONFLICT,
    InvalidDataError: 422,
}


async def handle_app_error(_: Request, exc: AppError) -> JSONResponse:
    return JSONResponse({"detail": str(exc)}, status_code=_STATUS_BY_ERROR.get(type(exc), 400))


def create_app(settings: Settings | None = None) -> FastAPI:
    """Application factory, so tests can supply their own settings."""
    settings = settings or get_settings()

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        app.state.pool = create_pool(settings.database_url)
        app.state.pool.open(wait=True)
        try:
            with app.state.pool.connection() as conn:
                run_migrations(conn)
            yield
        finally:
            app.state.pool.close()

    app = FastAPI(title="Personal Finance Tracker", version="0.1.0", lifespan=lifespan)

    # The API has no authentication. Checking the Host header protects a local
    # instance against DNS rebinding attacks from other websites.
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=settings.allowed_hosts)
    app.add_exception_handler(AppError, handle_app_error)

    for module in (categories, transactions, budgets, stats):
        app.include_router(module.router)

    @app.get("/api/health", tags=["health"])
    def health() -> dict[str, str]:
        return {"status": "ok"}

    return app


app = create_app()
