export function ErrorMessage({ error }) {
  return error ? (
    <p className="error" role="alert">
      {error.message}
    </p>
  ) : null;
}

/** Show a loading or error state until a query has data, then render it. */
export function QueryState({ query, children }) {
  if (query.error) return <ErrorMessage error={query.error} />;
  if (query.data === null) return <p className="muted">Cargando…</p>;
  return children(query.data);
}
