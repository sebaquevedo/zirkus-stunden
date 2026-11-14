import { navigate } from "../../app/router";

export type LegalKind = "impressum" | "datenschutz";

/**
 * Páginas legales mínimas. El contenido definitivo lo redacta el asesor: acá están los campos exigidos
 * por § 5 DDG y la estructura del Art. 13 DSGVO, con un aviso visible mientras falten los datos reales.
 */
export function LegalPage({ kind }: { kind: LegalKind }) {
  return (
    <div className="legal">
      <div className="legal-card">
        <p className="legal-draft">
          Entwurf · Diese Seite ist noch nicht veröffentlichungsfähig: die markierten Angaben fehlen.
        </p>

        {kind === "impressum" ? <Impressum /> : <Datenschutz />}

        <p className="legal-nav">
          <a href="/impressum">Impressum</a> · <a href="/datenschutz">Datenschutz</a> ·{" "}
          <button type="button" className="auth-link" onClick={() => navigate("/login")}>
            Anmelden
          </button>
        </p>
        <p className="credit">
          Desarrollado con <span aria-hidden="true">♥</span> amor por{" "}
          <a href="https://devconcept.cl" target="_blank" rel="noreferrer noopener">
            DevConcept.cl
          </a>
        </p>
      </div>
    </div>
  );
}

function Impressum() {
  return (
    <article>
      <h1>Impressum</h1>
      <p className="legal-hint">Angaben gemäß §§ 5, 6 DDG</p>

      <h2>Diensteanbieter</h2>
      <p>
        [Vor- und Nachname / Firma]
        <br />
        [Straße und Hausnummer]
        <br />
        [PLZ] Dresden
        <br />
        Deutschland
      </p>

      <h2>Kontakt</h2>
      <p>
        Telefon: [Telefonnummer]
        <br />
        E-Mail: [E-Mail-Adresse]
      </p>

      <h2>Umsatzsteuer-Identifikationsnummer</h2>
      <p>[USt-IdNr. gemäß § 27 a UStG – oder Absatz entfernen, wenn keine vorhanden ist]</p>

      <h2>Verantwortlich für den Inhalt</h2>
      <p>[Name], Anschrift wie oben</p>

      <h2>Verbraucherstreitbeilegung</h2>
      <p>
        Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer
        Verbraucherschlichtungsstelle teilzunehmen.
      </p>

      <h2>Haftung für Inhalte und Links</h2>
      <p>
        Als Diensteanbieter sind wir für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen
        verantwortlich. Für Inhalte externer Links ist der jeweilige Anbieter verantwortlich; zum Zeitpunkt
        der Verlinkung waren keine Rechtsverstöße erkennbar.
      </p>
    </article>
  );
}

function Datenschutz() {
  return (
    <article>
      <h1>Datenschutzerklärung</h1>
      <p className="legal-hint">Informationen nach Art. 13 DSGVO · Stand: Entwurf</p>

      <h2>1. Verantwortlicher</h2>
      <p>
        [Vor- und Nachname / Firma], [Straße], [PLZ] Dresden, Deutschland · E-Mail: [E-Mail-Adresse] ·
        Telefon: [Telefonnummer]
      </p>

      <h2>2. Welche Daten wir verarbeiten</h2>
      <p>
        Bei der Nutzung von Zirkus-Stunden verarbeiten wir: E-Mail-Adresse und Anmeldedaten des Kontos,
        Name und Anschrift der Organisation bzw. Schule, Name und Telefonnummer der Ansprechperson, Namen
        und Telefonnummern der eingesetzten Lehrkräfte, die erfassten Unterrichtstage mit Stunden und
        Notizen sowie den Status von Vertretungsanfragen. Kinderbezogene Daten, Gesundheitsdaten und
        Standortdaten werden nicht verarbeitet.
      </p>

      <h2>3. Zwecke und Rechtsgrundlagen</h2>
      <p>
        Konto und Anmeldung: Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung). Erfassung der Unterrichtsstunden
        und Abrechnung: Art. 6 Abs. 1 lit. b DSGVO. Sicherheit und technische Protokolle: Art. 6 Abs. 1
        lit. f DSGVO (berechtigtes Interesse an einem sicheren Betrieb). Vertretungsanfragen an Lehrkräfte:
        Art. 6 Abs. 1 lit. b bzw. lit. f DSGVO.
      </p>

      <h2>4. Empfänger und Auftragsverarbeitung</h2>
      <p>
        Datenbank und Anmeldung werden bei der Supabase Inc. in der Region Frankfurt am Main (EU)
        betrieben; mit dem Anbieter besteht ein Auftragsverarbeitungsvertrag (Art. 28 DSGVO). Eine
        Übermittlung in Drittländer erfolgt nur auf Grundlage des EU-US Data Privacy Framework bzw. der
        Standardvertragsklauseln.
      </p>

      <h2>5. Speicherdauer</h2>
      <p>
        Kontodaten werden bis zur Löschung des Kontos gespeichert. Abrechnungsrelevante Aufzeichnungen
        unterliegen den handels- und steuerrechtlichen Aufbewahrungsfristen (§ 257 HGB, § 147 AO) und
        werden erst nach deren Ablauf gelöscht.
      </p>

      <h2>6. Ihre Rechte</h2>
      <p>
        Sie haben das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17),
        Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) und Widerspruch (Art. 21).
        Eine erteilte Einwilligung können Sie jederzeit widerrufen.
      </p>

      <h2>7. Beschwerderecht</h2>
      <p>
        Zuständige Aufsichtsbehörde: Sächsische Datenschutz- und Transparenzbeauftragte, Devrientstraße 5,
        01067 Dresden.
      </p>

      <h2>8. Cookies und lokale Speicherung</h2>
      <p>
        Wir setzen keine Analyse- oder Werbe-Cookies ein. Technisch notwendig sind die Anmeldesitzung sowie
        die von Ihnen gewählte Sprache und Darstellung (§ 25 Abs. 2 Nr. 2 TDDDG).
      </p>

      <p className="legal-hint">
        Offen für die finale Fassung: Speicherdauer je Datenkategorie, Liste der Unterauftragsverarbeiter,
        Kontakt des Datenschutzbeauftragten (falls erforderlich) und Stand-Datum.
      </p>
    </article>
  );
}
