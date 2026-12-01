import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import "./ShareBar.css";

// Share buttons (bug 064). Plain links that open each platform's own share page:
// no third-party scripts load on the site, so nothing tracks visitors until they choose to share.
const targets = [
  { name: "WhatsApp", href: (u, t) => `https://wa.me/?text=${encodeURIComponent(`${t} ${u}`)}` },
  { name: "Facebook", href: (u) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}` },
  { name: "X", href: (u, t) => `https://x.com/intent/post?text=${encodeURIComponent(t)}&url=${encodeURIComponent(u)}` },
  { name: "LinkedIn", href: (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(u)}` },
  { name: "Telegram", href: (u, t) => `https://t.me/share/url?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}` },
];

// Phones have a built-in share sheet. Read on the client only (server snapshot false),
// so the prerendered HTML and the first client render match.
const noSubscribe = () => () => {};
const hasNativeShare = () => typeof navigator.share === "function";
const noNativeShare = () => false;

export default function ShareBar({ url, text, label = "Share REDDAR", theme = "light" }) {
  const canNative = useSyncExternalStore(noSubscribe, hasNativeShare, noNativeShare);
  const [note, setNote] = useState("");
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const show = (msg) => {
    setNote(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNote(""), 4000);
  };

  const copy = () => {
    show(`Link: ${url}`);
    navigator.clipboard?.writeText(url).then(() => show("Link copied")).catch(() => {});
  };

  const nativeShare = () => {
    navigator.share({ title: "REDDAR", text, url }).catch(() => {}); // closing the sheet is not an error
  };

  return (
    <div className={`share share--${theme}`}>
      <span className="share-label">{label}</span>
      <div className="share-row">
        {canNative && (
          <button type="button" className="share-btn share-btn--main" onClick={nativeShare}>
            Share
          </button>
        )}
        {targets.map((t) => (
          <a
            key={t.name}
            className="share-btn"
            href={t.href(url, text)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Share on ${t.name} (opens in a new tab)`}
          >
            {t.name}
          </a>
        ))}
        <button type="button" className="share-btn" onClick={copy}>Copy link</button>
      </div>
      <span className={`email-toast${note ? " email-toast--show" : ""}`} role="status" aria-live="polite">{note}</span>
    </div>
  );
}
