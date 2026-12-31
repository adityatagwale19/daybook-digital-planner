import {
  BookOpen,
  Briefcase,
  CalendarDays,
  Camera,
  Check,
  Clock,
  Compass,
  Dumbbell,
  Droplet,
  Flame,
  Flower2,
  GraduationCap,
  Heart,
  Leaf,
  Lightbulb,
  List,
  MessageCircle,
  Moon,
  Mountain,
  NotebookPen,
  PartyPopper,
  PiggyBank,
  Rocket,
  Settings,
  Shield,
  Sparkles,
  Star,
  Sun,
  Target,
  Trophy,
  Coins,
  type LucideIcon,
} from 'lucide-react';
import './Sticker.css';

/*
 * Page and empty-state icons: a frosted tile with a soft colour glow behind a line icon.
 * The name "sticker" stays so every page keeps working; the look is calm glass now.
 */

/** Each icon and the two colours its glow blends between. */
const ICONS = {
  check: [Check, '#4CC9C0', '#7C7CF0'],
  flame: [Flame, '#FFB38A', '#F28A4B'],
  drop: [Droplet, '#9FE7E0', '#5B8DEF'],
  flower: [Flower2, '#FFC2D4', '#C9B8FF'],
  star: [Star, '#FFE29A', '#F5B13D'],
  rocket: [Rocket, '#C9B8FF', '#5B8DEF'],
  piggy: [PiggyBank, '#FFC2D4', '#E8678F'],
  book: [BookOpen, '#BFD2FF', '#7C7CF0'],
  trophy: [Trophy, '#FFE29A', '#F28A4B'],
  sun: [Sun, '#FFE29A', '#FFB38A'],
  moon: [Moon, '#C9B8FF', '#4B4BC8'],
  heart: [Heart, '#FFC2D4', '#E8678F'],
  calendar: [CalendarDays, '#BFD2FF', '#7C7CF0'],
  target: [Target, '#FFB38A', '#E8678F'],
  sparkle: [Sparkles, '#C9B8FF', '#4CC9C0'],
  leaf: [Leaf, '#B5EBC8', '#44B77B'],
  bulb: [Lightbulb, '#FFE29A', '#F5B13D'],
  timer: [Clock, '#9FE7E0', '#7C7CF0'],
  coin: [Coins, '#FFE29A', '#F5B13D'],
  mountain: [Mountain, '#BFD2FF', '#2BB3AA'],
  briefcase: [Briefcase, '#D7CCC0', '#8C7A6B'],
  cap: [GraduationCap, '#BFD2FF', '#4B4BC8'],
  dumbbell: [Dumbbell, '#FFB38A', '#E0664F'],
  shield: [Shield, '#9FE7E0', '#2BB3AA'],
  notebook: [NotebookPen, '#C9B8FF', '#E8678F'],
  camera: [Camera, '#FFC2D4', '#7C7CF0'],
  compass: [Compass, '#9FE7E0', '#5B8DEF'],
  list: [List, '#B5EBC8', '#4CC9C0'],
  chat: [MessageCircle, '#C9B8FF', '#5B8DEF'],
  gear: [Settings, '#D5D8E8', '#8A8DA8'],
  confetti: [PartyPopper, '#FFE29A', '#E8678F'],
} satisfies Record<string, [LucideIcon, string, string]>;

export type StickerName = keyof typeof ICONS;

interface Props {
  name: StickerName;
  size?: number;
  className?: string;
  /** Read out by screen readers. Leave empty when the icon is decoration. */
  label?: string;
}

export function Sticker({ name, size = 56, className, label }: Props) {
  const [Icon, a, b] = ICONS[name];
  return (
    <span
      className={`sticker${className ? ` ${className}` : ''}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={
        {
          width: size,
          height: size,
          '--s-a': a,
          '--s-b': b,
        } as React.CSSProperties
      }
    >
      <Icon size={Math.round(size * 0.46)} strokeWidth={2} aria-hidden />
    </span>
  );
}
