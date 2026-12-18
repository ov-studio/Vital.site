'use client';
import * as ui_iconbutton from '@/ui/iconbutton';
import * as react         from 'react';
import * as lucide        from 'lucide-react';
import './index.css';

const STORAGE_KEY      = 'vital.docs.sidebar-width';
const MIN_WIDTH        = 240;
const MAX_WIDTH        = 560;
const HANDLE_WIDTH     = 10;
const HOVER_GAP_INSIDE = 10;
const EASE_MS          = 60;
const HOVER_DELAY      = 1000;
const DEBUG_ZONE       = false;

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
  const zoneEl    = react.useRef<HTMLDivElement>(null);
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

  const moveTo = (px: number) => {
    if (handle.current) handle.current.style.left = `${px}px`;
    if (zoneEl.current) zoneEl.current.style.left = `${px - HOVER_GAP_INSIDE}px`;
  };

  const syncHandle = () => moveTo(asideLeft.current + cur.current);

  const inZone = (x: number, y: number) => {
    if (window.innerWidth < 768) return false;
    const aside = getAside();
    if (!aside || aside.getAttribute('data-collapsed') === 'true') return false;
    const r = aside.getBoundingClientRect();
    if (r.width === 0) return false;
    edge.current = r.right;
    const top = handle.current ? handle.current.getBoundingClientRect().top : 0;
    return y >= top
        && x >= r.right - HOVER_GAP_INSIDE
        && x <= r.right + HANDLE_WIDTH;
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
    } 
    else {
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

    const place = () => {
      const aside = getAside();
      if (!aside) return;
      edge.current = aside.getBoundingClientRect().right;
      if (!dragging.current && !loop.current) moveTo(edge.current);
    };
    const aside = getAside();
    const ro = new ResizeObserver(place);
    if (aside) ro.observe(aside);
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
        place();
        if (timer === undefined) {
          timer = window.setTimeout(() => { timer = undefined; setActive(true); }, HOVER_DELAY);
        }
      } 
      else {
        clearTimer();
      }
    };
    const onLeaveWindow = () => { clearTimer(); if (!dragging.current) setActive(false); };

    window.addEventListener('pointermove', onMove, { capture: true, passive: true });
    document.documentElement.addEventListener('pointerleave', onLeaveWindow);

    return () => {
      ro.disconnect();
      clearTimer();
      window.removeEventListener('resize', place);
      window.removeEventListener('pointermove', onMove, { capture: true });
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
    <>
      {DEBUG_ZONE && (
        <div
          ref={zoneEl}
          style={{
            position: 'fixed', top: 'var(--nav-h)', bottom: 0, zIndex: 29,
            left: -9999, width: HOVER_GAP_INSIDE + HANDLE_WIDTH,
            background: 'rgba(255, 0, 0, 0.18)', pointerEvents: 'none',
          }}
        />
      )}
      <div
        ref={handle}
        className="sidebar-resizer"
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize sidebar"
        tabIndex={0}
        style={{ width: HANDLE_WIDTH }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={reset}
        onKeyDown={onKeyDown}
      />
    </>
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
