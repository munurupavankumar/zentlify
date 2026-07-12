"use client";
import { useState, useEffect, useLayoutEffect } from "react";
import Loader from "@/components/Loader";

const SEEN_KEY = "zentlify-intro-seen";

// Branded intro overlay that sits on top of the (already-rendered) page for a
// few seconds, then disappears. Plays once per browser session (sessionStorage)
// so repeat navigations within the same visit aren't interrupted every time.
// Kept as a small client island so the homepage itself can be a Server Component.
export default function IntroOverlay() {
  const [intro, setIntro] = useState("loader"); // "loader" | "video" | "done"

  // Runs before paint so a repeat-in-session visit never flashes the overlay.
  // Initial state always matches the server-rendered "loader" markup, so the
  // very first visit in a session still plays the full sequence unchanged.
  useLayoutEffect(() => {
    if (sessionStorage.getItem(SEEN_KEY)) {
      setIntro("done");
    } else {
      sessionStorage.setItem(SEEN_KEY, "1");
    }
  }, []);

  useEffect(() => {
    if (intro === "done") return;
    const t1 = setTimeout(() => setIntro("video"), 1000);
    const t2 = setTimeout(() => setIntro("done"), 3000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [intro]);

  if (intro === "done") return null;

  return (
    <div className="intro-overlay">
      {intro === "loader" ? (
        <Loader />
      ) : (
        <div className="video-container">
          <video src="/zentlify-logo.mp4" autoPlay muted className="logo-video" />
        </div>
      )}
    </div>
  );
}
