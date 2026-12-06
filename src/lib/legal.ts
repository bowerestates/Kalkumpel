import { tr } from "./i18n";

// German legal texts (DRAFTS, not legally reviewed). Placeholders are written as [[...]]
// and rendered highlighted by LegalPage so Gordon can find every gap to fill in.

export type LegalSection = { h: string; p: string[] };
export type LegalDoc = { updated: string; sections: LegalSection[] };

export const PLACEHOLDER = /\[\[(.+?)\]\]/g;

export const impressum: LegalDoc = {
  updated: "November 2026",
  sections: [
    { h: "Angaben gemäß § 5 DDG", p: [
      "Centro Holdings LLC (Texas Limited Liability Company)",
      "1200 Tipps Road",
      "Cross Roads, Texas 76227",
      "Vereinigte Staaten von Amerika",
    ] },
    { h: "Kontakt", p: ["E-Mail: kalkumpel@outlook.com", "Telefon: +1 469 993 9872 (Gordon Rae)"] },
    { h: "Registereintrag", p: ["Register: Texas Secretary of State", "Filing-/Registernummer: 41-3073081"] },
    { h: "Haftung für Inhalte und Links", p: [
      "Die Inhalte dieser App wurden mit größter Sorgfalt erstellt. Nährwertangaben und KI-Schätzungen sind Näherungswerte und ersetzen keine ärztliche oder ernährungsfachliche Beratung.",
      "Für Inhalte externer Links sind ausschließlich deren Betreiber verantwortlich. Bei Bekanntwerden von Rechtsverletzungen entfernen wir entsprechende Links umgehend.",
    ] },
  ],
};

export function getPrivacyPolicy(): LegalDoc {
  return JSON.parse(tr("privacyPolicyContent")) as LegalDoc;
}

export const agb: LegalDoc = {
  updated: "November 2026",
  sections: [
    { h: "§ 1 Geltungsbereich", p: [
      "Diese Allgemeinen Geschäftsbedingungen gelten für die Nutzung der App „Kalkumpel“ (Web und native Apps) zwischen Centro Holdings LLC, 1200 Tipps Road, Cross Roads, Texas 76227, USA („wir“) und den Nutzerinnen und Nutzern („Du“).",
    ] },
    { h: "§ 2 Leistungen", p: [
      "Kalkumpel hilft beim Erfassen von Mahlzeiten, Kalorien und Nährstoffen, u. a. per Foto-Analyse mit künstlicher Intelligenz, Barcode und Lebensmittelsuche. Alle Nährwerte sind Schätzungen bzw. Näherungswerte.",
      "In der kostenlosen Version sind bis zu 3 Foto-Scans pro Tag enthalten. Weitere Funktionen (z. B. unbegrenzte Scans, Fortschrittsfotos) sind Teil des Abonnements „Kumpel+“.",
    ] },
    { h: "§ 3 Geräteidentität und Mindestalter", p: [
      "Du musst mindestens 18 Jahre alt sein. Eine E-Mail-Registrierung oder ein Passwort ist nicht erforderlich; Deine Daten sind einer zufälligen Geräteidentität zugeordnet. Schütze den Zugang zu Deinem Gerät und Deiner Browser-Sitzung.",
    ] },
    { h: "§ 4 Abonnement Kumpel+, Testphase und Preise", p: [
      "Kumpel+ ist wöchentlich (5,99 €), monatlich (11,99 €) oder jährlich (34,99 €) erhältlich, jeweils inkl. gesetzlicher MwSt. Neue Abonnements beginnen mit einer kostenlosen Testphase von 3 Tagen.",
      "Abschluss, Zahlung und Abrechnung erfolgen ausschließlich über den Apple App Store bzw. Google Play zu deren Bedingungen. Wenn Du nicht mindestens 24 Stunden vor Ende der Testphase bzw. Laufzeit kündigst, verlängert sich das Abonnement automatisch um denselben Zeitraum zum dann gültigen Preis.",
      "Die Kündigung erfolgt in den Abo-Einstellungen Deines Apple- bzw. Google-Kontos. Das Löschen der App oder des Kontos beendet ein Abonnement nicht automatisch.",
    ] },
    { h: "§ 5 Widerrufsrecht", p: [
      "Verbraucherinnen und Verbrauchern steht ein gesetzliches Widerrufsrecht zu. Für Käufe über Apple bzw. Google gelten deren Erstattungsverfahren.",
    ] },
    { h: "§ 6 Pflichten der Nutzer", p: [
      "Du darfst die App nicht missbräuchlich nutzen, insbesondere keine rechtswidrigen Inhalte hochladen, keine Kontingente technisch umgehen und keine fremden Konten nutzen.",
    ] },
    { h: "§ 7 Keine medizinische Beratung", p: [
      "Kalkumpel ist kein Medizinprodukt. Die App ersetzt keine ärztliche oder ernährungsfachliche Beratung. Bei Vorerkrankungen, Schwangerschaft oder Essstörungen sprich bitte vor Ernährungsumstellungen mit einer Ärztin oder einem Arzt.",
    ] },
    { h: "§ 8 Haftung", p: [
      "Wir haften unbeschränkt bei Vorsatz und grober Fahrlässigkeit sowie bei Verletzung von Leben, Körper oder Gesundheit. Bei leichter Fahrlässigkeit haften wir nur bei Verletzung wesentlicher Vertragspflichten, begrenzt auf den vorhersehbaren, vertragstypischen Schaden. Für die Richtigkeit von KI-Schätzungen und Daten Dritter übernehmen wir keine Gewähr.",
    ] },
    { h: "§ 9 Laufzeit und Kündigung des Kontos", p: [
      "Du kannst Dein Konto jederzeit in den Einstellungen löschen. Wir können Konten bei schwerwiegenden Verstößen gegen diese AGB sperren oder löschen.",
    ] },
    { h: "§ 10 Änderungen", p: ["Wir können diese AGB mit Wirkung für die Zukunft ändern; über wesentliche Änderungen informieren wir Dich rechtzeitig in der App."] },
    { h: "§ 11 Schlussbestimmungen", p: [
      "Es gilt das Recht der Bundesrepublik Deutschland unter Ausschluss des UN-Kaufrechts; zwingende Verbraucherschutzvorschriften Deines Wohnsitzstaats bleiben unberührt. Sollte eine Bestimmung unwirksam sein, bleibt der Rest wirksam.",
    ] },
  ],
};
