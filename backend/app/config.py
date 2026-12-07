"""Runtime configuration, read from environment variables."""

import os
from dataclasses import dataclass

DEFAULT_DATABASE_URL = "postgresql://finance:finance@localhost:5432/finance"


@dataclass(frozen=True)
class Settings:
    database_url: str
    allowed_hosts: list[str]


def get_settings() -> Settings:
    hosts = os.getenv("ALLOWED_HOSTS", "localhost,127.0.0.1")
    return Settings(
        database_url=os.getenv("DATABASE_URL", DEFAULT_DATABASE_URL),
        allowed_hosts=[host.strip() for host in hosts.split(",") if host.strip()],
    )
