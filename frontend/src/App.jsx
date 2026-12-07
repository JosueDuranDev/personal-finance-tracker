import { useState } from 'react';

import { currentMonth } from './lib/format.js';
import Budgets from './pages/Budgets.jsx';
import Categories from './pages/Categories.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Transactions from './pages/Transactions.jsx';

const TABS = [
  { id: 'dashboard', label: 'Resumen', Page: Dashboard, usesMonth: true },
  { id: 'transactions', label: 'Movimientos', Page: Transactions },
  { id: 'budgets', label: 'Presupuestos', Page: Budgets, usesMonth: true },
  { id: 'categories', label: 'Categorías', Page: Categories },
];

export default function App() {
  const [tabId, setTabId] = useState('dashboard');
  const [month, setMonth] = useState(currentMonth);
  const { Page, usesMonth } = TABS.find((tab) => tab.id === tabId);

  return (
    <div className="app">
      <header>
        <h1>Finanzas personales</h1>
        <nav>
          {TABS.map((tab) => (
            <button
              type="button"
              key={tab.id}
              aria-current={tab.id === tabId ? 'page' : undefined}
              onClick={() => setTabId(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
        {usesMonth && (
          <label className="month">
            Mes
            <input
              type="month"
              value={month}
              // Clearing the field yields "", which the API would reject.
              onChange={(e) => e.target.value && setMonth(e.target.value)}
            />
          </label>
        )}
      </header>
      <main>
        <Page month={month} />
      </main>
    </div>
  );
}
