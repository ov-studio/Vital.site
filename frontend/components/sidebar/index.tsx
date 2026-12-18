'use client';
import * as ui_iconbutton from '@/ui/iconbutton';
import * as react         from 'react';
import * as lucide        from 'lucide-react';
import './index.css';

const STORAGE_KEY = 'vital.docs.sidebar-width';
const MIN_WIDTH   = 240;
const MAX_WIDTH   = 560;

function clampWidth(w: number) {
  const max = Math.min(MAX_WIDTH, Math.floor(window.innerWidth * 0.5));
  return Math.round(Math.max(MIN_WIDTH, Math.min(max, w)));
}

function applyWidth(w: number) {
  const root = document.documentElement;
  root.style.setProperty('--sidebar-width', `${w}px`);
  root.setAttribute('data-sidebar-resized', '');
}

function getAside() {
  return document.querySelector('#nd-sidebar') as HTMLElement | null;
}

export function SidebarResizer() {
  const [x, setX]   = react.useState<number | null>(null);
  const dragging    = react.useRef(false);
  const lastWidth   = react.useRef(0);

  react.useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(STORAGE_KEY));
      if (saved) applyWidth(clampWidth(saved));
    } catch {}

    const aside = getAside();
    if (!aside) return;

    const measure = () => setX(aside.getBoundingClientRect().right);
    const ro = new ResizeObserver(measure);
    ro.observe(aside);
    window.addEventListener('resize', measure);
    measure();

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const save = (w: number) => {
    try { localStorage.setItem(STORAGE_KEY, String(w)); } catch {}
  };

  const onPointerDown = (e: react.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging.current = true;
    document.documentElement.setAttribute('data-sidebar-dragging', '');
  };

  const onPointerMove = (e: react.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const aside = getAside();
    if (!aside) return;
    const w = clampWidth(e.clientX - aside.getBoundingClientRect().left);
    lastWidth.current = w;
    applyWidth(w);
  };

  const endDrag = () => {
    if (!dragging.current) return;
    dragging.current = false;
    document.documentElement.removeAttribute('data-sidebar-dragging');
    if (lastWidth.current) save(lastWidth.current);
  };

  const reset = () => {
    const root = document.documentElement;
    root.style.removeProperty('--sidebar-width');
    root.removeAttribute('data-sidebar-resized');
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
  };

  const onKeyDown = (e: react.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const aside = getAside();
    if (!aside) return;
    e.preventDefault();
    const step = e.key === 'ArrowRight' ? 16 : -16;
    const w = clampWidth(aside.getBoundingClientRect().width + step);
    applyWidth(w);
    save(w);
  };

  if (x === null) return null;
  return (
    <div
      className="sidebar-resizer"
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize sidebar"
      tabIndex={0}
      style={{ left: x }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDoubleClick={reset}
      onKeyDown={onKeyDown}
    />
  );
}

export function SidebarToggle() {
  const [collapsed, setCollapsed] = react.useState(false);

  const toggle = () => {
    const sidebar = document.querySelector('#nd-sidebar') as HTMLElement;
    if (!sidebar) return;
    const next = !collapsed;
    setCollapsed(next);
    sidebar.setAttribute('data-collapsed', String(next));
  };

  return (
    <ui_iconbutton.IconButton
      className="sidebar-toggle-btn"
      icon={lucide.PanelLeft}
      iconProps={{ size: 18, strokeWidth: 2.2 }}
      onClick={toggle}
    />
  );
}