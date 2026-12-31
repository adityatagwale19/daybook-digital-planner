import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { Card } from '@/components/Card';
import { Sheet } from '@/components/Sheet';
import { today } from '@/lib/date';
import { parseAmount } from '@/lib/money';
import { Amount } from './Amount';
import { monthsLeft } from './finance';
import { Empty } from '@/components/Empty';
import {
  ASSET_CLASSES,
  ASSET_TYPES,
  LOAN_TYPES,
  netWorth,
  useWealthStore,
  type Asset,
  type Loan,
} from './wealthStore';

export function NetWorthTab() {
  const { assets, loans } = useWealthStore();
  const [asset, setAsset] = useState<Asset | 'new' | null>(null);
  const [loan, setLoan] = useState<Loan | 'new' | null>(null);
  const nw = netWorth(assets, loans);

  return (
    <>
      <section className="money-hero nw-hero">
        <div>
          <small>Net worth</small>
          <b className={nw.net < 0 ? 'is-bad' : ''}>
            <Amount value={nw.net} short />
          </b>
        </div>
        <div>
          <small>You own</small>
          <b className="is-good">
            <Amount value={nw.totalAssets} short />
          </b>
        </div>
        <div>
          <small>You owe</small>
          <b>
            <Amount value={nw.totalLoans} short />
          </b>
        </div>
        {nw.totalAssets > 0 && (
          <div className="money-budget-bar">
            <div className="mix-bar" role="img" aria-label="Asset mix">
              {nw.byClass.map(([cls, v]) => (
                <span
                  key={cls}
                  style={{
                    width: `${(v / nw.totalAssets) * 100}%`,
                    background: ASSET_CLASSES[cls].color,
                  }}
                />
              ))}
            </div>
            <p className="mix-legend">
              {nw.byClass.map(([cls, v]) => (
                <span key={cls}>
                  <i style={{ background: ASSET_CLASSES[cls].color }} />
                  {ASSET_CLASSES[cls].label} {Math.round((v / nw.totalAssets) * 100)}%
                </span>
              ))}
            </p>
          </div>
        )}
      </section>

      <Card title="What you own">
        {assets.length === 0 && (
          <Empty sticker="coin">Add savings, FDs, mutual funds, PF, gold or property.</Empty>
        )}
        {assets.map((a) => {
          const t = ASSET_TYPES.find((x) => x.id === a.type) ?? ASSET_TYPES[ASSET_TYPES.length - 1];
          const gain = a.value - a.invested;
          return (
            <button key={a.id} type="button" className="tx" onClick={() => setAsset(a)}>
              <span aria-hidden>{t.icon}</span>
              <span className="tx-main">
                <b>{a.name}</b>
                <small>
                  {t.label}
                  {a.invested > 0 && gain !== 0 && (
                    <span className={gain > 0 ? 'is-good' : 'is-bad'}>
                      {' '}
                      · {gain > 0 ? '+' : ''}
                      {Math.round((gain / a.invested) * 100)}%
                    </span>
                  )}
                </small>
              </span>
              <Amount value={a.value} short />
            </button>
          );
        })}
        <button type="button" className="link-btn" onClick={() => setAsset('new')}>
          <Plus size={14} aria-hidden /> Add something you own
        </button>
      </Card>

      <Card title="Loans">
        {loans.length === 0 && <Empty sticker="trophy">No loans. Nice.</Empty>}
        {loans.map((l) => {
          const t = LOAN_TYPES.find((x) => x.id === l.type) ?? LOAN_TYPES[LOAN_TYPES.length - 1];
          const months = l.emi ? monthsLeft(l.outstanding, l.rate, l.emi) : Infinity;
          return (
            <button key={l.id} type="button" className="tx" onClick={() => setLoan(l)}>
              <span aria-hidden>{t.icon}</span>
              <span className="tx-main">
                <b>{l.name}</b>
                <small>
                  {l.rate}% ·{' '}
                  {Number.isFinite(months)
                    ? `clear in ${Math.floor(months / 12) ? `${Math.floor(months / 12)}y ` : ''}${months % 12}m`
                    : l.emi
                      ? 'EMI doesn’t cover interest'
                      : 'no EMI set'}
                </small>
              </span>
              <Amount value={l.outstanding} short />
            </button>
          );
        })}
        <button type="button" className="link-btn" onClick={() => setLoan('new')}>
          <Plus size={14} aria-hidden /> Add a loan
        </button>
      </Card>

      <Sheet
        open={asset !== null}
        title={asset === 'new' ? 'Add asset' : 'Edit asset'}
        onClose={() => setAsset(null)}
      >
        <AssetForm
          key={asset === 'new' ? 'new' : asset?.id}
          asset={asset === 'new' ? null : asset}
          onDone={() => setAsset(null)}
        />
      </Sheet>
      <Sheet
        open={loan !== null}
        title={loan === 'new' ? 'Add loan' : 'Edit loan'}
        onClose={() => setLoan(null)}
      >
        <LoanForm
          key={loan === 'new' ? 'new' : loan?.id}
          loan={loan === 'new' ? null : loan}
          onDone={() => setLoan(null)}
        />
      </Sheet>
    </>
  );
}

function AssetForm({ asset, onDone }: { asset: Asset | null; onDone: () => void }) {
  const { saveAsset, removeAsset } = useWealthStore.getState();
  const [type, setType] = useState(asset?.type ?? 'mf');
  const [name, setName] = useState(asset?.name ?? '');
  const [invested, setInvested] = useState(asset ? String(asset.invested) : '');
  const [value, setValue] = useState(asset ? String(asset.value) : '');

  const save = (e: FormEvent) => {
    e.preventDefault();
    const v = parseAmount(value) || parseAmount(invested);
    if (!name.trim() || !v) return;
    saveAsset({
      id: asset?.id,
      type,
      name: name.trim(),
      invested: parseAmount(invested) || v,
      value: v,
      updated: today(),
    });
    onDone();
  };

  return (
    <form onSubmit={save}>
      <label className="field">
        Type
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {ASSET_TYPES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.icon} {t.label}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nifty 50 index fund, SBI FD…"
          required
        />
      </label>
      <div className="field-row">
        <label className="field">
          Put in (₹)
          <input
            inputMode="numeric"
            value={invested}
            onChange={(e) => setInvested(e.target.value)}
          />
        </label>
        <label className="field">
          Worth now (₹)
          <input
            inputMode="numeric"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            required
          />
        </label>
      </div>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <button type="submit" className="btn">
          Save
        </button>
        {asset && (
          <button
            type="button"
            className="btn danger"
            onClick={() => {
              removeAsset(asset.id);
              onDone();
            }}
          >
            Delete
          </button>
        )}
      </div>
    </form>
  );
}

function LoanForm({ loan, onDone }: { loan: Loan | null; onDone: () => void }) {
  const { saveLoan, removeLoan } = useWealthStore.getState();
  const [type, setType] = useState(loan?.type ?? 'home');
  const [name, setName] = useState(loan?.name ?? '');
  const [outstanding, setOutstanding] = useState(loan ? String(loan.outstanding) : '');
  const [rate, setRate] = useState(loan ? String(loan.rate) : '');
  const [emiValue, setEmi] = useState(loan ? String(loan.emi) : '');

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !parseAmount(outstanding)) return;
    saveLoan({
      id: loan?.id,
      type,
      name: name.trim(),
      outstanding: parseAmount(outstanding),
      rate: parseAmount(rate),
      emi: parseAmount(emiValue),
    });
    onDone();
  };

  return (
    <form onSubmit={save}>
      <label className="field">
        Type
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {LOAN_TYPES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.icon} {t.label}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="HDFC home loan"
          required
        />
      </label>
      <label className="field">
        Still to pay (₹)
        <input
          inputMode="numeric"
          value={outstanding}
          onChange={(e) => setOutstanding(e.target.value)}
          required
        />
      </label>
      <div className="field-row">
        <label className="field">
          Interest (% a year)
          <input inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
        </label>
        <label className="field">
          EMI (₹ a month)
          <input inputMode="numeric" value={emiValue} onChange={(e) => setEmi(e.target.value)} />
        </label>
      </div>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <button type="submit" className="btn">
          Save
        </button>
        {loan && (
          <button
            type="button"
            className="btn danger"
            onClick={() => {
              removeLoan(loan.id);
              onDone();
            }}
          >
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
