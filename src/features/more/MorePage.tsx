import { useState } from 'react';
import { Link } from 'react-router';
import { Search, Star } from 'lucide-react';
import { NAV_GROUPS, visibleItems, type NavItem } from '@/app/navigation';
import { useAppStore } from '@/store';
import { PageHeader } from '@/components/PageHeader';
import { Sticker } from '@/components/Sticker';
import { usePageStats } from './pageStats';
import './MorePage.css';

const DEFAULT_PINNED = ['habits', 'money', 'diary', 'goals'];
const MAX_PINNED = 6;

/** What each section of the notebook is for, written in the margin. */
const GROUP_NOTES: Record<string, string> = {
  plan: 'Days, tasks and time',
  life: 'Money, body, work and heart',
  dream: 'Where you’re headed',
  assist: 'Help when you want it',
  system: 'Make it yours',
};

/**
 * Every page in Daycraft, laid out like the contents page of a notebook: starred pages on top
 * as index cards, then each section with a short note, a live number and a star to pin it.
 */
export function MorePage() {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const items = visibleItems(settings.hiddenPages).filter((i) => i.path !== 'today');
  const pinned = (settings.pinnedPages ?? DEFAULT_PINNED).filter((p) =>
    items.some((i) => i.path === p),
  );
  const stats = usePageStats();
  const [q, setQ] = useState('');

  const togglePin = (path: string) => {
    const next = pinned.includes(path)
      ? pinned.filter((p) => p !== path)
      : [...pinned, path].slice(-MAX_PINNED);
    updateSettings({ pinnedPages: next });
  };

  const query = q.trim().toLowerCase();
  const matches = (i: NavItem) =>
    !query || i.label.toLowerCase().includes(query) || i.blurb.toLowerCase().includes(query);

  return (
    <>
      <PageHeader
        title="Everything"
        subtitle={`All ${items.length + 1} pages of your Daycraft`}
        sticker="notebook"
      />

      <label className="more-search">
        <Search size={18} aria-hidden />
        <input
          type="search"
          value={q}
          placeholder="Find a page, e.g. money, rules, diary"
          aria-label="Find a page"
          onChange={(e) => setQ(e.target.value)}
        />
      </label>

      {!query && pinned.length > 0 && (
        <section className="more-pinned" aria-label="Starred pages">
          {pinned.map((path) => {
            const i = items.find((x) => x.path === path)!;
            return (
              <Link key={path} to={`/${path}`} className="more-card">
                <Sticker name={i.sticker} size={38} />
                <b>{i.label}</b>
                <span className="more-card-stat hand">{stats[path] || i.blurb}</span>
              </Link>
            );
          })}
        </section>
      )}

      <div className="more-chapters">
        {NAV_GROUPS.map((group) => {
          const rows = items.filter((i) => i.group === group.id && matches(i));
          if (rows.length === 0) return null;
          return (
            <section key={group.id} className={`more-chapter more-${group.id}`}>
              <header className="more-chapter-head">
                <h2>{group.label}</h2>
                <span className="hand">{GROUP_NOTES[group.id]}</span>
              </header>
              <ul className="more-rows">
                {rows.map((i) => (
                  <li key={i.path}>
                    <Link to={`/${i.path}`} className="more-row">
                      <Sticker name={i.sticker} size={36} />
                      <span className="more-row-text">
                        <b>{i.label}</b>
                        <small>{i.blurb}</small>
                      </span>
                      <span className="more-leader" aria-hidden />
                      {stats[i.path] && <span className="more-stat">{stats[i.path]}</span>}
                    </Link>
                    <button
                      type="button"
                      className="more-star"
                      aria-pressed={pinned.includes(i.path)}
                      aria-label={pinned.includes(i.path) ? `Unstar ${i.label}` : `Star ${i.label}`}
                      onClick={() => togglePin(i.path)}
                    >
                      <Star size={17} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {query && !items.some(matches) && (
        <p className="settings-note">No page called “{q}”. Try another word.</p>
      )}
    </>
  );
}
