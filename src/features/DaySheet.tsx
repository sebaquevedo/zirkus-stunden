import { useState } from "react";
import type { Iso } from "../domain/date";
import { canClear, type DayEntry } from "../domain/entries";
import { formatHours } from "../domain/money";
import type { Lang, Org, Teacher } from "../domain/types";
import type { Messages } from "../i18n/types";
import { LOCALES, dayLong, dayLongRaw } from "../i18n";
import { CalendarXIcon, WhatsAppIcon } from "../ui/icons";
import { Sheet } from "../ui/Sheet";
import { HOUR_OPTIONS } from "./Calendar";

interface DaySheetProps {
  day: Iso;
  entry: DayEntry | undefined;
  teachers: Teacher[];
  org: Org;
  lang: Lang;
  t: Messages;
  onHours: (iso: Iso, hours: number) => void;
  onRequest: (iso: Iso, teacherId: string) => void;
  onRemove: () => void;
  onClose: () => void;
}

export function DaySheet({ day, entry, teachers, org, lang, t, onHours, onRequest, onRemove, onClose }: DaySheetProps) {
  const [absentOpen, setAbsentOpen] = useState(Boolean(entry?.absence));
  const [pickedId, setPickedId] = useState<string | null>(entry?.absence?.teacherId ?? null);

  const picked = teachers.find((teacher) => teacher.id === pickedId) ?? null;
  const current = entry?.absence ? teachers.find((teacher) => teacher.id === entry.absence!.teacherId) : undefined;
  const teacherName = current?.name ?? entry?.absence?.teacherId ?? "";
  const firstName = current?.first ?? teacherName;
  const meta = [org.name, org.place, org.contact].filter(Boolean).join(" · ");

  return (
    <Sheet title={dayLong(day, lang)} meta={meta} closeLabel={t.close} onClose={onClose}>
      <div className="chips" role="group" aria-label={t.chipsLabel}>
        {HOUR_OPTIONS.map((value) => (
          <button
            key={value}
            type="button"
            className="chip"
            aria-pressed={entry?.hours === value}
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

      <div className="divider" aria-hidden="true" />

      <button
        className="absent-toggle"
        type="button"
        aria-expanded={absentOpen}
        aria-controls="absent-panel"
        onClick={() => setAbsentOpen((open) => !open)}
      >
        <span className="absent-ico" aria-hidden="true">
          <CalendarXIcon />
        </span>
        <span className="absent-text">
          <b>{t.absentTitle}</b>
          <small>{t.absentHint}</small>
        </span>
        <span className="absent-chev" aria-hidden="true">
          ▾
        </span>
      </button>

      {absentOpen ? (
        <div className="absent-panel" id="absent-panel">
          {entry?.absence ? (
            <p className="absent-status">
              <span className={entry.absence.status === "taken" ? "st st-taken" : "st st-req"}>
                {entry.absence.status === "taken" ? t.confirmed : t.pending}
              </span>
              <span>
                {entry.absence.status === "taken"
                  ? `${t.confirmedBy} ${teacherName}`
                  : t.waiting(firstName)}
              </span>
            </p>
          ) : null}

          <p className="panel-label">{t.teachers}</p>
          <ul className="teachers" role="radiogroup" aria-label={t.teachers}>
            {teachers.length === 0 ? (
              <li className="teachers-empty">{t.noTeachers}</li>
            ) : (
              teachers.map((teacher) => (
                <li key={teacher.id} role="presentation">
                  <button
                    type="button"
                    className="teacher"
                    role="radio"
                    aria-checked={pickedId === teacher.id}
                    onClick={() => setPickedId(teacher.id)}
                  >
                    <span>
                      <span className="t-name">{teacher.name}</span>
                      <span className="t-meta">{teacher.when}</span>
                      <span className="t-phone">{teacher.phone}</span>
                    </span>
                    <span className="t-radio" aria-hidden="true" />
                  </button>
                </li>
              ))
            )}
          </ul>

          <p className="panel-label">{t.waSendLabel}</p>
          <div className="wa-preview">
            <p className="wa-head">
              <WhatsAppIcon size={13} />
              WhatsApp
            </p>
            <p className="wa-bubble">{picked ? t.msg(picked.first, dayLongRaw(day, lang)) : t.msgNone}</p>
            {picked ? (
              <p className="wa-to">
                {t.waTo} {picked.phone}
              </p>
            ) : null}
          </div>

          <div className="absent-actions">
            <button type="button" onClick={onClose}>
              {t.cancel}
            </button>
            <button
              type="button"
              className="send"
              disabled={!picked}
              onClick={() => {
                if (picked) onRequest(day, picked.id);
              }}
            >
              {t.send}
            </button>
          </div>

          {entry?.absence ? (
            <button type="button" className="absent-remove" onClick={onRemove}>
              {t.remove}
            </button>
          ) : null}
        </div>
      ) : null}
    </Sheet>
  );
}
