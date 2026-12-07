# Cómo contribuir

1. Haz un fork y crea una rama desde `main` (`feat/…`, `fix/…`).
2. Escribe o actualiza los tests de tu cambio.
3. Comprueba en local:
   ```bash
   cd backend && ruff check . && ruff format --check . && pytest
   cd ../frontend && npm test && npm run build
   ```
4. Usa mensajes de commit tipo [Conventional Commits](https://www.conventionalcommits.org/es/).
5. Abre un pull request explicando qué cambia y por qué.

## Convenciones

- Código y comentarios en inglés; textos de la interfaz en español.
- El SQL va en `repositories/` y siempre con parámetros, nunca interpolando valores.
- Los importes son `NUMERIC` / `Decimal`, nunca `float`.
- Un cambio de esquema es un archivo nuevo en `app/migrations/`; no edites los ya publicados.
