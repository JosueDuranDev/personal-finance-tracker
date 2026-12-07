import BudgetList from '../components/BudgetList.jsx';
import CategoryBreakdown from '../components/CategoryBreakdown.jsx';
import { QueryState } from '../components/Feedback.jsx';
import MonthlyChart from '../components/MonthlyChart.jsx';
import SummaryCards from '../components/SummaryCards.jsx';
import { useQuery } from '../hooks/useQuery.js';
import { api } from '../lib/api.js';

export default function Dashboard({ month }) {
  const summary = useQuery((signal) => api.summary(month, signal), month);
  const monthly = useQuery((signal) => api.monthly(month, signal), month);
  const byCategory = useQuery((signal) => api.byCategory(month, signal), month);
  const budgets = useQuery((signal) => api.budgets(month, signal), month);

  return (
    <>
      <QueryState query={summary}>{(data) => <SummaryCards summary={data} />}</QueryState>
      <section className="panel">
        <h2>Últimos 6 meses</h2>
        <QueryState query={monthly}>{(data) => <MonthlyChart data={data} />}</QueryState>
      </section>
      <div className="columns">
        <section className="panel">
          <h2>Gastos por categoría</h2>
          <QueryState query={byCategory}>{(data) => <CategoryBreakdown data={data} />}</QueryState>
        </section>
        <section className="panel">
          <h2>Presupuestos</h2>
          <QueryState query={budgets}>{(data) => <BudgetList budgets={data} />}</QueryState>
        </section>
      </div>
    </>
  );
}
