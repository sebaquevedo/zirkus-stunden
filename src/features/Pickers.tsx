import { useState } from "react";
import type { Lang, Org } from "../domain/types";
import { LANG_NAMES } from "../i18n";
import type { Messages } from "../i18n/types";
import { FlagIcon, TickIcon } from "../ui/icons";
import { Picker } from "../ui/Sheet";

interface OrgPickerProps {
  orgs: Org[];
  activeId: string;
  t: Messages;
  onPick: (id: string) => void;
  onAdd: (name: string, place: string) => void;
  onClose: () => void;
}

export function OrgPicker({ orgs, activeId, t, onPick, onAdd, onClose }: OrgPickerProps) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [place, setPlace] = useState("");

  const submit = () => {
    if (!name.trim()) return;
    onAdd(name.trim(), place.trim());
  };

  return (
    <Picker id="orgs" title={t.orgTitle} closeLabel={t.close} onClose={onClose}>
      <ul role="listbox" aria-label={t.orgTitle}>
        {orgs.map((org) => {
          const selected = org.id === activeId;
          return (
            <li key={org.id} role="presentation">
              <button
                type="button"
                className="pick"
                role="option"
                aria-selected={selected}
                onClick={() => onPick(org.id)}
              >
                <span className="pick-left">
                  <span className="pick-name">{org.name}</span>
                </span>
                <span className="pick-right">
                  {selected ? (
                    <span style={{ color: "var(--accent)" }}>
                      <TickIcon />
                    </span>
                  ) : null}
                  <small>{[org.place, org.contact].filter(Boolean).join(" · ") || t.noSchool}</small>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {adding ? (
        <div className="picker-form" role="group" aria-label={t.addOrg}>
          <label className="visually-hidden" htmlFor="new-org">
            {t.orgName}
          </label>
          <input
            id="new-org"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={t.orgName}
            autoComplete="off"
            maxLength={40}
          />
          <div className="row">
            <label className="visually-hidden" htmlFor="new-place">
              {t.orgPlace}
            </label>
            <input
              id="new-place"
              value={place}
              onChange={(event) => setPlace(event.target.value)}
              placeholder={t.orgPlace}
              autoComplete="off"
              maxLength={40}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  submit();
                }
              }}
            />
            <button type="button" onClick={submit}>
              {t.create}
            </button>
          </div>
        </div>
      ) : (
        <button className="picker-add" type="button" onClick={() => setAdding(true)}>
          {t.addOrg}
        </button>
      )}
    </Picker>
  );
}

interface LanguagePickerProps {
  lang: Lang;
  t: Messages;
  onPick: (lang: Lang) => void;
  onClose: () => void;
}

export function LanguagePicker({ lang, t, onPick, onClose }: LanguagePickerProps) {
  return (
    <Picker id="lang" title={t.language} closeLabel={t.close} onClose={onClose}>
      <ul role="listbox" aria-label={t.language}>
        {(Object.keys(LANG_NAMES) as Lang[]).map((code) => (
          <li key={code} role="presentation">
            <button
              type="button"
              className="pick"
              role="option"
              aria-selected={code === lang}
              onClick={() => onPick(code)}
            >
              <span className="pick-left">
                <FlagIcon lang={code} />
                <span className="pick-name">{LANG_NAMES[code]}</span>
              </span>
              <span className="pick-right">{code === lang ? <TickIcon /> : null}</span>
            </button>
          </li>
        ))}
      </ul>
    </Picker>
  );
}
