import { useState } from "react";
import type { DayMap } from "../domain/entries";
import { coversOf } from "../domain/entries";
import type { Iso } from "../domain/date";
import type { Lang, Teacher } from "../domain/types";
import type { Messages } from "../i18n/types";
import { dayShort, mdShort } from "../i18n";
import { WhatsAppIcon } from "../ui/icons";
import { Picker } from "../ui/Sheet";

interface CoversSheetProps {
  days: DayMap;
  teachers: Teacher[];
  owner: string;
  place: string;
  lang: Lang;
  t: Messages;
  onConfirm: (iso: Iso) => void;
  onWithdraw: (iso: Iso) => void;
  onCancel: (iso: Iso) => void;
  onClose: () => void;
}

export function CoversSheet({
  days,
  teachers,
  owner,
  place,
  lang,
  t,
  onConfirm,
  onWithdraw,
  onCancel,
  onClose,
}: CoversSheetProps) {
  const [viewAs, setViewAs] = useState<Iso | null>(null);
  const [hint, setHint] = useState<{ day: Iso; text: string } | null>(null);
  const rows = coversOf(days);

  const teacherOf = (id: string) => teachers.find((teacher) => teacher.id === id) ?? null;
  const nameOf = (id: string) => teacherOf(id)?.name ?? id;

  return (
    <Picker id="covers" title={t.replTitle} closeLabel={t.close} onClose={onClose}>
      <p className="lead">
        <b>{t.replCount(rows.length)}</b>
        {t.replHint}
      </p>
      <ul className="repl-list">
        {rows.length === 0 ? (
          <li className="repl-empty">
            <b>{t.replNone}</b>
            {t.replNoneHint}
          </li>
        ) : (
          rows.map(({ day, entry }) => {
            const absence = entry.absence!;
            const teacher = teacherOf(absence.teacherId);
            const taken = absence.status === "taken";
            const asTeacher = viewAs === day;
            const stateClass = taken ? "st st-taken" : "st st-req";
            return (
              <li key={day} className={["repl", taken ? "taken" : "", asTeacher ? "ast" : ""].filter(Boolean).join(" ")}>
                <div className="repl-head">
                  <span className="repl-date">{mdShort(day, lang)}</span>
                  <span className={stateClass}>{taken ? t.confirmed : t.pending}</span>
                </div>

                {asTeacher ? (
                  <p className="repl-line">
                    <b>{taken ? t.youCover : t.asksCover(owner)}</b>
                    <span>{[dayShort(day, lang), place].filter(Boolean).join(" · ")}</span>
                  </p>
                ) : (
                  <>
                    <p className="repl-line">
                      <b>
                        {t.original}: {owner}
                      </b>
                      <span>
                        {t.replacer}: {nameOf(absence.teacherId)}
                      </span>
                    </p>
                    <p className="repl-meta">
                      <span>{teacher?.phone ?? ""}</span>
                      <button
                        type="button"
                        className="wa-mini"
                        aria-label={`${taken ? t.waChat(nameOf(absence.teacherId)) : t.waChat(nameOf(absence.teacherId))}`}
                        onClick={() =>
                          setHint({
                            day,
                            text: taken
                              ? t.chatHint(nameOf(absence.teacherId))
                              : t.preparedHint(
                                  t.msg(teacher?.first ?? nameOf(absence.teacherId), dayShort(day, lang)),
                                ),
                          })
                        }
                      >
                        <WhatsAppIcon size={15} />
                      </button>
                    </p>
                    {hint?.day === day ? (
                      <p className="wa-hint" aria-live="polite">
                        {hint.text}
                      </p>
                    ) : null}
                    <p className="repl-wait">
                      {taken
                        ? `${t.confirmedBy} ${nameOf(absence.teacherId)}`
                        : t.waiting(teacher?.first ?? nameOf(absence.teacherId))}
                    </p>
                  </>
                )}

                <div className="repl-actions">
                  {asTeacher ? (
                    <>
                      <button
                        type="button"
                        className={taken ? "drop" : "take"}
                        onClick={() => {
                          if (taken) onWithdraw(day);
                          else onConfirm(day);
                          setViewAs(null);
                        }}
                      >
                        {taken ? t.withdrawCover : t.acceptCover}
                      </button>
                      <button type="button" onClick={() => setViewAs(null)}>
                        {t.backOwner}
                      </button>
                    </>
                  ) : (
                    <>
                      <button type="button" onClick={() => setViewAs(day)}>
                        {t.viewAs(teacher?.first ?? nameOf(absence.teacherId))}
                      </button>
                      {taken ? null : (
                        <button type="button" className="drop" onClick={() => onCancel(day)}>
                          {t.cancel}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </li>
            );
          })
        )}
      </ul>
    </Picker>
  );
}
