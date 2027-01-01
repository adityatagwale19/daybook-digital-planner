import { useImageUrl } from '@/lib/images/useImageUrl';
import { FONTS, type BoardItem, type MaskId } from './boardStore';
import { FILTERS, SHAPES } from './boardArt';

/* How each kind of item looks on the board. Pure drawing: no dragging here. */

const maskUrl = (path: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='${path}'/></svg>`)}")`;

const MASK_STYLE: Record<MaskId, React.CSSProperties> = {
  none: {},
  rounded: { borderRadius: 24 },
  circle: { borderRadius: '50%' },
  heart: {
    WebkitMaskImage: maskUrl(SHAPES.heart),
    maskImage: maskUrl(SHAPES.heart),
    WebkitMaskSize: '100% 100%',
    maskSize: '100% 100%',
  },
  star: {
    WebkitMaskImage: maskUrl(SHAPES.star),
    maskImage: maskUrl(SHAPES.star),
    WebkitMaskSize: '100% 100%',
    maskSize: '100% 100%',
  },
  arch: { borderRadius: '999px 999px 16px 16px' },
  polaroid: {},
};

function textFx(item: BoardItem): React.CSSProperties {
  const c = item.color ?? '#1F1B16';
  switch (item.fx) {
    case 'shadow':
      return { textShadow: '0 6px 18px rgb(0 0 0 / 0.35)' };
    case 'outline':
      return { WebkitTextStroke: `2px ${c}`, color: 'transparent' };
    case 'highlight':
      return {
        background: 'linear-gradient(transparent 45%, #D9F05A 45% 88%, transparent 88%)',
        boxDecorationBreak: 'clone',
        WebkitBoxDecorationBreak: 'clone',
      };
    case 'neon':
      return { textShadow: `0 0 8px ${c}, 0 0 22px ${c}, 0 0 42px ${c}`, color: '#fff' };
    default:
      return {};
  }
}

function Photo({ item }: { item: BoardItem }) {
  const url = useImageUrl(item.imageId ?? null);
  const mask = item.mask ?? 'rounded';
  const img = url ? (
    <img src={url} alt="" draggable={false} style={{ filter: FILTERS[item.filter ?? 'none'] }} />
  ) : (
    <span className="bi-missing">Photo</span>
  );
  if (mask === 'polaroid')
    return (
      <div className="bi-polaroid">
        <div className="bi-polaroid-img">{img}</div>
        {item.text && <span>{item.text}</span>}
      </div>
    );
  return (
    <div className="bi-photo" style={MASK_STYLE[mask]}>
      {img}
    </div>
  );
}

function daysLeft(date?: string) {
  if (!date) return null;
  const d = Math.ceil(
    (new Date(`${date}T00:00`).getTime() - new Date().setHours(0, 0, 0, 0)) / 86_400_000,
  );
  return d;
}

export function BoardItemView({ item }: { item: BoardItem }) {
  const font = FONTS[item.font ?? 'serif'].css;
  switch (item.k) {
    case 'photo':
      return <Photo item={item} />;
    case 'text':
      return (
        <div
          className="bi-text"
          style={{
            fontFamily: font,
            fontSize: item.size,
            color: item.color,
            textAlign: item.align,
            background: item.bg,
          }}
        >
          <span style={textFx(item)}>{item.text}</span>
        </div>
      );
    case 'quote':
      return (
        <figure
          className="bi-quote"
          style={{
            fontFamily: font,
            fontSize: item.size,
            color: item.color,
            background: item.bg,
            textAlign: item.align,
          }}
        >
          <blockquote style={textFx(item)}>“{item.text}”</blockquote>
          {item.author && <figcaption>— {item.author}</figcaption>}
        </figure>
      );
    case 'sticker':
      return (
        <div className="bi-sticker" style={{ fontSize: item.h * 0.82 }}>
          {item.text}
        </div>
      );
    case 'shape':
      return (
        <svg className="bi-shape" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d={SHAPES[item.shape ?? 'circle']} fill={item.color} />
        </svg>
      );
    case 'tape':
      return <div className="bi-tape" style={{ background: item.color }} />;
    case 'count': {
      const d = daysLeft(item.date);
      return (
        <div className="bi-count" style={{ background: item.bg, color: item.color }}>
          <b>{d === null ? '?' : d < 0 ? '✓' : d}</b>
          <span>
            {d === null ? 'Pick a date' : d < 0 ? 'Done!' : d === 1 ? 'day to go' : 'days to go'}
          </span>
          <small>{item.text}</small>
        </div>
      );
    }
  }
}
