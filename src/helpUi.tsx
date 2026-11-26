import { useState } from "react";
import { accountsSupported, useAccount } from "./account";
import { AccountSheet } from "./accountUi";
import { BACKUP_PROMO_TEXT, FEEDBACK_EMAIL, feedbackMailto, HELP_FAQ, parseStamp, showBackupPromo } from "./nudges";
import { useStore } from "./store";
import { Sheet } from "./ui";

/** FAQ and send feedback. The web has no intro to replay. */
export function HelpSheet({ onClose }: { onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <Sheet title="Help" onClose={onClose}>
      <a href={feedbackMailto("Web app")} className="press flex min-h-12 w-full items-center justify-center rounded-2xl border-2 border-line bg-panel font-semibold text-fg">Send feedback</a>
      <p className="mt-5 mb-1 text-xs font-medium text-mute">Questions people ask</p>
      <div className="border-t border-line">
        {HELP_FAQ.map((f) => (
          <details key={f.q} className="border-b border-line">
            <summary className="flex min-h-12 cursor-pointer items-center py-3 text-[15px] font-medium text-fg">{f.q}</summary>
            <p className="pb-3 text-sm leading-6 text-teal">{f.a}</p>
          </details>
        ))}
      </div>
      <p className="mt-4 text-[13px] leading-5 text-mute">
        Stuck, found a bug or want a rule added? Email <span className="select-all text-teal">{FEEDBACK_EMAIL}</span>.{" "}
        <button type="button" onClick={() => void navigator.clipboard?.writeText(FEEDBACK_EMAIL).then(() => setCopied(true)).catch(() => {})}
          aria-label="Copy email address" className="press font-semibold text-sun">{copied ? "Copied" : "Copy"}</button>
      </p>
    </Sheet>
  );
}

const PROMO_KEY = "gully-backup-promo-off";
const readStamp = () => { try { return parseStamp(localStorage.getItem(PROMO_KEY)); } catch { return null; } };

/** Nudges a signed-out browser with a few matches to sign in. Dismissing snoozes it for 14 days. */
export function BackupPromo() {
  const signedIn = useAccount((s) => !!(s.phone || s.google));
  const count = useStore((s) => s.matches.length);
  const [off, setOff] = useState(readStamp);
  const [open, setOpen] = useState(false);
  if (!showBackupPromo({ supported: accountsSupported, signedIn, matches: count, dismissedAt: off, now: Date.now() })) return open ? <AccountSheet onClose={() => setOpen(false)} /> : null;
  const dismiss = () => { const t = Date.now(); setOff(t); try { localStorage.setItem(PROMO_KEY, String(t)); } catch { /* private mode */ } };
  return (
    <div className="flex items-center gap-3 rounded-3xl border border-sun/35 bg-sun/10 p-3.5">
      <p className="flex-1 text-[13px] leading-5 text-teal">{BACKUP_PROMO_TEXT}</p>
      <button type="button" onClick={() => setOpen(true)} aria-label="Sign in to back up your matches" className="press min-h-10 shrink-0 rounded-full bg-sun px-3.5 text-[13px] font-bold text-ink">Sign in</button>
      <button type="button" onClick={dismiss} aria-label="Hide for now" className="press -mr-1 grid h-10 w-10 shrink-0 place-items-center rounded-full text-mute">✕</button>
      {open && <AccountSheet onClose={() => setOpen(false)} />}
    </div>
  );
}
