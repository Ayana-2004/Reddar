// Keeps hyphenated words ("State-by-State", "O-negative") on one line so text
// never wraps as "State-by-" / "State". Plain text in, same text out.
// With `title`, headings also keep short words with the next one ("The Complete",
// "10 Common") and the last two words together, so a title never breaks as
// "...Blood? The" / "Complete..." or leaves one word alone (bug 037 reopened).
// Display only: the page title, SEO data and share text keep the plain string.
const GLUE = new Set(["the", "and", "for", "of", "to", "a", "an", "in", "on", "&", "vs."]);
const PAIRS = new Set(["Donation", "Group", "Groups", "Types", "Bank"]);
const NBSP = " ";

function glue(text) {
  const words = text.split(" ");
  let out = "";
  words.forEach((w, i) => {
    if (i === 0) { out = w; return; }
    const prev = words[i - 1];
    const keep =
      GLUE.has(prev.toLowerCase()) ||
      /^\d+$/.test(prev) ||
      i === words.length - 1 ||
      /\?$/.test(w) || // "Donate Blood?" stays together, never "Blood?" alone
      (prev === "Blood" && PAIRS.has(w)) || // "Blood Donation", "Blood Group"...
      (prev === "Whole" && w.startsWith("Blood")); // "Whole Blood"
    out += (keep ? NBSP : " ") + w;
  });
  return out;
}

export default function NoBreakHyphens({ children, title = false }) {
  if (typeof children !== "string") return children;
  const text = title ? glue(children) : children;
  return text.split(/(\S*-\S*)/).map((part, i) =>
    part.includes("-") ? (
      <span key={i} style={{ whiteSpace: "nowrap" }}>{part}</span>
    ) : (
      part
    )
  );
}
