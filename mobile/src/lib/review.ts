import * as StoreReview from "expo-store-review";
import { backupAskDue, backupAskIsNew, finishedReal, justFinished, reviewAskDue, reviewUsedAfter } from "@shared/nudges";
import { EV } from "@shared/events";
import { accountsSupported, useAccount } from "./account";
import { useStore } from "./store";
import { track } from "./track";

/**
 * Asks Play for its own review dialog when the rule in nudges.ts says this Result visit is the one.
 * Play decides whether the dialog really shows, and never tells the app, so one request counts as asked.
 */
export async function askForReview(matchId: string): Promise<void> {
  const s = useStore.getState(), m = s.matches.find((x) => x.id === matchId);
  // Undone in the meantime: the match is live again, so this was not a finished match after all.
  if (!m || m.status !== "done") return;
  const acct = useAccount.getState(), finished = finishedReal(s.matches);
  const backup = backupAskDue({ supported: accountsSupported, signedIn: !!(acct.phone || acct.google), finished, asked: s.backupAsked });
  const due = reviewAskDue({ finished, used: s.reviewAsked, justFinished: justFinished(m, Date.now()), demo: !!m.demo, backupIsNew: backupAskIsNew(backup, finished) });
  if (!due) return;
  let requested = false;
  try {
    if (await StoreReview.isAvailableAsync()) { await StoreReview.requestReview(); requested = true; }
  } catch { /* no Play services, or not installed from Play */ }
  useStore.setState({ reviewAsked: reviewUsedAfter(due, requested) });
  track(EV.review_ask, { at: due, requested: requested ? 1 : 0 });
  if (__DEV__) console.log(`[review] chance ${due} at ${finished} finished matches, requested=${requested}`);
}
