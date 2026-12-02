import type { Iso } from "../domain/date";
import { monthOf, parseIso } from "../domain/date";
import type { DayMap } from "../domain/entries";
import { formatHours } from "../domain/money";
import type { Lang } from "../domain/types";
import type { Messages } from "../i18n/types";
import { LOCALES, monthLong, weekdayShort } from "../i18n";

interface RecentProps {
  days: DayMap;
  anchor: Iso;
  lang: Lang;
  t: Messages;
  teacherName: (id: string) => string;
}

export function Recent({ days, anchor, lang, t, teacherName }: RecentProps) {
  const month = monthOf(anchor);
  const rows = Object.entries(days)
    .filter(([iso, entry]) => monthOf(iso) === month && ((entry.hours ?? 0) > 0 || Boolean(entry.absence)))
    .sort(([a], [b]) => (a < b ? 1 : a > b ? -1 : 0))
    .slice(0, 6);

  return (
    <>
      <h2 className="recent-title">{t.recent}</h2>
      {rows.length === 0 ? (
        <ul className="recent">
          <li className="empty">{t.emptyRecent(monthLong(anchor, lang))}</li>
        </ul>
      ) : (
        <ul className="recent">
          {rows.map(([iso, entry]) => {
            const absence = entry.absence;
            const tag = absence
              ? {
                  text:
                    absence.status === "taken"
                      ? t.tagConfirmed(teacherName(absence.teacherId))
                      : t.tagPending(teacherName(absence.teacherId)),
                  className: absence.status === "taken" ? "tag st-taken" : "tag st-req",
                }
              : entry.note
                ? { text: entry.note, className: "tag" }
                : null;
            return (
              <li key={iso}>
                <span className="d">
                  <b>
                    {parseIso(iso).getUTCDate()}. {weekdayShort(iso, lang)}
                  </b>
                  {tag ? <span className={tag.className}>{tag.text}</span> : null}
                </span>
                <span className={entry.hours ? "h" : "h h-none"}>
                  {entry.hours ? `${formatHours(entry.hours, LOCALES[lang])} h` : "—"}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
