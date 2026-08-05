/**
 * Notifications abstraction.
 *
 * The app only needs a way to "send a reminder" — it shouldn't care whether
 * that's email, SMS, or a push notification. Swap the implementation for a
 * real provider (e.g. Resend, SES, Twilio) without touching call sites.
 */

export interface Notification {
  to: string; // email address or channel identifier
  subject: string;
  body: string;
}

export interface Notifier {
  send(notification: Notification): Promise<void>;
}

/** Development notifier — logs to the console instead of sending anything. */
export class ConsoleNotifier implements Notifier {
  async send(notification: Notification): Promise<void> {
    console.log(
      `[notify] -> ${notification.to}\n  subject: ${notification.subject}\n  body: ${notification.body}`
    );
  }
}

// Singleton used across the app. Replace with a real notifier in production.
export const notifier: Notifier = new ConsoleNotifier();

/** Reminder to confirm availability for an upcoming game. */
export async function sendAvailabilityReminder(
  to: string,
  date: Date,
  location?: string | null
): Promise<void> {
  const when = date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "short",
  });
  await notifier.send({
    to,
    subject: `Are you in for football on ${when}?`,
    body: `We've got a game on ${when}${
      location ? ` at ${location}` : ""
    }. Let us know if you're in.`,
  });
}

/** Reminder that a player owes subs. */
export async function sendSubsReminder(
  to: string,
  playerName: string,
  amountOwed: number
): Promise<void> {
  await notifier.send({
    to,
    subject: "Football subs reminder",
    body: `Hi ${playerName}, you currently owe £${amountOwed.toFixed(
      2
    )} in subs. Please settle up when you get a chance. Cheers!`,
  });
}
