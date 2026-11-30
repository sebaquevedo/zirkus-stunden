import type { Iso } from "../../domain/date";
import type { DayMap } from "../../domain/entries";
import { abrechnungFileName, buildAbrechnungWorkbook, saveFile } from "./workbook";

/** Empfänger der Abrechnung: die Geschäftsstelle des Vereins. */
export const SETTLEMENT_EMAIL = "geschaeftsstelle@sport-jugend-dresden.de";

/** Anrede in der Mail: wer in der Geschäftsstelle die Abrechnung bekommt. */
export const SETTLEMENT_CONTACT = "Ray";

export const SHEET_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export interface SettlementMail {
  to: string;
  subject: string;
  body: string;
}

export interface SettlementMailInput {
  year: number;
  /** Monat 1–12, der als Stand der Abrechnung genannt wird. */
  month: number;
  /** Name unter dem Gruß; leer lässt den Gruß allein stehen. */
  signature?: string;
}

function germanMonth(month: number): string {
  return new Intl.DateTimeFormat("de-DE", { month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(2026, month - 1, 1)),
  );
}

/**
 * Betreff und Text der Mail an die Geschäftsstelle. Die Stunden selbst stehen nicht
 * im Text: sie reisen als Abrechnung im Anhang mit, damit es keine zweite Wahrheit gibt.
 */
export function settlementMail({ year, month, signature = "" }: SettlementMailInput): SettlementMail {
  const name = germanMonth(month);
  const lines = [
    `Hallo ${SETTLEMENT_CONTACT},`,
    "",
    `anbei findest du die vollständige Übersicht meiner Unterrichtsstunden für den Monat ${name}.`,
    "",
    "Für Fragen oder Rückmeldungen stehe ich gerne zur Verfügung.",
    "",
    "Mit freundlichen Grüßen",
  ];
  if (signature.trim()) lines.push(signature.trim());

  return {
    to: SETTLEMENT_EMAIL,
    subject: `Unterrichtsstunden ${name} ${year}`,
    body: lines.join("\n"),
  };
}

/**
 * El último mes del año con horas cargadas que ya cerró: un día cargado por adelantado no
 * puede nombrar una liquidación que todavía no existe. Si el año está vacío, el mes de `today`.
 */
export function latestMonth(days: DayMap, year: number, today: Iso): number {
  const prefix = `${year}-`;
  const current = Number(today.slice(0, 4)) === year ? Number(today.slice(5, 7)) : 12;
  let latest = 0;

  for (const [iso, entry] of Object.entries(days)) {
    if (!iso.startsWith(prefix) || !entry?.hours || entry.hours <= 0) continue;
    const month = Number(iso.slice(5, 7));
    if (month > latest && month <= current) latest = month;
  }

  return latest || current;
}

/** `mailto:` con el destinatario, el asunto y el cuerpo ya redactados. */
export function mailtoUrl(mail: SettlementMail): string {
  const query = `subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.body)}`;
  return `mailto:${encodeURIComponent(mail.to)}?${query}`;
}

/** `false` = el dispositivo no puede compartir archivos; `"cancelled"` = la persona cerró la hoja. */
export type ShareOutcome = boolean | "cancelled";

export interface SharePayload {
  name: string;
  bytes: Uint8Array;
  mail: SettlementMail;
  mime: string;
}

export interface DeliverInput {
  days: DayMap;
  year: number;
  today: Iso;
  /** Name unter dem Gruß der Mail. */
  signature?: string;
  share?: (payload: SharePayload) => Promise<ShareOutcome>;
  save?: (file: { name: string; bytes: Uint8Array }) => void;
  open?: (url: string) => void;
}

/** Hoja de compartir del sistema: en el teléfono el archivo llega adjunto a la app de correo. */
async function shareFile({ name, bytes, mail, mime }: SharePayload): Promise<ShareOutcome> {
  const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
  if (typeof nav.share !== "function") return false;

  const file = new File([bytes as BlobPart], name, { type: mime });
  if (nav.canShare && !nav.canShare({ files: [file] })) return false;

  try {
    await nav.share({ title: mail.subject, text: mail.body, files: [file] });
    return true;
  } catch (error) {
    return (error as Error)?.name === "AbortError" ? "cancelled" : false;
  }
}

function openUrl(url: string): void {
  window.location.assign(url);
}

/**
 * Entrega la Abrechnung **con las horas cargadas**: comparte el `.xlsx` cuando el
 * dispositivo puede hacerlo y, si no, lo descarga y abre la mail ya redactada.
 */
export async function deliverAbrechnung({
  days,
  year,
  today,
  signature,
  share = shareFile,
  save = saveFile,
  open = openUrl,
}: DeliverInput): Promise<"shared" | "mailed" | "cancelled"> {
  const name = abrechnungFileName(year);
  const bytes = buildAbrechnungWorkbook({ days, year });
  const mail = settlementMail({ year, month: latestMonth(days, year, today), signature });

  const outcome = await share({ name, bytes, mail, mime: SHEET_MIME });
  if (outcome === "cancelled") return "cancelled";
  if (outcome) return "shared";

  save({ name, bytes });
  open(mailtoUrl(mail));
  return "mailed";
}
