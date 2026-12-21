'use client';
import { useEffect, useRef } from 'react';

// After this long without a click, key, scroll or touch, admin pages stop refreshing
// until the person is back. Neon sleeps after ~5 minutes without queries, so this
// must stay under a few minutes or an unattended screen keeps it awake.
export const IDLE_AFTER_MS = 4 * 60 * 1000;

const ACTIVITY_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'scroll', 'touchstart'];

/**
 * Runs `fn` now and every `ms` while the tab is on screen AND someone is using it,
 * and once more when the tab comes back or the person returns (`immediate: false`
 * skips the first call when the page loads the data itself).
 *
 * Hidden tabs never call it, and neither do visible ones nobody has touched for
 * IDLE_AFTER_MS: the database (Neon) only sleeps after a few minutes without
 * requests, and an admin page left open on a desktop or iPad (visible, but
 * unattended) refreshing every 2 minutes kept it awake (and billed) all day.
 */
export default function usePolling(fn, ms, { enabled = true, immediate = true } = {}) {
  const fnRef = useRef(fn);
  fnRef.current = fn;

  useEffect(() => {
    if (!enabled || typeof document === 'undefined') return undefined;
    let last = 0;
    let lastActivity = Date.now();
    const isIdle = () => Date.now() - lastActivity > IDLE_AFTER_MS;

    const run = () => {
      if (document.visibilityState !== 'visible' || isIdle()) return;
      last = Date.now();
      fnRef.current();
    };
    // Catch up at once if a refresh was skipped while away
    const catchUp = () => {
      if (Date.now() - last >= ms) run();
    };

    if (immediate) run(); else last = Date.now();
    const id = setInterval(run, ms);

    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      lastActivity = Date.now();
      catchUp();
    };
    let throttle = 0;
    const onActivity = () => {
      const now = Date.now();
      if (now - throttle < 5000) return;
      throttle = now;
      const wasIdle = isIdle();
      lastActivity = now;
      if (wasIdle) catchUp();
    };

    document.addEventListener('visibilitychange', onVisible);
    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true, capture: true }));
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, onActivity, { capture: true }));
    };
  }, [ms, enabled, immediate]);
}

// Admin alerts, the order list and the live-visitor count refresh this often
export const ADMIN_POLL_MS = 2 * 60 * 1000;
