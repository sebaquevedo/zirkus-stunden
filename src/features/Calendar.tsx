import type { Iso } from "../domain/date";
import { monthOf } from "../domain/date";
import { canClear, type DayEntry, type DayMap } from "../domain/entries";
import { formatEur, formatHours } from "../domain/money";
import type { Lang } from "../domain/types";
import type { Messages } from "../i18n/types";
import { LOCALES, dayLong, dayShort, monthLong, weekdayLong, weekdayShort } from "../i18n";
import { SwapIcon } from "../ui/icons";

export interface CalendarProps {
  days: DayMap;
  lang: Lang;
  today: Iso;
  t: Messages;
  teacherName: (id: string) => string;
  onOpenDay: (iso: Iso) => void;
}

interface DayState {
  taken: boolean;
  absent: boolean;
  hours: number;
  note?: string;
}

function stateOf(entry: DayEntry | undefined): DayState {
  return {
    hours: entry?.hours ?? 0,
    absent: Boolean(entry?.absence),
    taken: entry?.absence?.status === "taken",
    note: entry?.note,
  };
}

function dayLabel(
  iso: Iso,
  entry: DayEntry | undefined,
  lang: Lang,
  t: Messages,
  teacherName: (id: string) => string,
): string {
  const state = stateOf(entry);
  const absence = entry?.absence;
  const suffix = absence
    ? ", " + (state.taken ? t.tagConfirmed(teacherName(absence.teacherId)) : t.tagPending(teacherName(absence.teacherId)))
    : state.hours > 0
      ? ", " + formatHours(state.hours, LOCALES[lang]) + " h"
      : ", " + t.noHours;
  return dayLong(iso, lang) + suffix;
}

export function MonthView({
  grid,
  anchor,
  days,
  lang,
  today,
  t,
  teacherName,
  onOpenDay,
}: CalendarProps & { grid: Iso[]; anchor: Iso }) {
  const month = monthOf(anchor);
  const weekdays = grid.slice(0, 7).map((iso) => weekdayShort(iso, lang));

  return (
    <section>
      <div className="dow" aria-hidden="true">
        {weekdays.map((label, index) => (
          <span key={`${label}-${index}`}>{label}</span>
        ))}
      </div>
      {[0, 1, 2, 3, 4, 5].map((week) => (
        <div className="week" key={week}>
          {grid.slice(week * 7, week * 7 + 7).map((iso) => {
            const entry = days[iso];
            const state = stateOf(entry);
            const classes = [
              "day",
              monthOf(iso) === month ? "" : "out",
              state.hours > 0 ? "filled" : "",
              state.absent ? (state.taken ? "taken" : "off") : "",
              iso === today ? "today" : "",
              state.note ? "note" : "",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <button
                key={iso}
                type="button"
                className={classes}
                aria-label={dayLabel(iso, entry, lang, t, teacherName)}
                onClick={() => onOpenDay(iso)}
              >
                <span className="n">{Number(iso.slice(8, 10))}</span>
                {state.hours > 0 ? (
                  <span className="h">{formatHours(state.hours, LOCALES[lang])}</span>
                ) : state.taken ? (
                  <span className="h">
                    <SwapIcon size={12} strokeWidth={2.4} />
                  </span>
                ) : null}
                {state.hours > 0 || state.absent || state.note ? <span className="dot" aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      ))}
    </section>
  );
}

export function WeekView({
  range,
  days,
  lang,
  today,
  t,
  teacherName,
  onOpenDay,
}: CalendarProps & { range: Iso[] }) {
  return (
    <section>
      <ul className="week-list">
        {range.map((iso) => {
          const entry = days[iso];
          const state = stateOf(entry);
          const absence = entry?.absence;
          const classes = [
            "wk",
            state.hours > 0 ? "filled" : "",
            state.absent ? (state.taken ? "taken" : "off") : "",
            iso === today ? "today" : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <li key={iso}>
              <button
                type="button"
                className={classes}
                aria-label={dayLabel(iso, entry, lang, t, teacherName)}
                onClick={() => onOpenDay(iso)}
              >
                <span className="wk-day">
                  <b>
                    {dayShort(iso, lang)}
                    {iso === today ? <span className="wk-today">{t.todayTag}</span> : null}
                  </b>
                  {absence ? (
                    <small className={state.taken ? "wk-taken" : "wk-off"}>
                      {state.taken ? t.tagConfirmed(teacherName(absence.teacherId)) : t.tagPending(teacherName(absence.teacherId))}
                    </small>
                  ) : entry?.note ? (
                    <small>{entry.note}</small>
                  ) : null}
                </span>
                <span className={state.hours > 0 ? "wk-h" : "wk-h wk-none"}>
                  {state.hours > 0 ? `${formatHours(state.hours, LOCALES[lang])} h` : "—"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export const HOUR_OPTIONS = [1, 1.5, 2, 3];

interface DayViewProps extends CalendarProps {
  day: Iso;
  entry: DayEntry | undefined;
  owner: string;
  onHours: (iso: Iso, hours: number) => void;
}

export function DayView({ day, entry, owner, lang, today, t, teacherName, onHours }: DayViewProps) {
  const state = stateOf(entry);
  const absence = entry?.absence;
  const status = absence
    ? state.taken
      ? t.absDayCovered(teacherName(absence.teacherId), owner)
      : t.absDay(teacherName(absence.teacherId))
    : state.hours > 0
      ? `${formatHours(state.hours, LOCALES[lang])} h · ${formatEur(state.hours)}`
      : t.noHours;

  return (
    <section>
      <article className="day-card">
        <p className="day-kicker">{day === today ? t.todayTag : weekdayLong(day, lang)}</p>
        <p className="day-num">
          <b>{Number(day.slice(8, 10))}</b>
          <span>
            {monthLong(day, lang)} {day.slice(0, 4)}
          </span>
        </p>
        <p className="day-status">{status}</p>
        <div className="chips" role="group" aria-label={t.chipsLabel}>
          {HOUR_OPTIONS.map((value) => (
            <button
              key={value}
              type="button"
              className="chip"
              aria-pressed={state.hours === value}
              onClick={() => onHours(day, value)}
            >
              {formatHours(value, LOCALES[lang])} h
            </button>
          ))}
          {canClear(entry) ? (
            <button type="button" className="chip wide" onClick={() => onHours(day, 0)}>
              {t.clear}
            </button>
          ) : null}
        </div>
        {entry?.note ? <p className="day-note">{entry.note}</p> : null}
      </article>
    </section>
  );
}
