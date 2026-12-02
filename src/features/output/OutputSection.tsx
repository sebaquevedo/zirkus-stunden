import { useState } from "react";
import { dayKey } from "../../domain/date";
import type { DayMap } from "../../domain/entries";
import type { Messages } from "../../i18n/types";
import { deliverAbrechnung } from "../abrechnung/deliver";
import { downloadAbrechnung } from "../abrechnung/workbook";

interface OutputSectionProps {
  days: DayMap;
  year: number;
  signature: string;
  t: Messages;
}

/**
 * Salida del Verein: descarga el `.xlsx` del año y lo manda a la Geschäftsstelle.
 * Lo que viaja es el archivo con las horas cargadas, nunca la plantilla vacía.
 */
export function OutputSection({ days, year, signature, t }: OutputSectionProps) {
  const [status, setStatus] = useState("");

  const send = async () => {
    const how = await deliverAbrechnung({ days, year, today: dayKey(), signature });
    setStatus(how === "shared" ? t.outputShared : how === "mailed" ? t.outputMailed : t.outputCancelled);
  };

  return (
    <div className="cfg-output">
      <span className="cfg-output-label">{t.outputTitle}</span>
      <p className="cfg-output-hint">{t.outputHint}</p>
      <div className="cfg-output-actions">
        <button type="button" onClick={() => setStatus(t.outputReady(downloadAbrechnung({ days, year })))}>
          {t.outputDownload}
        </button>
        <button type="button" className="cfg-output-send" onClick={send}>
          {t.outputSend}
        </button>
      </div>
      <p className="cfg-output-ready" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
