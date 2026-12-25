import type { OpenDay } from './events';
/** Browsers cannot schedule reminders, so the web version hides the button. */
export const REMINDERS_SUPPORTED = false;
export async function setReminders(_: OpenDay): Promise<string[] | 'denied' | 'late'> { return 'denied'; }
export const cancelReminders = async (_: string[]) => {};
