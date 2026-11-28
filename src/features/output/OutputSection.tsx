import { useState } from "react";
import type { DayMap } from "../../domain/entries";
import type { Messages } from "../../i18n/types";
import { downloadAbrechnung } from "../abrechnung/workbook";

interface OutputSectionProps {
  days: DayMap;
  year: number;
  t: Messages;
}

/** Salida del Verein: el botón entrega el `.xlsx` del año y deja a la vista el nombre del archivo. */
export function OutputSection({ days, year, t }: OutputSectionProps) {
  const [ready, setReady] = useState("");

  return (
    <div className="cfg-output">
      <span className="cfg-output-label">{t.outputTitle}</span>
      <p className="cfg-output-hint">{t.outputHint}</p>
      <button type="button" onClick={() => setReady(downloadAbrechnung({ days, year }))}>
        {t.outputDownload}
      </button>
      <p className="cfg-output-ready" aria-live="polite">
        {ready ? t.outputReady(ready) : ""}
      </p>
    </div>
  );
}
