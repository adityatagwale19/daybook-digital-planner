import { Link } from 'react-router';
import { Card } from '@/components/Card';
import { today } from '@/lib/date';
import { Amount } from './Amount';
import { useMoneyStore } from './moneyStore';
import { monthOf, monthTotals } from './selectors';

/** Today's and this month's spending, for the Today page. */
export function MoneyToday() {
  const transactions = useMoneyStore((s) => s.transactions);
  const budget = useMoneyStore((s) => s.budget);
  const day = today();
  const spentToday = transactions
    .filter((t) => t.type === 'exp' && t.date === day)
    .reduce((s, t) => s + t.amount, 0);
  const { spent } = monthTotals(transactions, monthOf(day));

  if (transactions.length === 0) return null;

  return (
    <Card title="Money">
      <div className="money-today">
        <div>
          <small>Spent today</small>
          <b>
            <Amount value={spentToday} />
          </b>
        </div>
        <div>
          <small>This month</small>
          <b>
            <Amount value={spent} />
            {budget > 0 && (
              <small>
                {' '}
                / <Amount value={budget} />
              </small>
            )}
          </b>
        </div>
      </div>
      <Link to="/money?new=expense" className="link-btn">
        Add an expense
      </Link>
    </Card>
  );
}
