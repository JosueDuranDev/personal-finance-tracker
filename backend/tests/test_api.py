"""End-to-end tests of the HTTP API against a real PostgreSQL database."""


def category_id(client, name):
    return next(c["id"] for c in client.get("/api/categories").json() if c["name"] == name)


def add_transaction(client, category, amount, day):
    response = client.post(
        "/api/transactions",
        json={"category_id": category_id(client, category), "amount": amount, "occurred_on": day},
    )
    assert response.status_code == 201, response.text
    return response.json()


def test_transaction_lifecycle(client):
    created = add_transaction(client, "Ocio", "20.00", "2026-03-10")
    url = f"/api/transactions/{created['id']}"

    updated = client.put(
        url,
        json={
            "category_id": created["category_id"],
            "amount": "25.50",
            "occurred_on": "2026-03-11",
            "description": "Cine",
        },
    )
    assert updated.json()["amount"] == "25.50"

    assert client.delete(url).status_code == 204
    assert client.delete(url).status_code == 404


def test_statistics_and_budgets(client):
    add_transaction(client, "Nómina", "2000.00", "2026-03-01")
    add_transaction(client, "Alimentación", "300.00", "2026-03-31")
    add_transaction(client, "Alimentación", "99.00", "2026-04-01")  # outside March
    food = category_id(client, "Alimentación")

    budget = client.put(
        "/api/budgets", json={"category_id": food, "month": "2026-03", "amount": "250.00"}
    )
    assert budget.json()["spent"] == "300.00"

    summary = client.get("/api/stats/summary", params={"month": "2026-03"}).json()
    assert summary["balance"] == "1700.00"
    assert summary["savings_rate"] == 85.0

    monthly = client.get("/api/stats/monthly", params={"month": "2026-03", "months": 3}).json()
    assert [row["month"] for row in monthly] == ["2026-01-01", "2026-02-01", "2026-03-01"]

    by_category = client.get("/api/stats/by-category", params={"month": "2026-03"}).json()
    assert [row["total"] for row in by_category] == ["300.00"]


def test_business_rules(client):
    salary = category_id(client, "Nómina")
    add_transaction(client, "Nómina", "1.00", "2026-01-01")

    duplicate = client.post("/api/categories", json={"name": "nómina", "kind": "income"})
    assert duplicate.status_code == 409
    assert client.delete(f"/api/categories/{salary}").status_code == 409

    income_budget = client.put(
        "/api/budgets", json={"category_id": salary, "month": "2026-01", "amount": "10"}
    )
    assert income_budget.status_code == 422

    unknown = client.post(
        "/api/transactions",
        json={"category_id": 999999, "amount": "1", "occurred_on": "2026-01-01"},
    )
    assert unknown.status_code == 422


def test_filters_and_csv_export(client):
    add_transaction(client, "Ocio", "10.00", "2026-01-15")
    add_transaction(client, "Nómina", "500.00", "2026-02-15")

    page = client.get("/api/transactions", params={"kind": "expense"}).json()
    assert page["total"] == 1

    export = client.get("/api/transactions/export.csv", params={"date_from": "2026-02-01"})
    assert export.headers["content-type"].startswith("text/csv")
    assert "500.00" in export.text
    assert "10.00," not in export.text


def test_unknown_host_is_rejected(client):
    assert client.get("/api/health", headers={"host": "evil.example"}).status_code == 400
