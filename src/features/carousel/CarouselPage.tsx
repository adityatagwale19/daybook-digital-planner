import { useEffect, useMemo, useState } from 'react';
import { Download, Share2 } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { minutesOn, useFocusStore } from '@/features/focus/focusStore';
import { useHabitsStore } from '@/features/habits/habitsStore';
import { isDone, isPlanned } from '@/features/habits/streaks';
import { affirmationFor, useManifest } from '@/features/manifest/manifestStore';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { useVisionStore } from '@/features/vision/visionStore';
import { useYearStore } from '@/features/year/yearStore';
import { addDays, today } from '@/lib/date';
import { drawSlide, FORMATS, type Slide, type SlideFormat, type SlideStyle } from './drawSlides';
import './CarouselPage.css';

const SOURCES = ['My week', 'Quote', 'Vision board', 'Year plan'] as const;
type Source = (typeof SOURCES)[number];

/** Turn your week, a quote, your vision board or your year plan into Instagram slides. */
export function CarouselPage() {
  const [source, setSource] = useState<Source>('My week');
  const [style, setStyle] = useState<SlideStyle>('paper');
  const [format, setFormat] = useState<SlideFormat>('portrait');
  const [quote, setQuote] = useState('');
  const slides = useSlides(source, quote);
  const [images, setImages] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);

  useEffect(() => {
    let live = true;
    (async () => {
      const canvases = await Promise.all(
        slides.map((s, i) => drawSlide(s, i, slides.length, style, format)),
      );
      const blobs = await Promise.all(
        canvases.map((c) => new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'))),
      );
      if (!live) return;
      setImages(canvases.map((c) => c.toDataURL('image/jpeg', 0.7)));
      setFiles(
        blobs
          .filter((b) => b !== null)
          .map((b, i) => new File([b], `daycraft-slide-${i + 1}.png`, { type: 'image/png' })),
      );
    })();
    return () => {
      live = false;
    };
  }, [slides, style, format]);

  const share = async () => {
    if (navigator.canShare?.({ files })) {
      try {
        await navigator.share({ files, title: 'My Daycraft' });
        return;
      } catch {
        // cancelled: fall through to download
      }
    }
    download();
  };
  const download = () =>
    files.forEach((f, i) =>
      setTimeout(() => {
        const url = URL.createObjectURL(f);
        const a = document.createElement('a');
        a.href = url;
        a.download = f.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      }, i * 300),
    );

  return (
    <>
      <PageHeader
        title="Carousel maker"
        subtitle="Share your progress, beautifully"
        sticker="camera"
      />
      <Card>
        <p className="field-label">Make slides from</p>
        <div className="tag-filter">
          {SOURCES.map((s) => (
            <button
              key={s}
              type="button"
              className="chip"
              aria-pressed={s === source}
              onClick={() => setSource(s)}
            >
              {s}
            </button>
          ))}
        </div>
        {source === 'Quote' && (
          <textarea
            rows={3}
            value={quote}
            placeholder="Your words. Leave a blank line to start a new slide."
            aria-label="Quote text"
            onChange={(e) => setQuote(e.target.value)}
          />
        )}
        <div className="carousel-options">
          <div className="segmented" role="group" aria-label="Style">
            <button
              type="button"
              aria-pressed={style === 'paper'}
              onClick={() => setStyle('paper')}
            >
              Paper
            </button>
            <button
              type="button"
              aria-pressed={style === 'cinema'}
              onClick={() => setStyle('cinema')}
            >
              Cinema
            </button>
          </div>
          <div className="segmented" role="group" aria-label="Size">
            {(Object.keys(FORMATS) as SlideFormat[]).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={f === format}
                onClick={() => setFormat(f)}
              >
                {FORMATS[f].label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className={`carousel-strip ${format}`} aria-label="Slides preview">
        {images.map((src, i) => (
          <img key={i} src={src} alt={`Slide ${i + 1}: ${slides[i]?.title ?? ''}`} />
        ))}
      </div>

      <div className="carousel-actions">
        <button type="button" className="btn" disabled={!files.length} onClick={share}>
          <Share2 size={16} /> Share {files.length} slides
        </button>
        <button type="button" className="btn ghost" disabled={!files.length} onClick={download}>
          <Download size={16} /> Download
        </button>
      </div>
    </>
  );
}

/** The slides for each source, built from your own data. */
function useSlides(source: Source, quote: string): Slide[] {
  const tasks = useTasksStore((s) => s.tasks);
  const habits = useHabitsStore((s) => s.habits);
  const log = useHabitsStore((s) => s.log);
  const sessions = useFocusStore((s) => s.sessions);
  const tiles = useVisionStore((s) => s.tiles);
  const affirmations = useManifest((s) => s.affirmations);
  const years = useYearStore((s) => s.years);
  return useMemo(() => {
    const day = today();
    const week = Array.from({ length: 7 }, (_, i) => addDays(day, i - 6));
    const year =
      new Date().getMonth() === 11 ? new Date().getFullYear() + 1 : new Date().getFullYear();
    let out: Slide[];

    if (source === 'My week') {
      const from = new Date(`${week[0]}T00:00`).getTime();
      const doneTasks = tasks.filter((t) => t.done && t.doneAt >= from);
      let planned = 0;
      let kept = 0;
      for (const d of week)
        for (const h of habits.filter((x) => !x.archived && isPlanned(x, d))) {
          planned++;
          if (isDone(log, h, d)) kept++;
        }
      const focus = week.reduce((n, d) => n + minutesOn(sessions, d), 0);
      out = [
        {
          kicker: 'Weekly recap',
          title: 'My week, in small wins',
          lines: [`${week[0]} to ${day}`],
        },
        {
          kicker: 'Tasks',
          big: String(doneTasks.length),
          title: 'things done this week',
          lines: doneTasks.slice(0, 4).map((t) => t.title),
        },
        {
          kicker: 'Habits',
          big: `${planned ? Math.round((kept / planned) * 100) : 0}%`,
          title: 'of my habits kept',
          lines: habits
            .filter((h) => !h.archived)
            .slice(0, 4)
            .map((h) => `${h.icon} ${h.name}`),
        },
        {
          kicker: 'Deep work',
          big: `${Math.round(focus / 6) / 10}h`,
          title: 'of focused time',
          lines: [],
        },
        { kicker: 'Next week', title: 'Small steps, every day.', lines: ['Planned in Daycraft'] },
      ];
    } else if (source === 'Quote') {
      const parts = (quote.trim() || affirmationFor(affirmations, day) || 'Keep going.').split(
        /\n\s*\n/,
      );
      out = parts.map((p) => ({ kicker: 'A reminder', title: p.trim(), lines: [] }));
    } else if (source === 'Vision board') {
      const dreams = tiles.filter((t) => t.text.trim());
      out = [
        {
          kicker: 'Vision board',
          title: `Manifesting ${year}`,
          lines: dreams.slice(0, 5).map((d) => d.text),
        },
        ...dreams.slice(0, 8).map((d) => ({
          kicker: d.area || 'Dream',
          title: d.text,
          lines: d.caption ? [d.caption] : [],
        })),
      ];
    } else {
      const grid = years[year]?.grid;
      out = grid
        ? [
            {
              kicker: 'One page, one year',
              title: grid.title,
              lines: grid.areas.map((a) => a.name),
            },
            ...grid.areas.map((a) => ({
              kicker: grid.title,
              title: a.name,
              lines: a.actions.filter((x) => x.text).map((x) => `${x.done ? '✓ ' : ''}${x.text}`),
            })),
          ]
        : [{ kicker: 'Year plan', title: 'Start your plan grid on the My year page', lines: [] }];
    }
    // Keep it to Instagram's limit of 10 slides
    return out.slice(0, 10);
  }, [source, quote, tasks, habits, log, sessions, tiles, affirmations, years]);
}
