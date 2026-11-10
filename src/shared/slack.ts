import "server-only";
import { serverEnv } from "./server-env";

/**
 * Post one line to the alerts channel (FR-AIC-10: "paused automatically, with
 * a Slack alert"). An incoming webhook set in SLACK_ALERT_WEBHOOK_URL; unset
 * means the alert is shown in the app only. Never throws: an alert that
 * cannot be posted is logged and the job carries on.
 */
export async function postSlackAlert(text: string): Promise<boolean> {
  const url = serverEnv.SLACK_ALERT_WEBHOOK_URL;
  if (!url) return false;
  try {
    const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }), signal: AbortSignal.timeout(10_000) });
    if (!res.ok) console.error(`slack: alert not posted (${res.status})`);
    return res.ok;
  } catch (err) {
    console.error("slack: alert not posted", err);
    return false;
  }
}
