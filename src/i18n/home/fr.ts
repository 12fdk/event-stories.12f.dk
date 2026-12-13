import type { HomeCopy } from "./types";

// French, "vous". Search terms: organiser une fête, application pour organiser
// une fête, organisateur de fête, liste d'invités, organiser son mariage,
// plan de table, budget mariage.
const copy: HomeCopy = {
  seo: {
    title: "Organiser une fête : l'app gratuite pour iPhone | Event Stories",
    description:
      "L'application pour organiser une fête ou un mariage : liste d'invités et réponses, budget, déroulé du jour, plan de table et prestataires. Gratuite sur iPhone.",
  },
  header: {
    eyebrow: "Organisateur de fête · iPhone",
    headline: "L'organisateur de fête qui pense à tout",
    headlineMark: [6, 7],
    subtitle:
      "Event Stories réunit toute la fête au même endroit : la liste d'invités et les réponses, un budget qui tombe juste, le déroulé du jour, vos prestataires et un PDF soigné à partager quand tout est prêt.",
    usersDescription: "Gratuit sur l'App Store · Sans compte · Fonctionne hors ligne",
    programme: {
      title: "Déroulé · Exemple",
      caption: "Une soirée",
      items: [
        { title: "Cérémonie", note: "Terrasse du jardin" },
        { title: "Vin d'honneur", note: "62 invités" },
        { title: "Dîner servi", note: "Plan de table prêt" },
        { title: "Ouverture du bal", note: "Orchestre à 21:45" },
      ],
    },
  },
  features: {
    title: "Tout ce qu'il faut pour votre événement",
    subtitle: "Préparez, organisez et profitez : un outil pour chaque étape.",
    cards: [
      {
        title: "Liste d'invités",
        subtitle:
          "Réponses, coordonnées, régimes alimentaires et accompagnants. Une liste d'invités toujours à jour.",
      },
      {
        title: "Suivi du budget",
        subtitle:
          "Dépenses par poste, acomptes et paiements aux prestataires, et ce qu'il reste : votre budget en graphiques clairs.",
      },
      {
        title: "Déroulé du jour",
        subtitle:
          "Construisez le programme avec horaires, durées et lieux. Coordonnez prestataires et animations, puis exportez vers votre calendrier.",
      },
      {
        title: "Plan de table",
        subtitle:
          "Placez les tables et glissez chaque invité à sa place. Équilibrez la table d'honneur et voyez les tables se remplir.",
      },
      {
        title: "Liste de tâches",
        subtitle:
          "Toutes vos tâches dans une checklist avec échéances et rappels, de la réservation de la salle à l'envoi des faire-part.",
      },
      {
        title: "Export PDF",
        subtitle:
          "Générez un dossier avec invités, budget, prestataires et déroulé, à partager avec ceux qui organisent avec vous.",
      },
    ],
  },
  useCases: {
    title: "Pour chaque occasion",
    subtitle: "Quelle que soit la fête, Event Stories garde chaque détail au même endroit.",
    cards: [
      {
        title: "Mariages",
        subtitle:
          "De la liste d'invités au plan de table, du budget aux prestataires : le grand jour organisé jusqu'au moindre détail.",
      },
      {
        title: "Anniversaires",
        subtitle:
          "Goûter d'enfants ou 30, 40, 50 ans : tâches, réponses des invités et une chronologie photo de la fête.",
      },
      {
        title: "Événements d'entreprise",
        subtitle:
          "Participants, programme et prestataires coordonnés, puis un PDF professionnel pour vos clients et votre équipe.",
      },
      {
        title: "Baby showers",
        subtitle:
          "Invitations, liste de naissance et tâches sous contrôle, pour profiter de l'arrivée du bébé.",
      },
      {
        title: "Anniversaires de mariage et retrouvailles",
        subtitle:
          "Réunissez tout le monde avec une liste d'invités commune, un programme et un budget que vous suivez de près.",
      },
      {
        title: "Fêtes de fin d'année",
        subtitle:
          "Menus, invités et tâches au même endroit : recevoir pour Noël ou le Nouvel An devient simple.",
      },
    ],
  },
  howItWorks: {
    title: "Comment ça marche",
    subtitle: "De la première idée au jour J, en quatre étapes.",
    steps: [
      {
        title: "Créez votre événement",
        subtitle: "Indiquez la date, le budget et les détails, et lancez l'organisation de la fête.",
      },
      {
        title: "Montez la liste d'invités",
        subtitle:
          "Ajoutez vos invités, suivez les réponses, notez les régimes alimentaires et préparez le plan de table.",
      },
      {
        title: "Suivez le budget",
        subtitle:
          "Surveillez les dépenses par poste en graphiques et voyez d'un coup d'œil ce qu'il reste.",
      },
      {
        title: "Exportez et partagez",
        subtitle:
          "Générez un PDF avec invités, budget et détails de l'événement à partager avec votre équipe.",
      },
    ],
  },
  demo: {
    title: "Voir l'app en action",
    subtitle:
      "Trois courtes visites de la vraie app : créez l'événement et la liste d'invités, suivez les dépenses et planifiez le jour J.",
    labels: ["Événement et invités", "Budget", "Le jour J"],
  },
  gallery: {
    title: "En images",
    subtitle: "Un tour d'Event Stories, du tableau de bord au dossier PDF final.",
    captions: [
      "Tous vos événements d'un coup d'œil",
      "La liste d'invités et leurs réponses",
      "Glissez les invités à leur place",
      "Le déroulé, heure par heure",
      "Le budget en graphiques",
      "Un dossier PDF professionnel",
    ],
  },
  faq: {
    title: "Questions fréquentes",
    qa: [
      {
        question: "Event Stories est-il gratuit ?",
        answer:
          "Oui, l'app est gratuite. Une option Premium à vie, en achat unique, ajoute des fonctions avancées pour ceux qui organisent souvent.",
      },
      {
        question: "L'app est-elle en français ?",
        answer:
          "Oui. Event Stories est disponible en français, à télécharger directement sur l'App Store français.",
      },
      {
        question: "L'app fonctionne-t-elle hors ligne ?",
        answer:
          "Oui. Event Stories fonctionne entièrement hors ligne : vos événements, invités et budgets restent accessibles sans réseau, idéal pour visiter une salle.",
      },
      {
        question: "Puis-je partager un événement ?",
        answer:
          "Oui. Avec la synchronisation iCloud, vos événements restent à jour sur tous vos appareils, et vous pouvez exporter des rapports PDF pour vos co-organisateurs, vos prestataires ou votre équipe.",
      },
      {
        question: "Comment exporter un rapport ?",
        answer:
          "Ouvrez l'événement, touchez le bouton d'export et choisissez PDF. Event Stories génère un rapport avec la liste d'invités, le budget, les prestataires et le déroulé.",
      },
      {
        question: "Sur quels appareils fonctionne l'app ?",
        answer: "Event Stories est disponible sur iPhone et nécessite iOS 17.0 ou ultérieur.",
      },
      {
        question: "Peut-on organiser son mariage avec Event Stories ?",
        answer:
          "Bien sûr. Le mariage est l'un des usages les plus courants : liste d'invités et réponses, plan de table, budget par poste, contacts des prestataires et déroulé du grand jour.",
      },
      {
        question: "Faut-il créer un compte ?",
        answer:
          "Non. Event Stories fonctionne dès l'ouverture, entièrement hors ligne. Pour synchroniser vos appareils, activez simplement iCloud avec votre identifiant Apple.",
      },
      {
        question: "Mes données restent-elles privées ?",
        answer:
          "Oui. Vos événements, invités et budgets restent sur votre appareil et se synchronisent en privé via votre propre iCloud. Nous ne vendons pas vos données et ne les utilisons pas pour la publicité.",
      },
    ],
  },
  appBanner: {
    title: "Téléchargez Event Stories",
    subtitle:
      "Votre organisateur de fête complet : liste d'invités, budget, déroulé et prestataires. Disponible sur l'App Store.",
  },
};

export default copy;
