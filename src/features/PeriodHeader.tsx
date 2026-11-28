import type { KeyboardEvent } from "react";
import type { ViewKind } from "../domain/types";
import type { Messages } from "../i18n/types";
import { ChevronIcon } from "../ui/icons";

interface PeriodHeadProps {
  t: Messages;
  title: string;
  sub: string;
  onPrev: () => void;
  onNext: () => void;
}

export function PeriodHead({ t, title, sub, onPrev, onNext }: PeriodHeadProps) {
  return (
    <div className="period-head">
      <button className="nav" type="button" aria-label={t.prevPeriod} onClick={onPrev}>
        <ChevronIcon direction="left" />
      </button>
      <div className="period-title">
        <h1>{title}</h1>
        <span className="sub">{sub}</span>
      </div>
      <button className="nav" type="button" aria-label={t.nextPeriod} onClick={onNext}>
        <ChevronIcon direction="right" />
      </button>
    </div>
  );
}

interface TotalsProps {
  t: Messages;
  hoursText: string;
  moneyText: string;
  monthText: string;
  rateText: string;
  onOpenSettings: () => void;
}

export function Totals({ t, hoursText, moneyText, monthText, rateText, onOpenSettings }: TotalsProps) {
  return (
    <div className="stats">
      <div className="stat hours">
        <span className="label">{t.hours}</span>
        <b>{hoursText}</b>
      </div>
      <div className="stat receive">
        <span className="label">
          {t.toReceive} <i>{monthText}</i>
        </span>
        <b>{moneyText}</b>
      </div>
      <button className="rate" type="button" onClick={onOpenSettings}>
        {rateText}
      </button>
    </div>
  );
}

const VIEWS: ViewKind[] = ["day", "week", "month"];

interface ViewSwitchProps {
  t: Messages;
  view: ViewKind;
  onView: (view: ViewKind) => void;
}

export function ViewSwitch({ t, view, onView }: ViewSwitchProps) {
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const index = VIEWS.indexOf(view);
    const next = VIEWS[(index + (event.key === "ArrowRight" ? 1 : VIEWS.length - 1)) % VIEWS.length]!;
    onView(next);
  };

  return (
    <div className="views" role="radiogroup" aria-label={t.viewLabel} onKeyDown={onKeyDown}>
      {VIEWS.map((item) => (
        <button
          key={item}
          className="view"
          type="button"
          role="radio"
          aria-checked={view === item}
          tabIndex={view === item ? 0 : -1}
          onClick={() => onView(item)}
        >
          {t.views[item]}
        </button>
      ))}
    </div>
  );
}
