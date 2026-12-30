"use client";

import { useEffect, useState } from "react";
import { RELOAD_GAP_MS, RELOAD_KEY } from "@/lib/asset-recovery";

// Replaces Next's bare "Application error" screen. Most crashes here are a file
// that hadn't finished deploying, so reload once before saying anything.
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    console.error(error);
    let recent = true;
    try {
      recent = Date.now() - Number(sessionStorage.getItem(RELOAD_KEY) || 0) < RELOAD_GAP_MS;
      if (!recent) sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    } catch {
      // Storage blocked: without the guard a reload could loop, so ask instead.
    }
    const timer = window.setTimeout(() => (recent ? setFailed(true) : window.location.reload()), recent ? 0 : 900);
    return () => window.clearTimeout(timer);
  }, [error]);

  const button = { display: "inline-flex", alignItems: "center", minHeight: 52, padding: "0 24px", font: "600 16px system-ui, sans-serif", cursor: "pointer", border: "1px solid #17161a", textDecoration: "none" } as const;

  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#fff", color: "#17161a", fontFamily: "system-ui, sans-serif" }}>
        <title>Artace Studio</title>
        <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", maxWidth: 560, margin: "0 auto", padding: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- must not depend on app code */}
          <img src="/Artace-logo.svg" alt="Artace Studio" width={72} height={52} />
          {failed ? (
            <>
              <h1 style={{ fontSize: 34, lineHeight: 1.15, margin: "28px 0 12px", fontWeight: 500 }}>This page didn&apos;t load properly</h1>
              <p style={{ fontSize: 18, lineHeight: 1.6, margin: "0 0 28px" }}>Try it once more. If it still doesn&apos;t work, message us on WhatsApp at +91 96576 09102 and we&apos;ll help.</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <button type="button" onClick={() => window.location.reload()} style={{ ...button, background: "#17161a", color: "#fff" }}>Try again</button>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full page load is the point */}
                <a href="/" style={{ ...button, color: "#17161a" }}>Go to the homepage</a>
              </div>
            </>
          ) : (
            <p role="status" style={{ fontSize: 18, marginTop: 28 }}>Loading the page again…</p>
          )}
        </main>
      </body>
    </html>
  );
}
