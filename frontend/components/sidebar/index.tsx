'use client';
import * as ui_iconbutton from '@/ui/iconbutton';
import * as react         from 'react';
import * as lucide        from 'lucide-react';
import './index.css';

const STORAGE_KEY = 'vital.docs.sidebar-width';
const MIN_WIDTH   = 240;
const MAX_WIDTH   = 560;
const HANDLE_WIDTH = 8;     // keep in sync with .sidebar-resizer width
const EASE_MS      = 55;    // smoothing time-constant: higher = floatier, lower = snappier
const HOVER_DELAY  = 1000;  // ms the pointer must rest on the edge before it activates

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
  const handle    = react.useRef<HTMLDivElement>(null);
  const edge      = react.useRef(0);
  const dragging  = react.useRef(false);
  const asideLeft = react.useRef(0);
  const cur       = react.useRef(0);
  const target    = react.useRef(0);
  const last      = react.useRef(0);
  const loop      = react.useRef(0);
  const resetting = react.useRef(false);

  const save = (w: number) => {
    try { localStorage.setItem(STORAGE_KEY, String(Math.round(w))); } catch {}
  };

  const syncHandle = () => {
    if (handle.current) handle.current.style.left = `${asideLeft.current + cur.current}px`;
  };

  const inZone = (x: number, y: number) => {
    const h = handle.current;
    if (!h || h.offsetWidth === 0) return false;
    return y >= h.getBoundingClientRect().top
        && x >= edge.current - 1
        && x <= edge.current + HANDLE_WIDTH;
  };

  const begin = () => {
    const aside = getAside();
    if (!aside) return false;
    const r = aside.getBoundingClientRect();
    asideLeft.current = r.left;
    cur.current       = r.width;
    return true;
  };

  const finish = () => {
    const root = document.documentElement;
    loop.current = 0;
    root.removeAttribute('data-sidebar-animating');
    edge.current = asideLeft.current + cur.current;
    syncHandle();
    if (dragging.current) return;
    if (resetting.current) {
      resetting.current = false;
      root.style.removeProperty('--sidebar-width');
      root.removeAttribute('data-sidebar-resized');
      try { localStorage.removeItem(STORAGE_KEY); } catch {}
    } else {
      save(cur.current);
    }
  };

  const step = (t: number) => {
    const dt   = Math.min(t - last.current, 50);
    last.current = t;
    const diff = target.current - cur.current;
    if (Math.abs(diff) < 0.3) {
      cur.current = target.current;
      applyWidth(cur.current);
      finish();
      return;
    }
    cur.current += diff * (1 - Math.exp(-dt / EASE_MS));
    applyWidth(cur.current);
    syncHandle();
    loop.current = requestAnimationFrame(step);
  };

  const run = () => {
    if (loop.current) return;
    document.documentElement.setAttribute('data-sidebar-animating', '');
    last.current = performance.now();
    loop.current = requestAnimationFrame(step);
  };

  react.useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(STORAGE_KEY));
      if (saved) applyWidth(clampWidth(saved));
    } catch {}

    const aside = getAside();
    if (!aside) return;

    const place = () => {
      edge.current = aside.getBoundingClientRect().right;
      if (handle.current && !dragging.current && !loop.current) {
        handle.current.style.left = `${edge.current}px`;
      }
    };
    const ro = new ResizeObserver(place);
    ro.observe(aside);
    window.addEventListener('resize', place);
    place();

    let timer: number | undefined;
    const clearTimer = () => {
      if (timer !== undefined) { window.clearTimeout(timer); timer = undefined; }
    };
    const setActive = (v: boolean) => handle.current?.classList.toggle('active', v);

    const onMove = (e: PointerEvent) => {
      if (dragging.current) return;
      const inside = inZone(e.clientX, e.clientY);
      if (handle.current?.classList.contains('active')) {
        if (!inside) setActive(false);
        return;
      }
      if (inside) {
        if (timer === undefined) {
          timer = window.setTimeout(() => { timer = undefined; setActive(true); }, HOVER_DELAY);
        }
      } else {
        clearTimer();
      }
    };
    const onLeaveWindow = () => { clearTimer(); if (!dragging.current) setActive(false); };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeaveWindow);

    return () => {
      ro.disconnect();
      clearTimer();
      window.removeEventListener('resize', place);
      document.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeaveWindow);
      cancelAnimationFrame(loop.current);
      document.documentElement.removeAttribute('data-sidebar-animating');
    };
  }, []);

  const onPointerDown = (e: react.PointerEvent<HTMLDivElement>) => {
    if (!begin()) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging.current = true;
    target.current   = cur.current;
    document.documentElement.setAttribute('data-sidebar-dragging', '');
  };

  const onPointerMove = (e: react.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    target.current = clampWidth(e.clientX - asideLeft.current);
    run();
  };

  const endDrag = (e: react.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    document.documentElement.removeAttribute('data-sidebar-dragging');
    if (!inZone(e.clientX, e.clientY)) handle.current?.classList.remove('active');
    run();
  };

  const reset = () => {
    const root = document.documentElement;
    if (!begin()) return;
    const from = cur.current;
    root.style.removeProperty('--sidebar-width');
    root.removeAttribute('data-sidebar-resized');
    const def = getAside()!.getBoundingClientRect().width;
    applyWidth(from);
    resetting.current = true;
    target.current    = def;
    run();
  };

  const onKeyDown = (e: react.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (!begin()) return;
    e.preventDefault();
    target.current = clampWidth(cur.current + (e.key === 'ArrowRight' ? 16 : -16));
    run();
  };

  return (
    <div
      ref={handle}
      className="sidebar-resizer"
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize sidebar"
      tabIndex={0}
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