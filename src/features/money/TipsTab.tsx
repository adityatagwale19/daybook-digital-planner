import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { Card } from '@/components/Card';
import { MONEY_IDEAS, MONEY_TIPS } from './tips';

const TOPICS = ['All', ...new Set(MONEY_TIPS.map((t) => t.topic))];

export function TipsTab() {
  const [topic, setTopic] = useState('All');
  const tips = MONEY_TIPS.filter((t) => topic === 'All' || t.topic === topic);

  return (
    <>
      <div className="tag-filter calc-picker" role="radiogroup" aria-label="Topic">
        {TOPICS.map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={topic === t}
            aria-pressed={topic === t}
            className="chip"
            onClick={() => setTopic(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="tips">
        {tips.map((t) => (
          <article key={t.tip} className="tip">
            <small>{t.topic}</small>
            <b>{t.tip}</b>
            <p>{t.why}</p>
          </article>
        ))}
      </div>

      {topic === 'All' && (
        <Card title="Ideas to try">
          {MONEY_IDEAS.map((idea) => (
            <div key={idea.name} className="idea">
              <Lightbulb size={16} aria-hidden />
              <p>
                <b>{idea.name}.</b> {idea.how}
              </p>
            </div>
          ))}
        </Card>
      )}

      <p className="settings-note">
        General guidance, not financial advice. For big decisions, talk to a SEBI-registered
        adviser.
      </p>
    </>
  );
}
