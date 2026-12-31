import type { ReactNode } from 'react';
import { Sticker, type StickerName } from './Sticker';
import './Empty.css';

/** An empty list as an invitation: a sticker and a line saying what to do next. */
export function Empty({ sticker, children }: { sticker: StickerName; children: ReactNode }) {
  return (
    <div className="empty-state">
      <Sticker name={sticker} size={64} />
      <p>{children}</p>
    </div>
  );
}
