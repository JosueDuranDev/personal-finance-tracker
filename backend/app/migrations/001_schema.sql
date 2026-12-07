-- Money is stored as NUMERIC (never floating point) to avoid rounding errors.

CREATE TABLE categories (
    id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name  VARCHAR(50) NOT NULL CHECK (btrim(name) <> ''),
    kind  VARCHAR(7)  NOT NULL CHECK (kind IN ('income', 'expense')),
    color CHAR(7)     NOT NULL CHECK (color ~ '^#[0-9a-fA-F]{6}$')
);

-- "Food" and "food" are the same category.
CREATE UNIQUE INDEX categories_name_kind_idx ON categories (lower(name), kind);

-- A transaction is income or expense according to its category, so the two
-- can never disagree.
CREATE TABLE transactions (
    id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category_id INTEGER       NOT NULL REFERENCES categories (id) ON DELETE RESTRICT,
    amount      NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    occurred_on DATE          NOT NULL,
    description VARCHAR(200)  NOT NULL DEFAULT '',
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX transactions_occurred_on_idx ON transactions (occurred_on DESC, id DESC);
CREATE INDEX transactions_category_idx ON transactions (category_id);

-- One spending limit per category and month. `month` is always day 1.
CREATE TABLE budgets (
    id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category_id INTEGER        NOT NULL REFERENCES categories (id) ON DELETE CASCADE,
    month       DATE           NOT NULL CHECK (EXTRACT(DAY FROM month) = 1),
    amount      NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    UNIQUE (category_id, month)
);
