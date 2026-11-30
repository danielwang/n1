import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Button } from './button';
import dialogClose from '../../assets/notifications/close.svg';

interface DialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode | ((close: () => void) => ReactNode);
  className?: string;
  hideHeading?: boolean;
  closeIcon?: ReactNode;
  size?: 'small' | 'medium' | 'large';
  confirmation?: boolean;
}

// Native dialog supplies focus containment, Escape, and return-to-trigger focus.
export function Dialog({ title, onClose, children, className = '', hideHeading = false, closeIcon, size = 'small', confirmation = false }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<number>();
  const requestClose = () => {
    if (closing) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.input === 'keyboard' || ref.current?.dataset.instant === 'true') {
      onClose();
      return;
    }
    setClosing(true);
    closeTimer.current = window.setTimeout(onClose, 160);
  };
  useEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (dialog) dialog.dataset.instant = String(document.documentElement.dataset.input === 'keyboard');
    dialog?.showModal();
    return () => {
      window.clearTimeout(closeTimer.current);
      dialog?.close();
      if (trigger?.isConnected) trigger.focus();
    };
  }, []);

  const layout = hideHeading || closeIcon ? 'custom' : confirmation ? 'confirmation' : 'standard';

  return <dialog ref={ref} className={`oc-dialog ${className}`} aria-labelledby={titleId} data-layout={layout} data-size={size} data-state={closing ? 'closed' : 'open'}
    onTransitionEnd={event => {
      if (closing && event.target === event.currentTarget && event.propertyName === 'opacity') {
        window.clearTimeout(closeTimer.current);
        onClose();
      }
    }}
    onCancel={event => {
      if (event.target !== event.currentTarget) return;
      event.preventDefault();
      onClose();
    }}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) requestClose();
    }}>
    {hideHeading ? <h2 id={titleId} className="oc-sr-only">{title}</h2> : <div className="oc-dialog-heading"><h2 id={titleId}>{title}</h2>
      {!confirmation && <Button size="icon" aria-label={`Close ${title}`} onClick={requestClose}>{closeIcon ?? <img src={dialogClose} alt="" width="24" height="24" />}</Button>}
    </div>}
    {typeof children === 'function' ? children(requestClose) : children}
  </dialog>;
}
