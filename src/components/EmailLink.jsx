import { useState, useRef, useEffect } from "react";

// An email link that always leads to a new email (bugs 054, 055).
// A mailto link only opens an email app when the computer has one set up; without one
// nothing happens, and no website can change that. So the click still tries the email app,
// and also opens a small menu: Gmail or Outlook start a new draft in the browser with the
// address filled in, or copy the address.
export default function EmailLink({ email, subject = "", className, children }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrap = useRef(null);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Close on a click outside or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const to = encodeURIComponent(email);
  const su = encodeURIComponent(subject);
  const mailto = `mailto:${email}${subject ? `?subject=${su}` : ""}`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${to}${subject ? `&su=${su}` : ""}`;
  const outlook = `https://outlook.live.com/mail/0/deeplink/compose?to=${to}${subject ? `&subject=${su}` : ""}`;

  const copy = () => {
    navigator.clipboard?.writeText(email).then(() => {
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2500);
    }).catch(() => {});
  };

  return (
    <span className="email-link" ref={wrap}>
      {/* No preventDefault: the email app still opens when there is one */}
      <a href={mailto} className={className} onClick={() => setOpen(true)} aria-haspopup="true" aria-expanded={open}>
        {children || email}
      </a>
      {open && (
        <span className="email-menu" role="menu">
          <span className="email-menu-title">Write to {email} with</span>
          <a role="menuitem" href={gmail} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>Gmail</a>
          <a role="menuitem" href={outlook} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>Outlook</a>
          <button type="button" role="menuitem" onClick={copy}>{copied ? "Copied" : "Copy address"}</button>
        </span>
      )}
    </span>
  );
}
