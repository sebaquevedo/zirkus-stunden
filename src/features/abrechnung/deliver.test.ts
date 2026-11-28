import { describe, expect, it, vi } from "vitest";
import type { DayMap } from "../../domain/entries";
import { abrechnungFileName, buildAbrechnungWorkbook } from "./workbook";
import {
  deliverAbrechnung,
  latestMonth,
  settlementMail,
  type ShareOutcome,
  type SharePayload,
} from "./deliver";

describe("settlementMail", () => {
  it("schreibt Betreff und Text auf Deutsch, mit deutschem Komma und Euro", () => {
    const mail = settlementMail({ year: 2026, month: 10, hours: 142.5, rate: 12 });

    expect(mail.to).toBe("geschaeftsstelle@sport-jugend-dresden.de");
    expect(mail.subject).toBe("Abrechnung ÜL-Geld 2026 (Stand: Oktober)");
    expect(mail.body).toContain("142,5 Stunden");
    // `Intl` schreibt ein geschütztes Leerzeichen vor das Euro-Zeichen.
    expect(mail.body.replace(/\u00A0/g, " ")).toContain("1.710,00 €");
  });

  it("nennt keine Summe, wenn kein Stundensatz hinterlegt ist", () => {
    const mail = settlementMail({ year: 2026, month: 3, hours: 10, rate: 0 });

    expect(mail.body).toContain("10 Stunden");
    expect(mail.body).not.toContain("€");
  });
});

describe("latestMonth", () => {
  it("nimmt den letzten Monat mit Stunden als Stand der Abrechnung", () => {
    const days: DayMap = { "2026-02-03": { hours: 2 }, "2026-05-04": { hours: 1 } };

    expect(latestMonth(days, 2026, "2026-11-28")).toBe(5);
  });

  it("fällt auf den laufenden Monat zurück, wenn das Jahr noch keine Stunden hat", () => {
    expect(latestMonth({}, 2026, "2026-11-28")).toBe(11);
  });

  it("ignoriert Monate, die noch nicht abgeschlossen sind", () => {
    const days: DayMap = { "2026-10-05": { hours: 2 }, "2026-12-01": { hours: 3 } };

    expect(latestMonth(days, 2026, "2026-11-28")).toBe(10);
  });

  it("ignoriert Stunden aus einem anderen Jahr", () => {
    const days: DayMap = { "2025-12-30": { hours: 4 }, "2026-01-02": { hours: 3 } };

    expect(latestMonth(days, 2026, "2026-11-28")).toBe(1);
  });
});

describe("deliverAbrechnung", () => {
  const days: DayMap = { "2026-10-01": { hours: 2 }, "2026-10-02": { hours: 1.5 } };

  it("teilt das gefüllte Excel über die Systemfreigabe und lädt nichts herunter", async () => {
    const share = vi.fn(async (_payload: SharePayload): Promise<ShareOutcome> => true);
    const save = vi.fn((_file: { name: string; bytes: Uint8Array }) => undefined);
    const open = vi.fn((_url: string) => undefined);

    const how = await deliverAbrechnung({ days, year: 2026, rate: 12, today: "2026-10-31", share, save, open });

    expect(how).toBe("shared");
    expect(save).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();

    const payload = share.mock.calls[0]![0];
    expect(payload.name).toBe(abrechnungFileName(2026));
    expect(payload.mail.subject).toBe("Abrechnung ÜL-Geld 2026 (Stand: Oktober)");

    // Was mitgeht, ist die ausgefüllte Abrechnung: nie die leere Vorlage.
    expect(Array.from(payload.bytes)).toEqual(Array.from(buildAbrechnungWorkbook({ days, year: 2026 })));
    expect(Array.from(payload.bytes)).not.toEqual(Array.from(buildAbrechnungWorkbook({ days: {}, year: 2026 })));
    expect(new TextDecoder().decode(payload.bytes)).toContain("<v>3.5</v>");
  });

  it("lädt das Excel und öffnet die fertige Mail, wenn das Gerät nicht teilen kann", async () => {
    const share = vi.fn(async (_payload: SharePayload): Promise<ShareOutcome> => false);
    const save = vi.fn((_file: { name: string; bytes: Uint8Array }) => undefined);
    const open = vi.fn((_url: string) => undefined);

    const how = await deliverAbrechnung({ days, year: 2026, rate: 12, today: "2026-10-31", share, save, open });

    expect(how).toBe("mailed");
    expect(share).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({ name: abrechnungFileName(2026), bytes: expect.any(Uint8Array) });

    const url = String(open.mock.calls[0]![0]);
    expect(url.startsWith("mailto:geschaeftsstelle%40sport-jugend-dresden.de?")).toBe(true);
    expect(url).toContain("subject=Abrechnung%20%C3%9CL-Geld%202026%20(Stand%3A%20Oktober)");
  });

  it("meldet einen Abbruch der Freigabe als solchen, ohne die Mail zu öffnen", async () => {
    const share = vi.fn(async (_payload: SharePayload): Promise<ShareOutcome> => "cancelled");
    const save = vi.fn((_file: { name: string; bytes: Uint8Array }) => undefined);
    const open = vi.fn((_url: string) => undefined);

    const how = await deliverAbrechnung({ days, year: 2026, rate: 12, today: "2026-10-31", share, save, open });

    expect(how).toBe("cancelled");
    expect(save).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();
  });
});
