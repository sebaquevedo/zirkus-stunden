/**
 * Custom hours for the day sheet: any amount the presets do not cover.
 * The rule lives here so the component only owns the draft text and the UI state.
 */

export const MIN_HOURS = 0.5;
export const MAX_HOURS = 12;
export const HOUR_STEP = 0.5;

export type HoursDraftError = "empty" | "not-a-number" | "out-of-range" | "not-half-step";

/** Parsed amount, or the reason why the draft cannot be stored. */
export type HoursDraft = { hours: number } | { error: HoursDraftError };

/** Unsigned decimal written with a point or a comma; signs and letters are out. */
const DECIMAL = /^\d+(?:[.,]\d+)?$/;

/**
 * Reads the text typed in the custom field.
 * "2", "2,5" and "2.5" are the same amount; the canonical value is the number.
 */
export function parseHoursDraft(text: string): HoursDraft {
  const raw = text.trim();
  if (raw === "") return { error: "empty" };
  if (!DECIMAL.test(raw)) return { error: "not-a-number" };

  const hours = Number(raw.replace(",", "."));
  // Range first, step second: "13" is out of range although it is a whole half step.
  if (hours < MIN_HOURS || hours > MAX_HOURS) return { error: "out-of-range" };

  const steps = hours / HOUR_STEP;
  if (Math.abs(steps - Math.round(steps)) > 1e-9) return { error: "not-half-step" };

  return { hours };
}
