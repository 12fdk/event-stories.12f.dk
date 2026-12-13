import type { HomeCopy } from "./types";

// German, "du" (like the App Store listing). Search terms: Party planen,
// Partyplaner App, Feier planen, Gästeliste, Hochzeit planen App, Sitzplan.
const copy: HomeCopy = {
  seo: {
    title: "Partyplaner-App: Party planen am iPhone, gratis | Event Stories",
    description:
      "Party planen, Hochzeit organisieren, Geburtstag feiern: Gästeliste mit Zusagen, Budget, Ablaufplan, Sitzplan und Dienstleister in einer kostenlosen iPhone-App.",
  },
  header: {
    eyebrow: "Partyplaner · iPhone",
    headline: "Der Partyplaner, der an alles denkt",
    headlineMark: [4, 5],
    subtitle:
      "Event Stories hält die ganze Feier an einem Ort zusammen: Gästeliste und Zusagen, ein Budget, das aufgeht, den Ablaufplan, deine Dienstleister und ein sauberes PDF zum Teilen, wenn alles steht.",
    usersDescription: "Kostenlos im App Store · Ohne Konto · Funktioniert offline",
    programme: {
      title: "Ablauf · Beispiel",
      caption: "Ein Abend",
      items: [
        { title: "Trauung", note: "Gartenterrasse" },
        { title: "Sektempfang", note: "62 Gäste" },
        { title: "Abendessen", note: "Sitzplan steht" },
        { title: "Eröffnungstanz", note: "Band ab 21:45" },
      ],
    },
  },
  features: {
    title: "Alles, was dein Fest braucht",
    subtitle: "Planen, organisieren, feiern: das richtige Werkzeug für jeden Schritt.",
    cards: [
      {
        title: "Gästeliste",
        subtitle:
          "Zusagen, Kontaktdaten, Ernährungswünsche und Begleitpersonen. Deine Gästeliste immer aktuell.",
      },
      {
        title: "Budget im Blick",
        subtitle:
          "Ausgaben nach Kategorie, Anzahlungen an Dienstleister und was noch übrig ist, in klaren Diagrammen.",
      },
      {
        title: "Ablaufplan",
        subtitle:
          "Plane den Tag mit Uhrzeiten, Dauer und Orten. Stimme Dienstleister und Programmpunkte ab und exportiere alles in deinen Kalender.",
      },
      {
        title: "Sitzplan",
        subtitle:
          "Stell die Tische auf und zieh jeden Gast an seinen Platz. Behalte den Brauttisch im Blick und sieh, welche Tische noch Platz haben.",
      },
      {
        title: "To-do-Liste",
        subtitle:
          "Alle Aufgaben in einer Checkliste mit Fristen und Erinnerungen, von der Location-Buchung bis zu den Save-the-Date-Karten.",
      },
      {
        title: "PDF-Export",
        subtitle:
          "Erstelle Berichte mit Gästeliste, Budget, Dienstleistern und Ablaufplan, die du mit deinem Team teilen kannst.",
      },
    ],
  },
  useCases: {
    title: "Für jeden Anlass",
    subtitle: "Egal, was du feierst: Event Stories hält jedes Detail an einem Ort fest.",
    cards: [
      {
        title: "Hochzeiten",
        subtitle:
          "Von Gästeliste und Sitzplan bis Budget und Dienstleistern: dein großer Tag bis ins letzte Detail geplant.",
      },
      {
        title: "Geburtstage",
        subtitle:
          "Kindergeburtstag oder runder Geburtstag, mit Aufgaben, Zusagen und einer Foto-Zeitachse der Feier.",
      },
      {
        title: "Firmenevents",
        subtitle:
          "Teilnehmer, Ablauf und Dienstleister koordinieren und ein professionelles PDF für Kunden und Team exportieren.",
      },
      {
        title: "Babypartys",
        subtitle:
          "Einladungen, Geschenke und Aufgaben im Griff, damit du dich auf das Baby freuen kannst.",
      },
      {
        title: "Jubiläen & Familientreffen",
        subtitle:
          "Bring alle zusammen, mit gemeinsamer Gästeliste, Ablaufplan und einem Budget, das du im Blick behältst.",
      },
      {
        title: "Weihnachten & Silvester",
        subtitle:
          "Menü, Gäste und Aufgaben an einem Ort, damit die Feiertage entspannt statt stressig werden.",
      },
    ],
  },
  howItWorks: {
    title: "So funktioniert's",
    subtitle: "Von der ersten Idee bis zum großen Tag, in vier Schritten.",
    steps: [
      {
        title: "Event anlegen",
        subtitle: "Datum, Budget und Details eintragen und mit der Planung deiner Feier loslegen.",
      },
      {
        title: "Gästeliste erstellen",
        subtitle:
          "Gäste hinzufügen, Zusagen verfolgen, Ernährungswünsche notieren und den Sitzplan vorbereiten.",
      },
      {
        title: "Budget verfolgen",
        subtitle:
          "Ausgaben nach Kategorie in Diagrammen sehen und auf einen Blick wissen, was noch übrig ist.",
      },
      {
        title: "Exportieren & teilen",
        subtitle:
          "Ein PDF mit Gästeliste, Budget und Eventdetails erstellen und mit allen teilen, die mitplanen.",
      },
    ],
  },
  demo: {
    title: "So sieht es aus",
    subtitle:
      "Drei kurze Rundgänge durch die echte App: Event und Gäste anlegen, die Ausgaben im Blick behalten und den großen Tag planen.",
    labels: ["Event & Gäste", "Budget", "Der große Tag"],
  },
  gallery: {
    title: "Ein Blick in die App",
    subtitle: "Eine Tour durch Event Stories, von der Event-Übersicht bis zum fertigen PDF.",
    captions: [
      "Alle Events auf einen Blick",
      "Gästeliste mit Zusagen",
      "Gäste per Drag-and-drop platzieren",
      "Der Ablauf, Stunde für Stunde",
      "Das Budget als Diagramm",
      "Professioneller PDF-Export",
    ],
  },
  faq: {
    title: "Häufige Fragen",
    qa: [
      {
        question: "Ist Event Stories kostenlos?",
        answer:
          "Ja, die App ist kostenlos. Mit Premium Lifetime, einem Einmalkauf, bekommst du zusätzliche Funktionen für größere Planungen.",
      },
      {
        question: "Gibt es die App auf Deutsch?",
        answer:
          "Ja. Event Stories ist auf Deutsch verfügbar und direkt im deutschen App Store erhältlich.",
      },
      {
        question: "Funktioniert die App offline?",
        answer:
          "Ja. Event Stories funktioniert komplett offline: Events, Gästeliste und Budget sind auch ohne Netz verfügbar, etwa bei der Besichtigung der Location.",
      },
      {
        question: "Kann ich ein Event mit anderen teilen?",
        answer:
          "Ja. Mit iCloud-Sync bleiben deine Events auf all deinen Geräten aktuell, und du kannst PDF-Berichte für Mitplaner, Dienstleister oder dein Team exportieren.",
      },
      {
        question: "Wie exportiere ich einen Bericht?",
        answer:
          "Öffne dein Event, tippe auf Exportieren und wähle PDF. Event Stories erstellt einen Bericht mit Gästeliste, Budgetübersicht, Dienstleistern und Ablaufplan.",
      },
      {
        question: "Welche Geräte werden unterstützt?",
        answer: "Event Stories gibt es für das iPhone, ab iOS 17.0.",
      },
      {
        question: "Kann ich mit Event Stories meine Hochzeit planen?",
        answer:
          "Auf jeden Fall. Hochzeiten gehören zu den häufigsten Anlässen: Gästeliste und Zusagen, Sitzplan, Budget nach Kategorien, alle Dienstleister an einem Ort und der Ablaufplan für den großen Tag.",
      },
      {
        question: "Brauche ich ein Konto?",
        answer:
          "Nein. Event Stories funktioniert sofort und komplett offline. Wenn du deine Geräte synchronisieren willst, aktivierst du einfach iCloud mit deiner Apple-ID.",
      },
      {
        question: "Bleiben meine Daten privat?",
        answer:
          "Ja. Events, Gäste und Budgets bleiben auf deinem Gerät und werden privat über dein eigenes iCloud synchronisiert. Wir verkaufen deine Daten nicht und nutzen sie nicht für Werbung.",
      },
    ],
  },
  appBanner: {
    title: "Lade Event Stories noch heute",
    subtitle:
      "Dein kompletter Partyplaner: Gästeliste, Budget, Ablaufplan und Dienstleister. Im App Store erhältlich.",
  },
};

export default copy;
