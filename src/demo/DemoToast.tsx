"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DEMO_EVENT } from "./notice";

/* How long the ribbon stays open before it folds into a chip. */
const COLLAPSE_AFTER_MS = 8000;
const KEY = "medelis-demo-ribbon";

type Ribbon = "open" | "collapsed" | "closed";

/**
 * The admin's demo ribbon along the bottom (open, then folded into a small
 * chip after a few seconds, or closed for the visit), plus the notice every
 * save and delete raises.
 */
export default function DemoToast() {
  const [message, setMessage] = useState<string | null>(null);
  const [ribbon, setRibbon] = useState<Ribbon>("open");
  const [held, setHeld] = useState(false);

  // A visit that already saw the ribbon starts folded, or without it once closed.
  useEffect(() => {
    const stored = sessionStorage.getItem(KEY);
    if (stored === "closed" || stored === "collapsed") setRibbon(stored);
  }, []);

  // Folds on its own unless the pointer or focus is on it.
  useEffect(() => {
    if (ribbon !== "open" || held) return;
    const timer = setTimeout(() => {
      setRibbon("collapsed");
      sessionStorage.setItem(KEY, "collapsed");
    }, COLLAPSE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [ribbon, held]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const show = (event: Event) => {
      setMessage((event as CustomEvent<string>).detail);
      clearTimeout(timer);
      timer = setTimeout(() => setMessage(null), 4200);
    };
    window.addEventListener(DEMO_EVENT, show);
    return () => {
      window.removeEventListener(DEMO_EVENT, show);
      clearTimeout(timer);
    };
  }, []);

  const close = () => {
    setRibbon("closed");
    sessionStorage.setItem(KEY, "closed");
  };

  return (
    <>
      {ribbon === "open" && (
        <div
          className="demo-ribbon"
          role="note"
          onPointerEnter={() => setHeld(true)}
          onPointerLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={() => setHeld(false)}
        >
          <span>
            <strong>Design demo on sample data.</strong>{" "}
            <span className="demo-ribbon-more">Nothing here reaches a real database. </span>
            <Link href="/">Back to the website →</Link>
          </span>
          <button type="button" className="demo-ribbon-close" onClick={close} aria-label="Close the demo notice">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        </div>
      )}
      {ribbon === "collapsed" && (
        <button
          type="button"
          className="demo-chip"
          onClick={() => setRibbon("open")}
          aria-label="Sample data: show the demo notice"
        >
          <span className="demo-chip-dot" aria-hidden="true" />
          Sample data
        </button>
      )}
      <div className="demo-toast" role="status" aria-live="polite" data-open={message ? "" : undefined}>
        {message}
      </div>
    </>
  );
}
