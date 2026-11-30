import { useState } from "react";
import type { Iso } from "../domain/date";
import type { DayMap } from "../domain/entries";
import { formatEur, formatHours } from "../domain/money";
import type { Org } from "../domain/types";
import type { Messages } from "../i18n/types";
import { LOCALES, monthLong } from "../i18n";
import { WhatsAppIcon } from "../ui/icons";
import { Picker } from "../ui/Sheet";
import { OutputSection } from "./output/OutputSection";

interface SettingsSheetProps {
  org: Org;
  /** Sin cuenta (modo dispositivo) el bloque de cuenta no se muestra. */
  user?: { email: string; name?: string };
  onSignOut?: () => void;
  anchor: Iso;
  /** Días cargados: son los que viajan al archivo de salida. */
  days: DayMap;
  /** Año que se exporta a Excel. */
  year: number;
  monthHours: number;
  yearHours: number;
  lang: "es" | "de" | "en";
  t: Messages;
  onSave: (patch: Pick<Org, "place" | "contact" | "phone" | "rate" | "deadlineDay">) => void;
  onClose: () => void;
}

const parseRate = (value: string): number => {
  const parsed = Number.parseFloat(value.replace(",", ".").replace(/[^\d.]/g, ""));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};

export function SettingsSheet({
  org,
  user,
  onSignOut,
  anchor,
  days,
  year,
  monthHours,
  yearHours,
  lang,
  t,
  onSave,
  onClose,
}: SettingsSheetProps) {
  const [place, setPlace] = useState(org.place);
  const [contact, setContact] = useState(org.contact);
  const [phone, setPhone] = useState(org.phone);
  const [rate, setRate] = useState(org.rate ? String(org.rate) : "");
  const [deadline, setDeadline] = useState(String(org.deadlineDay));
  const [waNote, setWaNote] = useState("");

  const rateValue = parseRate(rate);
  const summary =
    rateValue > 0
      ? `${monthLong(anchor, lang)} · ${formatHours(monthHours, LOCALES[lang])} h × ${formatEur(rateValue)} = ${formatEur(
          monthHours * rateValue,
        )}\n${t.year} ${formatHours(yearHours, LOCALES[lang])} h = ${formatEur(yearHours * rateValue)}`
      : t.noRateHint;

  return (
    <Picker id="settings" title={t.cfgTitle} closeLabel={t.close} onClose={onClose}>
      <p className="cfg-org">
        <b>{org.name}</b>
        {[org.place, org.contact].filter(Boolean).join(" · ") || t.noSchool}
      </p>

      <div className="cfg-field">
        <label htmlFor="cfg-place">{t.place}</label>
        <input id="cfg-place" value={place} onChange={(event) => setPlace(event.target.value)} autoComplete="off" />
      </div>

      <div className="cfg-field">
        <label htmlFor="cfg-contact">{t.person}</label>
        <input id="cfg-contact" value={contact} onChange={(event) => setContact(event.target.value)} autoComplete="off" />
      </div>

      <div className="cfg-field">
        <label htmlFor="cfg-phone">{t.phone}</label>
        <div className="cfg-phone">
          <input id="cfg-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="off" />
          <button
            className="wa"
            type="button"
            aria-label={t.wa}
            title={t.wa}
            onClick={() => setWaNote(t.chatHint(contact || "—"))}
          >
            <WhatsAppIcon size={22} />
          </button>
        </div>
      </div>
      <p className="wa-note" aria-live="polite">
        {waNote}
      </p>

      <div className="cfg-field">
        <label htmlFor="cfg-rate">{t.rate}</label>
        <div className="cfg-money">
          <input id="cfg-rate" inputMode="decimal" value={rate} onChange={(event) => setRate(event.target.value)} />
          <span aria-hidden="true">€</span>
        </div>
      </div>

      <div className="cfg-field">
        <label htmlFor="cfg-deadline">{t.deadlineLabel}</label>
        <input
          id="cfg-deadline"
          type="number"
          min={1}
          max={28}
          value={deadline}
          onChange={(event) => setDeadline(event.target.value)}
        />
        <p className="cfg-hint">{t.deadlineHint}</p>
      </div>

      <p className="cfg-sum">{summary}</p>

      <div className="cfg-actions">
        <button type="button" onClick={onClose}>
          {t.cancel}
        </button>
        <button
          type="button"
          className="cfg-save"
          onClick={() =>
            onSave({
              place: place.trim(),
              contact: contact.trim(),
              phone: phone.trim(),
              rate: rateValue,
              deadlineDay: Math.min(28, Math.max(1, Number.parseInt(deadline, 10) || 10)),
            })
          }
        >
          {t.save}
        </button>
      </div>

      <OutputSection days={days} year={year} signature={org.owner} t={t} />

      {user ? (
        <div className="cfg-account">
          <span className="cfg-account-label">{t.settingsAccount}</span>
          <b>{user.name ?? user.email}</b>
          <small>{user.email}</small>
          {onSignOut ? (
            <button type="button" className="cfg-signout" onClick={onSignOut}>
              {t.auth.signOut}
            </button>
          ) : null}
        </div>
      ) : null}
    </Picker>
  );
}
