import { FileActions } from '@/components/FileActions';
import { importTransactions } from '@/features/io/pageFiles';
import { useSearchParams } from 'react-router';
import { Eye, EyeOff } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { today } from '@/lib/date';
import { CalculatorsTab } from './CalculatorsTab';
import { MoneyOverview } from './MoneyOverview';
import { RenewalsTab } from './renewals/RenewalsTab';
import { SavingsTab } from './savings/SavingsTab';
import { NetWorthTab } from './NetWorthTab';
import { SalaryTab } from './SalaryTab';
import { TipsTab } from './TipsTab';
import { tipOfTheDay } from './tips';
import { Lightbulb } from 'lucide-react';
import { downloadCsv } from './csv';
import { useMoneyPrivacy } from './privacy';
import { monthOf } from './selectors';
import './MoneyPage.css';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'savings', label: 'Savings challenge' },
  { id: 'renewals', label: 'Renewals' },
  { id: 'networth', label: 'Net worth' },
  { id: 'salary', label: 'Salary split' },
  { id: 'calc', label: 'Calculators' },
  { id: 'tips', label: 'Tips' },
] as const;
type Tab = (typeof TABS)[number]['id'];

export function MoneyPage() {
  const [params, setParams] = useSearchParams();
  const { hidden, toggle } = useMoneyPrivacy();
  const tab: Tab = TABS.some((t) => t.id === params.get('tab'))
    ? (params.get('tab') as Tab)
    : 'overview';
  const month = /^\d{4}-\d{2}$/.test(params.get('m') ?? '') ? params.get('m')! : monthOf(today());
  const newType =
    params.get('new') === 'expense' ? 'exp' : params.get('new') === 'income' ? 'inc' : null;

  const update = (change: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(change)) {
      if (v === null) next.delete(k);
      else next.set(k, v);
    }
    setParams(next, { replace: true });
  };

  return (
    <>
      <PageHeader
        title="Money"
        actions={
          <>
            <button
              type="button"
              className="icon-btn"
              aria-pressed={hidden}
              aria-label={hidden ? 'Show amounts' : 'Hide amounts'}
              onClick={toggle}
            >
              {hidden ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
            </button>
          </>
        }
      />

      <div className="page-files">
        <FileActions
          exports={[{ label: 'All transactions (.csv)', run: downloadCsv }]}
          imports={[
            {
              label: 'Transactions or a bank statement (.csv)',
              accept: '.csv',
              read: importTransactions,
            },
          ]}
        />
      </div>

      {TABS.length > 1 && (
        <div className="tag-filter" role="tablist" aria-label="Money sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className="chip"
              aria-pressed={tab === t.id}
              onClick={() => update({ tab: t.id === 'overview' ? null : t.id })}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {tab === 'overview' && (
        <button type="button" className="tip-today" onClick={() => update({ tab: 'tips' })}>
          <Lightbulb size={18} aria-hidden />
          <p>
            <b>{tipOfTheDay(today()).tip}</b>
            <small>Today’s money tip · see all</small>
          </p>
        </button>
      )}

      {tab === 'overview' && (
        <MoneyOverview
          month={month}
          setMonth={(m) => update({ m: m === monthOf(today()) ? null : m })}
          newType={newType}
          onCloseNew={() => newType && update({ new: null })}
        />
      )}
      {tab === 'savings' && <SavingsTab />}
      {tab === 'renewals' && <RenewalsTab />}
      {tab === 'networth' && <NetWorthTab />}
      {tab === 'salary' && <SalaryTab />}
      {tab === 'calc' && <CalculatorsTab />}
      {tab === 'tips' && <TipsTab />}
    </>
  );
}
