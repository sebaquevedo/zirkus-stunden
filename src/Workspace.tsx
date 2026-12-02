import { useEffect, useMemo, useRef, useState } from "react";
import type { Iso } from "./domain/date";
import { dayKey, monthGrid, rangeOf, shiftAnchor } from "./domain/date";
import {
  confirmCover,
  hoursOf,
  requestCover,
  totalsFor,
  withdrawCover,
  withHours,
} from "./domain/entries";
import { formatEur, formatHours } from "./domain/money";
import type { Lang, ViewKind } from "./domain/types";
import { LOCALES, messages } from "./i18n";
import {
  activeOrg,
  addOrg,
  orgDays,
  setActiveOrg,
  setDay,
  setLang,
  setTheme as setThemeData,
  setView as setViewData,
  teachersOf,
  updateOrg,
} from "./store/model";
import type { AppData } from "./store/model";
import { createLocalStore, writeLanguage } from "./store/storage";
import type { AuthUser } from "./auth/types";
import { CoversSheet } from "./features/CoversSheet";
import { DaySheet } from "./features/DaySheet";
import { DayView, MonthView, WeekView } from "./features/Calendar";
import { OrgBar } from "./features/OrgBar";
import { OrgPicker, LanguagePicker } from "./features/Pickers";
import { PeriodHead, Totals, ViewSwitch } from "./features/PeriodHeader";
import { Recent } from "./features/Recent";
import { SettingsSheet } from "./features/SettingsSheet";
import { periodSub, periodTitle, receiveMonth } from "./features/periodText";

type Overlay =
  | null
  | { kind: "day"; day: Iso }
  | { kind: "covers" }
  | { kind: "settings" }
  | { kind: "orgs" }
  | { kind: "lang" };

const prefersDark = (): boolean =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches === true;

interface WorkspaceProps {
  /** Sin cuenta (modo dispositivo) no hay usuario ni cierre de sesión que mostrar. */
  user?: AuthUser;
  onSignOut?: () => void;
}

export function Workspace({ user, onSignOut }: WorkspaceProps) {
  const store = useMemo(() => createLocalStore({ dark: prefersDark(), scope: user?.id }), [user?.id]);
  const [data, setData] = useState<AppData>(() => store.load());
  const [anchor, setAnchor] = useState<Iso>(() => dayKey());
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const openerRef = useRef<HTMLElement | null>(null);

  const t = messages(data.lang);
  const org = activeOrg(data);
  const days = orgDays(data);
  const teachers = teachersOf(data);
  const today = dayKey();

  useEffect(() => {
    store.save(data);
  }, [data, store]);

  useEffect(() => {
    document.documentElement.dataset.theme = data.theme;
    document.documentElement.lang = data.lang;
    writeLanguage(data.lang);
  }, [data.theme, data.lang]);

  const close = () => {
    setOverlay(null);
    const opener = openerRef.current;
    openerRef.current = null;
    if (opener?.focus) opener.focus();
  };

  const open = (next: Overlay) => {
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setOverlay(next);
  };

  const teacherName = (id: string) => teachers.find((teacher) => teacher.id === id)?.name ?? id;
  const totals = totalsFor(days, data.view, anchor);
  const rate = org.rate;
  const money = rate > 0 ? formatEur(totals.hours * rate) : "—";
  const rateText = rate > 0 ? `${formatEur(rate)} ${t.perHour}` : t.noRate;

  const setHours = (iso: Iso, hours: number) => {
    const entry = withHours(days[iso], hours);
    setData((current) => setDay(current, iso, entry));
    if (overlay?.kind === "day") close();
  };

  const request = (iso: Iso, teacherId: string) => {
    setData((current) => setDay(current, iso, requestCover(iso, current.days[current.activeOrgId]?.[iso], teacherId)));
    if (overlay?.kind === "day") close();
  };

  const confirm = (iso: Iso) => {
    setData((current) => setDay(current, iso, confirmCover(current.days[current.activeOrgId]?.[iso])));
  };

  const withdraw = (iso: Iso) => {
    setData((current) => setDay(current, iso, withdrawCover(current.days[current.activeOrgId]?.[iso])));
  };

  const cancel = (iso: Iso) => {
    setData((current) => setDay(current, iso, undefined));
  };

  const changeView = (view: ViewKind) => setData((current) => setViewData(current, view));
  const shift = (dir: number) => setAnchor((current) => shiftAnchor(data.view, current, dir));

  const logToday = () => {
    setAnchor(today);
    if (data.view === "day") {
      document.querySelector<HTMLElement>(".day-card .chip[aria-pressed='true']")?.focus();
      return;
    }
    open({ kind: "day", day: today });
  };

  const addOrgAndPick = (name: string, place: string) => {
    const base = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    let id = base || "org";
    let suffix = 2;
    while (data.orgs.some((item) => item.id === id)) id = `${base}-${suffix++}`;
    setData((current) =>
      setActiveOrg(addOrg(current, { id, name, place, contact: "", owner: "", phone: "", rate: 0, deadlineDay: 10 }), id),
    );
    close();
  };

  const monthHours = totalsFor(days, "month", anchor).hours;
  const weekRange = rangeOf("week", anchor);

  return (
    <div className="app">
      <OrgBar
        t={t}
        org={org}
        lang={data.lang}
        theme={data.theme}
        user={user}
        onSignOut={onSignOut}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((open) => !open)}
        orgsOpen={overlay?.kind === "orgs"}
        onOpenOrgs={() => open({ kind: "orgs" })}
        onOpenSettings={() => open({ kind: "settings" })}
        onOpenLang={() => open({ kind: "lang" })}
        onToggleTheme={() => setData((current) => setThemeData(current, current.theme === "dark" ? "light" : "dark"))}
      />

      <header className="period">
        <PeriodHead
          t={t}
          title={periodTitle(data.view, anchor, data.lang)}
          sub={periodSub(data.view, anchor, totals, org, data.lang)}
          onPrev={() => shift(-1)}
          onNext={() => shift(1)}
        />
        <div className="period-side">
          <Totals
            t={t}
            hoursText={`${formatHours(totals.hours, LOCALES[data.lang])} h`}
            moneyText={money}
            monthText={receiveMonth(data.view, anchor, data.lang)}
            rateText={rateText}
            onOpenSettings={() => open({ kind: "settings" })}
          />
        </div>
        <div className="period-action">
          <button className="primary" type="button" aria-haspopup="dialog" onClick={logToday}>
            {t.logToday}
          </button>
        </div>
        <div className="period-views">
          <ViewSwitch t={t} view={data.view} onView={changeView} />
        </div>
      </header>

      <main className="scroll">
        {data.view === "month" ? (
          <MonthView
            grid={monthGrid(anchor)}
            anchor={anchor}
            days={days}
            lang={data.lang}
            today={today}
            t={t}
            teacherName={teacherName}
            onOpenDay={(day) => open({ kind: "day", day })}
          />
        ) : data.view === "week" ? (
          <WeekView
            range={Array.from({ length: 7 }, (_, index) => shiftAnchor("day", weekRange.start, index))}
            days={days}
            lang={data.lang}
            today={today}
            t={t}
            teacherName={teacherName}
            onOpenDay={(day) => open({ kind: "day", day })}
          />
        ) : (
          <DayView
            day={anchor}
            entry={days[anchor]}
            owner={org.owner}
            days={days}
            lang={data.lang}
            today={today}
            t={t}
            teacherName={teacherName}
            onOpenDay={(day) => open({ kind: "day", day })}
            onHours={setHours}
          />
        )}

        <section className="recent-block">
          <Recent days={days} anchor={anchor} lang={data.lang} t={t} teacherName={teacherName} />
        </section>

        <p className="credit">
          {t.credit}{" "}
          <a href="https://devconcept.cl" target="_blank" rel="noreferrer noopener">
            DevConcept.cl
          </a>
        </p>
      </main>

      <div className="dock">
        <button className="primary" type="button" aria-haspopup="dialog" onClick={logToday}>
          {t.logToday}
        </button>
      </div>

      {overlay?.kind === "day" ? (
        <DaySheet
          key={overlay.day}
          day={overlay.day}
          entry={days[overlay.day]}
          teachers={teachers}
          org={org}
          lang={data.lang}
          t={t}
          onHours={setHours}
          onRequest={request}
          onRemove={() => {
            cancel(overlay.day);
            close();
          }}
          onClose={close}
        />
      ) : null}

      {/* La hoja de reemplazos queda sin entrada en la barra hasta que se pueda
          confirmar por WhatsApp: el flujo sigue acá y se reactiva con un botón en OrgBar. */}
      {overlay?.kind === "covers" ? (
        <CoversSheet
          days={days}
          teachers={teachers}
          owner={org.owner}
          place={org.place}
          lang={data.lang}
          t={t}
          onConfirm={confirm}
          onWithdraw={withdraw}
          onCancel={cancel}
          onClose={close}
        />
      ) : null}

      {overlay?.kind === "settings" ? (
        <SettingsSheet
          org={org}
          anchor={anchor}
          days={days}
          year={Number(anchor.slice(0, 4))}
          monthHours={monthHours}
          yearHours={hoursOf(days)}
          lang={data.lang}
          t={t}
          onSave={(patch) => {
            setData((current) => updateOrg(current, current.activeOrgId, patch));
            close();
          }}
          user={user}
          onSignOut={onSignOut}
          onClose={close}
        />
      ) : null}

      {overlay?.kind === "orgs" ? (
        <OrgPicker
          orgs={data.orgs}
          activeId={data.activeOrgId}
          t={t}
          onPick={(id) => {
            setData((current) => setActiveOrg(current, id));
            close();
          }}
          onAdd={addOrgAndPick}
          onClose={close}
        />
      ) : null}

      {overlay?.kind === "lang" ? (
        <LanguagePicker
          lang={data.lang}
          t={t}
          onPick={(lang: Lang) => {
            setData((current) => setLang(current, lang));
            close();
          }}
          onClose={close}
        />
      ) : null}
    </div>
  );
}
