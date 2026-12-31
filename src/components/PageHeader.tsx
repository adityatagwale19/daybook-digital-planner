import { useContext, type ReactNode } from 'react';
import { UNSAFE_LocationContext } from 'react-router';
import { navItem } from '@/app/navigation';
import { Sticker, type StickerName } from './Sticker';
import './PageHeader.css';

interface Props {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  /** Defaults to the current page's sticker. */
  sticker?: StickerName;
}

/** The current page's sticker. Pages rendered on their own (in tests) have no route, so no sticker. */
function usePageSticker(): StickerName | undefined {
  const pathname = useContext(UNSAFE_LocationContext)?.location?.pathname ?? '';
  return navItem(pathname.split('/')[1] ?? '')?.sticker;
}

export function PageHeader({ title, subtitle, actions, sticker }: Props) {
  const fromRoute = usePageSticker();
  const name = sticker ?? fromRoute;
  return (
    <header className="page-header">
      <div className="page-header-title">
        {name && <Sticker name={name} size={48} />}
        <div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="page-header-actions">{actions}</div>}
    </header>
  );
}
