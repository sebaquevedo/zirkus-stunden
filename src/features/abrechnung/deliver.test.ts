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
  it("schreibt die Mail an die Geschäftsstelle auf Deutsch, mit dem Monat der Abrechnung", () => {
    const mail = settlementMail({ year: 2026, month: 11, signature: "Sebastián" });

    expect(mail.to).toBe("geschaeftsstelle@sport-jugend-dresden.de");
    expect(mail.subject).toBe("Unterrichtsstunden November 2026");
    expect(mail.body).toContain("Hallo Ray,");
    expect(mail.body).toContain(
      "anbei findest du die vollständige Übersicht meiner Unterrichtsstunden für den Monat November.",
    );
    expect(mail.body).toContain("Für Fragen oder Rückmeldungen stehe ich gerne zur Verfügung.");
    expect(mail.body.endsWith("Mit freundlichen Grüßen\nSebastián")).toBe(true);
  });

  it("lässt die Signatur weg, wenn keine hinterlegt ist", () => {
    const mail = settlementMail({ year: 2026, month: 3 });

    expect(mail.body.endsWith("Mit freundlichen Grüßen")).toBe(true);
  });

  it("nennt keine Beträge: die Übersicht reist als Anhang", () => {
    const mail = settlementMail({ year: 2026, month: 11, signature: "Sebastián" });

    expect(mail.body).not.toContain("€");
    expect(mail.body).not.toContain("Stunden,");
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

    const how = await deliverAbrechnung({
      days,
      year: 2026,
      today: "2026-10-31",
      signature: "Sebastián",
      share,
      save,
      open,
    });

    expect(how).toBe("shared");
    expect(save).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();

    const payload = share.mock.calls[0]![0];
    expect(payload.name).toBe(abrechnungFileName(2026));
    expect(payload.mail.subject).toBe("Unterrichtsstunden Oktober 2026");
    expect(payload.mail.body).toContain("Hallo Ray,");

    // Was mitgeht, ist die ausgefüllte Abrechnung: nie die leere Vorlage.
    expect(Array.from(payload.bytes)).toEqual(Array.from(buildAbrechnungWorkbook({ days, year: 2026 })));
    expect(Array.from(payload.bytes)).not.toEqual(Array.from(buildAbrechnungWorkbook({ days: {}, year: 2026 })));
    expect(new TextDecoder().decode(payload.bytes)).toContain("<v>3.5</v>");
  });

  it("lädt das Excel und öffnet die fertige Mail, wenn das Gerät nicht teilen kann", async () => {
    const share = vi.fn(async (_payload: SharePayload): Promise<ShareOutcome> => false);
    const save = vi.fn((_file: { name: string; bytes: Uint8Array }) => undefined);
    const open = vi.fn((_url: string) => undefined);

    const how = await deliverAbrechnung({ days, year: 2026, today: "2026-10-31", share, save, open });

    expect(how).toBe("mailed");
    expect(share).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({ name: abrechnungFileName(2026), bytes: expect.any(Uint8Array) });

    const url = String(open.mock.calls[0]![0]);
    expect(url.startsWith("mailto:geschaeftsstelle%40sport-jugend-dresden.de?")).toBe(true);
    expect(url).toContain("subject=Unterrichtsstunden%20Oktober%202026");
  });

  it("meldet einen Abbruch der Freigabe als solchen, ohne die Mail zu öffnen", async () => {
    const share = vi.fn(async (_payload: SharePayload): Promise<ShareOutcome> => "cancelled");
    const save = vi.fn((_file: { name: string; bytes: Uint8Array }) => undefined);
    const open = vi.fn((_url: string) => undefined);

    const how = await deliverAbrechnung({ days, year: 2026, today: "2026-10-31", share, save, open });

    expect(how).toBe("cancelled");
    expect(save).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();
  });
});
