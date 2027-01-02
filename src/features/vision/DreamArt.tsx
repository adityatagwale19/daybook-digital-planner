import { createElement } from 'react';
import {
  BookOpen,
  Briefcase,
  Car,
  Dumbbell,
  GraduationCap,
  Heart,
  Home,
  IndianRupee,
  Mountain,
  Palette,
  Plane,
  Sparkles,
  UtensilsCrossed,
  Users,
  type LucideIcon,
} from 'lucide-react';

/*
 * A small glowing scene for a dream written in words: the Daycraft sun rising over ruled lines,
 * with an icon that matches what the words are about (a home, a book, a trip…).
 */
const MATCHES: [RegExp, LucideIcon][] = [
  [/\b(home|house|land|villa|flat|plot)/i, Home],
  [/\b(book|read|write|publish|novel)/i, BookOpen],
  [/\b(dinner|cook|food|eat|cafe|restaurant)/i, UtensilsCrossed],
  [/\b(trek|mountain|himalaya|hike|peak)/i, Mountain],
  [/\b(money|rich|lakh|crore|save|invest|wealth)|₹/i, IndianRupee],
  [/\b(travel|trip|fly|abroad|visit|world)/i, Plane],
  [/\b(car|cars|bike|ride|drive)\b/i, Car],
  [/\b(gym|fit|run|strong|health|body|yoga)/i, Dumbbell],
  [/\b(studio|design|art|paint|create|music|guitar)/i, Palette],
  [/\b(job|career|business|startup|company|work)/i, Briefcase],
  [/\b(learn|study|course|degree|exam|skill)/i, GraduationCap],
  [/\b(family|friend|people|team|parents)/i, Users],
  [/\b(love|partner|marry|wedding|kind)/i, Heart],
];

/** The dream's own words decide first; its area is only a fallback. */
const iconFor = (text: string, area: string): LucideIcon =>
  MATCHES.find(([re]) => re.test(text))?.[1] ??
  MATCHES.find(([re]) => re.test(area))?.[1] ??
  Sparkles;

export function DreamArt({ text, area = '' }: { text: string; area?: string }) {
  return (
    <span className="dream-art" aria-hidden>
      <svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMax slice">
        <defs>
          <radialGradient id="da-glow" cx="50%" cy="70%" r="70%">
            <stop offset="0" stopColor="#e8f7a0" stopOpacity="0.9" />
            <stop offset="0.4" stopColor="#c9e54c" stopOpacity="0.45" />
            <stop offset="1" stopColor="#0c0e09" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="200" height="120" fill="#0c0e09" />
        <rect width="200" height="120" fill="url(#da-glow)" />
        <clipPath id="da-above">
          <rect width="200" height="86" />
        </clipPath>
        <circle cx="100" cy="86" r="30" fill="#d9f05a" clipPath="url(#da-above)" opacity="0.9" />
        <g stroke="#efe8da" strokeLinecap="round">
          <path d="M0 86H200" strokeWidth="1.6" strokeOpacity="0.6" />
          <path d="M0 98H200" strokeWidth="1.2" strokeOpacity="0.3" />
          <path d="M0 110H200" strokeWidth="1.2" strokeOpacity="0.16" />
        </g>
      </svg>
      {createElement(iconFor(text, area), { className: 'dream-icon', size: 40, strokeWidth: 1.6 })}
    </span>
  );
}
