import { useState, type FormEvent } from 'react';
import { Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Card } from '@/components/Card';
import { Reorder } from '@/components/Reorder';
import { PageHeader } from '@/components/PageHeader';
import { ProgressRing } from '@/components/ProgressRing';
import { burstFrom } from '@/features/celebrate/confetti';
import { today } from '@/lib/date';
import { useStoreReady } from '@/lib/storage/createCollection';
import {
  PRODUCT_KINDS,
  routineDone,
  useSelfCare,
  type ProductKind,
  type Routine,
} from './selfcareStore';
import './SelfCarePage.css';

/** Routines to tick through each day, and the products you use or need to buy. */
export function SelfCarePage() {
  const ready = useStoreReady(useSelfCare);
  const routines = useSelfCare((s) => s.routines);
  const addRoutine = useSelfCare((s) => s.addRoutine);
  const [name, setName] = useState('');

  if (!ready) return null;
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim()) addRoutine(name.trim(), '✨');
    setName('');
  };

  return (
    <>
      <PageHeader title="Self-care" subtitle="Small rituals that look after you" sticker="flower" />
      <div className="care-grid">
        {routines.map((r) => (
          <RoutineCard key={r.id} routine={r} />
        ))}
      </div>
      <form className="row-form" onSubmit={add}>
        <input
          value={name}
          maxLength={30}
          placeholder="New routine, e.g. Sunday reset"
          aria-label="New routine name"
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" className="btn ghost">
          <Plus size={16} /> Add routine
        </button>
      </form>
      <Products />
    </>
  );
}

function RoutineCard({ routine: r }: { routine: Routine }) {
  const day = today();
  const ticks = useSelfCare((s) => s.ticks[day]);
  const toggleStep = useSelfCare((s) => s.toggleStep);
  const addStep = useSelfCare((s) => s.addStep);
  const removeStep = useSelfCare((s) => s.removeStep);
  const removeRoutine = useSelfCare((s) => s.removeRoutine);
  const setSteps = useSelfCare((s) => s.setSteps);
  const [text, setText] = useState('');
  const [editing, setEditing] = useState(false);
  const done = routineDone(r, ticks);

  return (
    <Card>
      <div className="care-head">
        <ProgressRing
          value={r.steps.length ? done / r.steps.length : 0}
          size={46}
          stroke={5}
          label={`${r.name} done`}
        >
          <span className="care-emoji" aria-hidden>
            {r.emoji}
          </span>
        </ProgressRing>
        <div>
          <h2 className="care-name">{r.name}</h2>
          <span className="care-count hand">
            {done === r.steps.length && done > 0
              ? 'All done, lovely!'
              : `${done} of ${r.steps.length}`}
          </span>
        </div>
        <button type="button" className="chip" onClick={() => setEditing(!editing)}>
          {editing ? 'Done' : 'Edit'}
        </button>
      </div>
      {editing ? (
        <Reorder
          items={r.steps}
          label={(st) => st.text}
          onReorder={(steps) => setSteps(r.id, steps)}
        >
          {(st) => (
            <>
              <span className="list-row-name">{st.text}</span>
              <button
                type="button"
                className="icon-btn"
                aria-label={`Remove ${st.text}`}
                onClick={() => removeStep(r.id, st.id)}
              >
                <X size={16} />
              </button>
            </>
          )}
        </Reorder>
      ) : (
        <ul className="care-steps">
          {r.steps.map((st) => {
            const on = ticks?.includes(st.id) ?? false;
            return (
              <li key={st.id}>
                <button
                  type="button"
                  className="care-step"
                  aria-pressed={on}
                  onClick={(e) => {
                    toggleStep(day, st.id);
                    if (!on && done + 1 === r.steps.length)
                      burstFrom(e.currentTarget, { count: 30 });
                  }}
                >
                  <span className="task-check" role="checkbox" aria-checked={on} />
                  <span>{st.text}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {editing && (
        <>
          <form
            className="row-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (text.trim()) addStep(r.id, text.trim());
              setText('');
            }}
          >
            <input
              value={text}
              maxLength={50}
              placeholder="Add a step"
              aria-label={`Add a step to ${r.name}`}
              onChange={(e) => setText(e.target.value)}
            />
            <button type="submit" className="btn ghost">
              Add
            </button>
          </form>
          <button type="button" className="link-btn danger" onClick={() => removeRoutine(r.id)}>
            <Trash2 size={14} /> Delete this routine
          </button>
        </>
      )}
    </Card>
  );
}

function Products() {
  const products = useSelfCare((s) => s.products);
  const saveProduct = useSelfCare((s) => s.saveProduct);
  const removeProduct = useSelfCare((s) => s.removeProduct);
  const [name, setName] = useState('');
  const [kind, setKind] = useState<ProductKind>('Skin');
  const [onlyBuy, setOnlyBuy] = useState(false);
  const shown = products.filter((p) => !onlyBuy || p.toBuy);
  const toBuy = products.filter((p) => p.toBuy).length;

  return (
    <Card title="My products">
      <form
        className="row-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) saveProduct({ name: name.trim(), kind, toBuy: false });
          setName('');
        }}
      >
        <input
          value={name}
          maxLength={40}
          placeholder="e.g. Minimalist sunscreen"
          aria-label="Product name"
          onChange={(e) => setName(e.target.value)}
        />
        <select
          value={kind}
          aria-label="Kind"
          onChange={(e) => setKind(e.target.value as ProductKind)}
        >
          {PRODUCT_KINDS.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <button type="submit" className="btn ghost">
          Add
        </button>
      </form>
      {products.length > 0 && (
        <div className="tag-filter">
          <button
            type="button"
            className="chip"
            aria-pressed={!onlyBuy}
            onClick={() => setOnlyBuy(false)}
          >
            All {products.length}
          </button>
          <button
            type="button"
            className="chip"
            aria-pressed={onlyBuy}
            onClick={() => setOnlyBuy(true)}
          >
            To buy {toBuy}
          </button>
        </div>
      )}
      {products.length === 0 && (
        <p className="settings-note">Keep a list of what you use, and tag what’s running out.</p>
      )}
      <ul className="care-products">
        {shown.map((p) => (
          <li key={p.id}>
            <span className="chip">{p.kind}</span>
            <span className="care-product-name">{p.name}</span>
            <button
              type="button"
              className={`chip care-buy${p.toBuy ? ' on' : ''}`}
              aria-pressed={p.toBuy}
              onClick={() => saveProduct({ ...p, toBuy: !p.toBuy })}
            >
              <ShoppingBag size={13} /> {p.toBuy ? 'To buy' : 'Have it'}
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label={`Remove ${p.name}`}
              onClick={() => removeProduct(p.id)}
            >
              <X size={16} />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
