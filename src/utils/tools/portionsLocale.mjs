/**
 * The party food calculator in pt-BR, fr and de (issue #83).
 *
 * English stays exactly as portions.mjs computes it (US units, the numbers
 * the English post prints). The other locales reuse its decisions (mode,
 * buffer, kids as half, piece/roll/drink/plate counts) and re-measure the
 * weighed lines in metric, with rules written for those markets:
 *
 *   meat or poultry   200 g raw boneless per adult (about 150 g cooked), 300 g bone-in
 *   rice or pasta     60 g dry per adult, or 200 g potatoes
 *   cooked vegetables 150 g per adult
 *   salad             1 head of lettuce per 6 adults
 *   cheese            60 g per adult on a grazing table, 30 g before a meal
 *   raw veg/fruit     90 g per adult on a grazing table
 *   dip               60 ml per adult
 *   ice               0.5 kg per guest
 *   juice for kids    0.5 l per child
 *   coffee            1 l per 12 adults
 *
 * Pure functions, no DOM: the page renders the default result with it and
 * the browser runs the same code, like portions.mjs.
 */
import { calculateFood, cakeFor, fmt as fmtEn, shoppingList as shoppingListEn, RULES, STYLES, TIMES } from "./portions.mjs";

export const FOOD_LOCALES = ["en", "pt-br", "fr", "de"];

const NUMBER_LOCALE = { en: "en-US", "pt-br": "pt-BR", fr: "fr-FR", de: "de-DE" };

export const METRIC = {
  proteinRawG: 200,
  proteinCookedG: 150,
  boneInRawG: 300,
  starchDryG: 60,
  potatoesG: 200,
  vegCookedG: 150,
  adultsPerLettuce: 6,
  cheeseG: 60,
  cheeseGBeforeMeal: 30,
  vegG: 90,
  dipMl: 60,
  iceKgPerGuest: 0.5,
  juiceLPerKid: 0.5,
  adultsPerCoffeeLitre: 12,
  buffer: 0.1,
};

/** Round up to a step without float noise (0.1 kg, 0.5 kg ...). */
export function roundUpTo(value, step) {
  if (!(value > 0)) return 0;
  const n = Math.ceil(value / step - 1e-9) * step;
  return Math.round(n * 1000) / 1000;
}

/** Format a quantity for a locale: 2,5 / 1.200 / 12. English = portions.fmt. */
export function fmtFor(n, locale = "en") {
  if (locale === "en" || !NUMBER_LOCALE[locale]) return fmtEn(n);
  if (!Number.isFinite(n)) return "0";
  const r = Math.round(n * 10) / 10;
  return r.toLocaleString(NUMBER_LOCALE[locale], { maximumFractionDigits: 1 });
}

/* ------------------------------------------------------------------ */
/* Text per locale                                                     */
/* ------------------------------------------------------------------ */

const en = {
  styles: STYLES,
  times: TIMES,
  cake: cakeFor,
  styleHelp: {
    appetizers: "Finger food, no meal",
    heavy: "Enough bites to be dinner",
    buffet: "Guests serve themselves",
    seated: "Plated or family-style",
  },
  form: {
    aria: "Calculator",
    adults: "Adults",
    adultsHelp: "Include yourself",
    kids: "Kids under 10",
    kidsHelp: "Eat about half",
    style: "Party style",
    hours: "Hours",
    hour: (h) => `${h} ${h === 1 ? "hour" : "hours"}`,
    time: "Time of day",
    alcohol: "Serving alcohol",
    starters: "Appetizers before the meal",
    resultTitle: "What to buy",
    print: "Print",
    tabCourses: "By course",
    tabShopping: "Shopping list",
  },
  view: {
    summary: (adults, kids, style, hours) => {
      const p = (n, one, many) => (n === 1 ? one : many);
      const who = [`${adults} ${p(adults, "adult", "adults")}`];
      if (kids) who.push(`${kids} ${p(kids, "kid", "kids")}`);
      return `${who.join(" and ")}, ${STYLES[style].toLowerCase()}, ${hours} ${p(hours, "hour", "hours")}`;
    },
    buffer: (q) => `+${q} buffer`,
    empty: "Add guests to see the list.",
    listFoot: "Quantities include the 10% buffer where it applies. Round up to package sizes you can buy.",
  },
};

const ptBr = {
  styles: {
    appetizers: "Só salgadinhos e petiscos",
    heavy: "Salgadinhos reforçados como refeição",
    buffet: "Bufê",
    seated: "Jantar servido à mesa",
  },
  times: { meal: "No horário de almoço ou jantar", between: "Entre as refeições" },
  styleHelp: {
    appetizers: "Finger food, sem prato principal",
    heavy: "Salgados suficientes para jantar",
    buffet: "Cada um se serve",
    seated: "Pratos servidos ou travessas na mesa",
  },
  form: {
    aria: "Calculadora",
    adults: "Adultos",
    adultsHelp: "Conte você também",
    kids: "Crianças até 10 anos",
    kidsHelp: "Comem cerca de metade",
    style: "Tipo de festa",
    hours: "Duração",
    hour: (h) => `${h} ${h === 1 ? "hora" : "horas"}`,
    time: "Horário",
    alcohol: "Vai ter bebida alcoólica",
    starters: "Salgadinhos antes da refeição",
    resultTitle: "O que comprar",
    print: "Imprimir",
    tabCourses: "Por etapa",
    tabShopping: "Lista de compras",
  },
  groups: {
    bitesMeal: "Salgadinhos (a refeição)",
    bites: "Salgadinhos",
    starters: "Antes da refeição",
    seated: "Jantar servido",
    buffet: "Bufê",
    dessert: "Sobremesa",
    drinks: "Bebidas e gelo",
    paper: "Pratos, copos e guardanapos",
  },
  notes: {
    appetizersAtMeal:
      "Salgadinho no horário do jantar vira jantar, diga o convite o que disser. A calculadora conta como salgados reforçados: 10 por adulto.",
    noGuests: "Coloque pelo menos um convidado, contando você.",
  },
  units: {
    pieces: "unid.", kg: "kg", l: "litros", baguettes: "baguetes", heads: "pés", rolls: "pães",
    servings: "fatias", drinks: "doses", bottles: "garrafas", plates: "pratos", cups: "copos", napkins: "guardanapos",
  },
  items: {
    bites: (m) => ["Salgadinhos (coxinha, empada, quibe, mini pizza)", m.mode === "grazing" ? `${m.perAdult} por adulto, metade para crianças` : `${m.perAdult} por adulto, metade para crianças: o pessoal já comeu`],
    hearty: () => ["Salgados reforçados (espetinhos, mini-hambúrgueres), dentro do total", "2 de cada 10"],
    cheese: (m) => m.mode === "meal" ? ["Queijos para a tábua", "30 g por adulto"] : ["Queijos", "60 g por adulto"],
    veg: (m) => m.mode === "meal" ? ["Legumes cozidos ou assados", "150 g por adulto"] : ["Legumes crus ou frutas", "90 g por adulto"],
    bread: () => ["Pão ou torradas", "ou um pacote de torradas por baguete"],
    dip: () => ["Patês e pastinhas", "60 ml por adulto"],
    starters: () => ["Salgadinhos antes da refeição", "5 por adulto, porque depois vem a comida"],
    protein: (m) => ["Carne ou frango crus, sem osso", `200 g cru por adulto (150 g pronto). Com osso: ${m.f(m.boneIn)} kg`],
    starch: (m) => ["Arroz ou macarrão (cru)", `60 g cru por adulto, ou ${m.f(m.potatoes)} kg de batata`],
    salad: () => ["Alface e folhas", "1 pé para cada 6 adultos"],
    rolls: () => ["Pãezinhos (ou 2 fatias de pão cada)", null],
    sweet: () => ["Docinhos (brigadeiro, beijinho) além do bolo", "2 por convidado"],
    dessert: (m) => ["Porções de sobremesa", m.cake],
    alcohol: (m) => ["Bebidas alcoólicas (latas de cerveja ou taças)", `${m.perAdult} por adulto`],
    wine: () => ["se for só vinho", "1 garrafa para cada 2 adultos com 2 taças cada"],
    na: (m) => ["Bebidas sem álcool para adultos", m.alcohol ? "pelo menos 1 por pessoa" : `${m.perAdult} por pessoa, já que não tem bar`],
    juice: () => ["Suco ou refrigerante para as crianças", "meio litro por criança"],
    ice: () => ["Gelo", "0,5 kg por convidado, comprado no dia"],
    coffee: () => ["Café depois da refeição", "1 litro para cada 12 adultos"],
    plates: () => ["Pratos de jantar", null],
    small: (m) => m.mode === "meal" ? ["Pratos de sobremesa (salgados, bolo)", null] : ["Pratos de sobremesa", "2 para salgados, 1 para o bolo"],
    cups: () => ["Copos", "3 por convidado; todo mundo perde o seu"],
    napkins: () => ["Guardanapos", "3 por convidado"],
  },
  /** Brazilian cakes are ordered by weight: about 1 kg feeds 10. */
  cake: (n) => {
    if (n <= 0) return "nenhum";
    return `um bolo de ${fmtFor(roundUpTo(n / 10, 0.5), "pt-br")} kg`;
  },
  aisles: {
    produce: "Hortifrúti", dairy: "Frios e laticínios", meat: "Açougue", pantry: "Mercearia",
    appetizers: "Salgados", bakery: "Padaria e confeitaria", drinks: "Bebidas", ice: "Gelo (no dia)", paper: "Descartáveis",
  },
  shop: {
    bites: (q) => `${q} salgadinhos`,
    starters: (q) => `${q} salgadinhos para a entrada`,
    cheese: (q) => `${q} kg de queijo`,
    veg: (q, m) => (m.mode === "meal" ? `${q} kg de legumes` : `${q} kg de legumes crus ou frutas`),
    dip: (q) => `${q} litros de patê ou pastinha`,
    bread: (q) => `${q} baguetes ou pacotes de torradas`,
    protein: (q) => `${q} kg de carne ou frango sem osso`,
    starch: (q, m) => `${q} kg de arroz ou macarrão (ou ${m.f(m.potatoes)} kg de batata)`,
    salad: (q) => `${q} pés de alface ou maços de folhas`,
    rolls: (q) => `${q} pãezinhos`,
    sweet: (q) => `${q} docinhos`,
    dessert: (q, m) => `${cap(m.cake)}, ou ${q} porções de sobremesa`,
    alcohol: (q, m) => `${q} bebidas alcoólicas${m.wine ? ` (só vinho: ${m.wine} garrafas)` : ""}`,
    na: (q) => `${q} bebidas sem álcool`,
    juice: (q) => `${q} litros de suco ou refrigerante para as crianças`,
    coffee: (q) => `${q} ${q === "1" ? "litro" : "litros"} de café`,
    ice: (q) => `${q} kg de gelo`,
    plates: (q) => `${q} pratos de jantar`,
    small: (q) => `${q} pratos de sobremesa`,
    cups: (q) => `${q} copos`,
    napkins: (q) => `${q} guardanapos`,
  },
  view: {
    summary: (adults, kids, style, hours, T) => {
      const who = [`${adults} ${adults === 1 ? "adulto" : "adultos"}`];
      if (kids) who.push(`${kids} ${kids === 1 ? "criança" : "crianças"}`);
      return `${who.join(" e ")}, ${T.styles[style].toLowerCase()}, ${T.form.hour(hours)}`;
    },
    buffer: (q) => `+${q} de margem`,
    empty: "Coloque os convidados para ver a lista.",
    listFoot: "As quantidades já incluem a margem de 10% onde ela vale. Arredonde para os tamanhos de embalagem que você encontra.",
  },
};

const fr = {
  styles: {
    appetizers: "Apéritif seulement",
    heavy: "Apéritif dînatoire",
    buffet: "Buffet",
    seated: "Dîner assis",
  },
  times: { meal: "À l'heure d'un repas", between: "Entre deux repas" },
  styleHelp: {
    appetizers: "Amuse-bouches, pas de repas",
    heavy: "Assez de bouchées pour dîner",
    buffet: "Chacun se sert",
    seated: "Assiettes servies ou plats à partager",
  },
  form: {
    aria: "Calculateur",
    adults: "Adultes",
    adultsHelp: "Comptez-vous aussi",
    kids: "Enfants de moins de 10 ans",
    kidsHelp: "Mangent environ moitié",
    style: "Type de réception",
    hours: "Durée",
    hour: (h) => `${h} ${h === 1 ? "heure" : "heures"}`,
    time: "Moment",
    alcohol: "Avec alcool",
    starters: "Apéritif avant le repas",
    resultTitle: "Ce qu'il faut acheter",
    print: "Imprimer",
    tabCourses: "Par service",
    tabShopping: "Liste de courses",
  },
  groups: {
    bitesMeal: "Apéritif dînatoire (le repas)",
    bites: "Apéritif",
    starters: "Avant le repas",
    seated: "Dîner assis",
    buffet: "Buffet",
    dessert: "Dessert",
    drinks: "Boissons et glaçons",
    paper: "Assiettes, verres et serviettes",
  },
  notes: {
    appetizersAtMeal:
      "Un apéritif à l'heure du dîner devient le dîner, quoi qu'en dise l'invitation. Le calculateur le compte comme un apéritif dînatoire : 10 pièces par adulte.",
    noGuests: "Ajoutez au moins un invité, vous compris.",
  },
  units: {
    pieces: "pièces", kg: "kg", l: "l", baguettes: "baguettes", heads: "salades", rolls: "petits pains",
    servings: "parts", drinks: "verres", bottles: "bouteilles", plates: "assiettes", cups: "gobelets", napkins: "serviettes",
  },
  items: {
    bites: (m) => ["Bouchées salées (verrines, mini-quiches, toasts)", m.mode === "grazing" ? `${m.perAdult} par adulte, moitié pour les enfants` : `${m.perAdult} par adulte, moitié pour les enfants : vos invités ont déjà mangé`],
    hearty: () => ["Pièces copieuses (brochettes, mini-burgers), comprises dans le total", "2 sur 10"],
    cheese: (m) => m.mode === "meal" ? ["Fromage pour le plateau", "30 g par adulte"] : ["Fromage", "60 g par adulte"],
    veg: (m) => m.mode === "meal" ? ["Légumes cuits", "150 g par adulte"] : ["Crudités ou fruits", "90 g par adulte"],
    bread: () => ["Pain ou crackers", "ou une boîte de crackers par baguette"],
    dip: () => ["Dips et tartinades (houmous, tapenade)", "60 ml par adulte"],
    starters: () => ["Apéritif avant le repas", "5 pièces par adulte, le repas suit"],
    protein: (m) => ["Viande ou volaille crue, sans os", `200 g cru par adulte (150 g cuit). Avec os : ${m.f(m.boneIn)} kg`],
    starch: (m) => ["Riz ou pâtes (poids cru)", `60 g cru par adulte, ou ${m.f(m.potatoes)} kg de pommes de terre`],
    salad: () => ["Salade verte", "1 salade pour 6 adultes"],
    rolls: () => ["Petits pains (ou 2 tranches de pain chacun)", null],
    sweet: () => ["Mignardises en plus du gâteau", "2 par invité"],
    dessert: (m) => ["Parts de dessert", m.cake],
    alcohol: (m) => ["Verres d'alcool", `${m.perAdult} par adulte`],
    wine: () => ["en vin uniquement", "1 bouteille pour 2 adultes à 2 verres chacun"],
    na: (m) => ["Boissons sans alcool pour les adultes", m.alcohol ? "au moins 1 chacun" : `${m.perAdult} chacun, puisqu'il n'y a pas d'alcool`],
    juice: () => ["Jus ou sodas pour les enfants", "50 cl par enfant"],
    ice: () => ["Glaçons", "0,5 kg par invité, achetés le matin même"],
    coffee: () => ["Café après le repas", "1 litre pour 12 adultes"],
    plates: () => ["Grandes assiettes", null],
    small: (m) => m.mode === "meal" ? ["Petites assiettes (apéritif, dessert)", null] : ["Petites assiettes", "2 pour l'apéritif, 1 pour le dessert"],
    cups: () => ["Gobelets", "3 par invité : on pose le sien et on l'oublie"],
    napkins: () => ["Serviettes", "3 par invité"],
  },
  cake: (n) => {
    if (n <= 0) return "aucun";
    if (n <= 8) return "un gâteau rond de 24 cm";
    if (n <= 12) return "un entremets de 12 parts";
    if (n <= 24) return "un gâteau en plaque de 24 parts";
    if (n <= 48) return "un gâteau en plaque de 48 parts";
    return `${Math.ceil(n / 48)} gâteaux en plaque de 48 parts`;
  },
  aisles: {
    produce: "Fruits et légumes", dairy: "Crèmerie", meat: "Boucherie", pantry: "Épicerie",
    appetizers: "Apéritif", bakery: "Boulangerie-pâtisserie", drinks: "Boissons", ice: "Glaçons (le matin même)", paper: "Vaisselle jetable",
  },
  shop: {
    bites: (q) => `${q} bouchées salées`,
    starters: (q) => `${q} pièces pour l'apéritif`,
    cheese: (q) => `${q} kg de fromage`,
    veg: (q, m) => (m.mode === "meal" ? `${q} kg de légumes` : `${q} kg de crudités ou de fruits`),
    dip: (q) => `${q} l de dips et tartinades`,
    bread: (q) => `${q} baguettes, ou boîtes de crackers`,
    protein: (q) => `${q} kg de viande ou volaille sans os`,
    starch: (q, m) => `${q} kg de riz ou de pâtes (ou ${m.f(m.potatoes)} kg de pommes de terre)`,
    salad: (q) => `${q} salades (laitue, batavia)`,
    rolls: (q) => `${q} petits pains`,
    sweet: (q) => `${q} mignardises`,
    dessert: (q, m) => `${cap(m.cake)}, ou ${q} parts de dessert`,
    alcohol: (q, m) => `${q} verres d'alcool${m.wine ? ` (tout en vin : ${m.wine} bouteilles)` : ""}`,
    na: (q) => `${q} boissons sans alcool`,
    juice: (q) => `${q} l de jus pour les enfants`,
    coffee: (q) => `${q} l de café`,
    ice: (q) => `${q} kg de glaçons`,
    plates: (q) => `${q} grandes assiettes`,
    small: (q) => `${q} petites assiettes`,
    cups: (q) => `${q} gobelets`,
    napkins: (q) => `${q} serviettes`,
  },
  view: {
    summary: (adults, kids, style, hours, T) => {
      const who = [`${adults} ${adults <= 1 ? "adulte" : "adultes"}`];
      if (kids) who.push(`${kids} ${kids === 1 ? "enfant" : "enfants"}`);
      return `${who.join(" et ")}, ${T.styles[style].toLowerCase()}, ${T.form.hour(hours)}`;
    },
    buffer: (q) => `+${q} de marge`,
    empty: "Ajoutez des invités pour voir la liste.",
    listFoot: "Les quantités incluent la marge de 10 % quand elle s'applique. Arrondissez aux conditionnements du magasin.",
  },
};

const de = {
  styles: {
    appetizers: "Nur Fingerfood",
    heavy: "Fingerfood als Mahlzeit",
    buffet: "Buffet",
    seated: "Gesetztes Essen",
  },
  times: { meal: "Zur Essenszeit", between: "Zwischen den Mahlzeiten" },
  styleHelp: {
    appetizers: "Häppchen, keine Mahlzeit",
    heavy: "So viel, dass es satt macht",
    buffet: "Alle bedienen sich selbst",
    seated: "Am Tisch serviert oder Schüsseln zum Teilen",
  },
  form: {
    aria: "Rechner",
    adults: "Erwachsene",
    adultsHelp: "Zähl dich selbst mit",
    kids: "Kinder unter 10",
    kidsHelp: "Essen etwa die Hälfte",
    style: "Art der Feier",
    hours: "Dauer",
    hour: (h) => `${h} ${h === 1 ? "Stunde" : "Stunden"}`,
    time: "Tageszeit",
    alcohol: "Mit Alkohol",
    starters: "Fingerfood vor dem Essen",
    resultTitle: "Was du kaufen musst",
    print: "Drucken",
    tabCourses: "Nach Gang",
    tabShopping: "Einkaufsliste",
  },
  groups: {
    bitesMeal: "Fingerfood (die Mahlzeit)",
    bites: "Fingerfood",
    starters: "Vor dem Essen",
    seated: "Gesetztes Essen",
    buffet: "Buffet",
    dessert: "Nachtisch",
    drinks: "Getränke und Eis",
    paper: "Teller, Becher und Servietten",
  },
  notes: {
    appetizersAtMeal:
      "Fingerfood zur Abendessenszeit ist das Abendessen, egal was auf der Einladung steht. Der Rechner zählt es als sättigendes Fingerfood: 10 Stück pro Erwachsenem.",
    noGuests: "Trag mindestens einen Gast ein, dich selbst mitgezählt.",
  },
  units: {
    pieces: "Stück", kg: "kg", l: "l", baguettes: "Baguettes", heads: "Köpfe", rolls: "Brötchen",
    servings: "Stück", drinks: "Gläser", bottles: "Flaschen", plates: "Teller", cups: "Becher", napkins: "Servietten",
  },
  items: {
    bites: (m) => ["Herzhaftes Fingerfood (Schnittchen, Mini-Quiches, Wraps)", m.mode === "grazing" ? `${m.perAdult} pro Erwachsenem, Kinder die Hälfte` : `${m.perAdult} pro Erwachsenem, Kinder die Hälfte: alle haben schon gegessen`],
    hearty: () => ["Sättigende Stücke (Spieße, Mini-Frikadellen), im Gesamtwert enthalten", "2 von 10"],
    cheese: (m) => m.mode === "meal" ? ["Käse für die Platte", "30 g pro Erwachsenem"] : ["Käse", "60 g pro Erwachsenem"],
    veg: (m) => m.mode === "meal" ? ["Gemüse (gegart)", "150 g pro Erwachsenem"] : ["Rohkost oder Obst", "90 g pro Erwachsenem"],
    bread: () => ["Brot oder Cracker", "oder eine Packung Cracker pro Baguette"],
    dip: () => ["Dips (Kräuterquark, Hummus)", "60 ml pro Erwachsenem"],
    starters: () => ["Fingerfood vor dem Essen", "5 pro Erwachsenem, weil noch gegessen wird"],
    protein: (m) => ["Fleisch oder Geflügel, roh, ohne Knochen", `200 g roh pro Erwachsenem (150 g gegart). Mit Knochen: ${m.f(m.boneIn)} kg`],
    starch: (m) => ["Reis oder Nudeln (roh)", `60 g roh pro Erwachsenem, oder ${m.f(m.potatoes)} kg Kartoffeln`],
    salad: () => ["Blattsalat", "1 Kopf für 6 Erwachsene"],
    rolls: () => ["Brötchen (oder 2 Scheiben Brot pro Person)", null],
    sweet: () => ["Süßes Fingerfood zusätzlich zum Kuchen", "2 pro Gast"],
    dessert: (m) => ["Portionen Nachtisch", m.cake],
    alcohol: (m) => ["Alkoholische Getränke", `${m.perAdult} pro Erwachsenem`],
    wine: () => ["nur als Wein", "1 Flasche für 2 Erwachsene bei je 2 Gläsern"],
    na: (m) => ["Alkoholfreie Getränke für Erwachsene", m.alcohol ? "mindestens 1 pro Person" : `${m.perAdult} pro Person, weil es keinen Alkohol gibt`],
    juice: () => ["Saft oder Limo für Kinder", "0,5 l pro Kind"],
    ice: () => ["Eiswürfel", "0,5 kg pro Gast, am Morgen gekauft"],
    coffee: () => ["Kaffee nach dem Essen", "1 Liter für 12 Erwachsene"],
    plates: () => ["Große Teller", null],
    small: (m) => m.mode === "meal" ? ["Kleine Teller (Vorspeise, Nachtisch)", null] : ["Kleine Teller", "2 fürs Fingerfood, 1 für den Kuchen"],
    cups: () => ["Becher", "3 pro Gast, weil jeder seinen verliert"],
    napkins: () => ["Servietten", "3 pro Gast"],
  },
  cake: (n) => {
    if (n <= 0) return "keiner";
    if (n <= 12) return "eine Torte (26-cm-Springform)";
    if (n <= 24) return "ein Blech Kuchen";
    return `${Math.ceil(n / 24)} Bleche Kuchen`;
  },
  aisles: {
    produce: "Obst und Gemüse", dairy: "Käse und Kühlregal", meat: "Fleischtheke", pantry: "Trockenware",
    appetizers: "Fingerfood", bakery: "Bäckerei", drinks: "Getränke", ice: "Eis (am Morgen)", paper: "Einweggeschirr",
  },
  shop: {
    bites: (q) => `${q} Stück herzhaftes Fingerfood`,
    starters: (q) => `${q} Stück Fingerfood vorweg`,
    cheese: (q) => `${q} kg Käse`,
    veg: (q, m) => (m.mode === "meal" ? `${q} kg Gemüse` : `${q} kg Rohkost oder Obst`),
    dip: (q) => `${q} l Dips`,
    bread: (q) => `${q} Baguettes oder Packungen Cracker`,
    protein: (q) => `${q} kg Fleisch oder Geflügel ohne Knochen`,
    starch: (q, m) => `${q} kg Reis oder Nudeln (oder ${m.f(m.potatoes)} kg Kartoffeln)`,
    salad: (q) => `${q} Köpfe Blattsalat`,
    rolls: (q) => `${q} Brötchen`,
    sweet: (q) => `${q} Stück süßes Fingerfood`,
    dessert: (q, m) => `${cap(m.cake)} oder ${q} Portionen Nachtisch`,
    alcohol: (q, m) => `${q} alkoholische Getränke${m.wine ? ` (nur Wein: ${m.wine} Flaschen)` : ""}`,
    na: (q) => `${q} alkoholfreie Getränke`,
    juice: (q) => `${q} l Saft für die Kinder`,
    coffee: (q) => `${q} l Kaffee`,
    ice: (q) => `${q} kg Eiswürfel`,
    plates: (q) => `${q} große Teller`,
    small: (q) => `${q} kleine Teller`,
    cups: (q) => `${q} Becher`,
    napkins: (q) => `${q} Servietten`,
  },
  view: {
    summary: (adults, kids, style, hours, T) => {
      const who = [`${adults} ${adults === 1 ? "Erwachsener" : "Erwachsene"}`];
      if (kids) who.push(`${kids} ${kids === 1 ? "Kind" : "Kinder"}`);
      return `${who.join(" und ")}, ${T.styles[style]}, ${T.form.hour(hours)}`;
    },
    buffer: (q) => `+${q} Puffer`,
    empty: "Trag Gäste ein, um die Liste zu sehen.",
    listFoot: "Die Mengen enthalten die 10 % Puffer, wo sie gelten. Runde auf Packungsgrößen auf, die du kaufen kannst.",
  },
};

export const FOOD_TEXT = { en, "pt-br": ptBr, fr, de };

export function foodText(locale = "en") {
  return FOOD_TEXT[locale] ?? en;
}

const cap = (s) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

/* ------------------------------------------------------------------ */
/* Metric result                                                       */
/* ------------------------------------------------------------------ */

const UNIT = {
  bites: "pieces", hearty: "pieces", starters: "pieces", sweet: "pieces",
  cheese: "kg", veg: "kg", protein: "kg", starch: "kg", ice: "kg",
  dip: "l", juice: "l", coffee: "l",
  bread: "baguettes", salad: "heads", rolls: "rolls", dessert: "servings",
  alcohol: "drinks", na: "drinks", wine: "bottles",
  plates: "plates", small: "plates", cups: "cups", napkins: "napkins",
};

/** Numbers behind one localized line: metric quantity, buffer, and note inputs. */
function measure(id, it, base) {
  const { adultEq, guests, mode, input } = base;
  const buffered = input.style !== "seated";
  const extraHours = Math.max(0, input.hours - 3);
  const kg = (g) => roundUpTo((adultEq * g) / 1000, 0.1);
  const buf = (q) => (buffered ? roundUpTo(q * METRIC.buffer, 0.1) : 0);
  switch (id) {
    case "cheese":
      return { qty: kg(mode === "meal" ? METRIC.cheeseGBeforeMeal : METRIC.cheeseG) };
    case "veg":
      return { qty: kg(mode === "meal" ? METRIC.vegCookedG : METRIC.vegG) };
    case "dip": {
      const l = (adultEq * METRIC.dipMl) / 1000;
      return { qty: roundUpTo(l, 0.1), extra: buf(l) };
    }
    case "protein": {
      const q = kg(METRIC.proteinRawG);
      return { qty: q, extra: buf(q), boneIn: kg(METRIC.boneInRawG) };
    }
    case "starch": {
      const q = kg(METRIC.starchDryG);
      return { qty: q, extra: buf(q), potatoes: roundUpTo((adultEq * METRIC.potatoesG) / 1000, 0.5) };
    }
    case "salad":
      return { qty: adultEq > 0 ? Math.max(1, Math.ceil(adultEq / METRIC.adultsPerLettuce - 1e-9)) : 0, extra: 0 };
    case "juice":
      return { qty: roundUpTo(input.kids * METRIC.juiceLPerKid, 0.5), extra: 0 };
    case "ice":
      return { qty: roundUpTo(guests * METRIC.iceKgPerGuest, 0.5), extra: 0 };
    case "coffee":
      return { qty: Math.ceil(input.adults / METRIC.adultsPerCoffeeLitre), extra: 0 };
    case "bites":
      return { perAdult: (mode === "grazing" ? RULES.bitesMeal : RULES.bitesAfternoon) + 2 * extraHours };
    case "alcohol":
      return { perAdult: RULES.alcoholicDrinksUpTo3h + extraHours };
    case "na":
      return { perAdult: input.alcohol ? 1 + extraHours : 2 + extraHours };
    default:
      return {};
  }
}

function groupTitle(g, base, T) {
  if (g.id === "bites") return base.mode === "grazing" ? T.groups.bitesMeal : T.groups.bites;
  if (g.id === "meal") return base.input.style === "seated" ? T.groups.seated : T.groups.buffet;
  return T.groups[g.id] ?? g.title;
}

/**
 * calculateFood in a locale. English returns portions.calculateFood as is.
 * Other locales: same shape (groups → items with id, label, qty, unit,
 * extra, note), metric quantities and local text. `unit` is already the
 * localized word; `fmt` with fmtFor(n, locale).
 */
export function calculateFoodFor(raw, locale = "en") {
  const base = calculateFood(raw);
  if (locale === "en" || !FOOD_TEXT[locale]) return base;
  const T = FOOD_TEXT[locale];
  const f = (n) => fmtFor(n, locale);
  const notes = [];
  if (base.input.style === "appetizers" && base.input.time === "meal") notes.push(T.notes.appetizersAtMeal);
  if (base.guests === 0) notes.push(T.notes.noGuests);

  const groups = base.groups.map((g) => ({
    id: g.id,
    title: groupTitle(g, base, T),
    items: g.items.map((it) => {
      const m = measure(it.id, it, base);
      const ctx = {
        ...m,
        f,
        mode: base.mode,
        alcohol: base.input.alcohol,
        cake: T.cake(base.guests),
      };
      const [label, note] = T.items[it.id](ctx);
      const qty = m.qty ?? it.qty;
      const extra = m.extra ?? it.extra ?? 0;
      const out = { id: it.id, label, qty, unit: T.units[UNIT[it.id]], extra };
      if (note) out.note = note;
      // Kept for the shopping list phrases.
      if (m.potatoes !== undefined) out.potatoes = m.potatoes;
      return out;
    }),
  }));
  return { ...base, notes, groups, locale };
}

const AISLE = {
  veg: "produce", salad: "produce",
  cheese: "dairy",
  protein: "meat",
  bites: "appetizers", hearty: "appetizers", starters: "appetizers", dip: "appetizers",
  starch: "pantry",
  bread: "bakery", rolls: "bakery", dessert: "bakery", sweet: "bakery",
  alcohol: "drinks", wine: "drinks", na: "drinks", juice: "drinks", coffee: "drinks",
  ice: "ice",
  plates: "paper", small: "paper", cups: "paper", napkins: "paper",
};
const AISLE_ORDER = ["produce", "dairy", "meat", "pantry", "appetizers", "bakery", "drinks", "ice", "paper"];

/** Store-ordered shopping list in a locale. English = portions.shoppingList. */
export function shoppingListFor(result, locale = "en") {
  if (locale === "en" || !FOOD_TEXT[locale]) return shoppingListEn(result);
  const T = FOOD_TEXT[locale];
  const f = (n) => fmtFor(n, locale);
  const all = result.groups.flatMap((g) => g.items);
  const wine = all.find((i) => i.id === "wine");
  const byAisle = new Map(AISLE_ORDER.map((a) => [a, []]));
  for (const it of all) {
    if (it.id === "hearty" || it.id === "wine") continue;
    if (!it.qty) continue;
    const q = f(it.qty + (it.extra || 0));
    const ctx = {
      f,
      mode: result.mode,
      potatoes: it.potatoes,
      wine: wine ? f(wine.qty) : null,
      cake: T.cake(result.guests),
    };
    byAisle.get(AISLE[it.id]).push(T.shop[it.id](q, ctx));
  }
  return [...byAisle.entries()]
    .filter(([, v]) => v.length)
    .map(([aisle, items]) => ({ aisle: T.aisles[aisle], items }));
}

/** "20 adultos, bufê, 3 horas". English = foodView's original line. */
export function summaryFor(r, locale = "en") {
  const T = foodText(locale);
  const { adults, kids, style, hours } = r.input;
  return T.view.summary(adults, kids, style, hours, T);
}

/** One item of a result by id. */
export const itemOf = (r, id) => r.groups.flatMap((g) => g.items).find((i) => i.id === id);

/**
 * Numbers for the translated pages' copy (quick answers, FAQ), from the same
 * engine as the tool: n adults, 3 hours, with alcohol. `graze` = appetizers
 * as the meal, `buffet` = buffet dinner without appetizers first. Meat and
 * starch include the 10% buffer.
 */
export function quickFacts(n, locale) {
  const g = calculateFoodFor({ adults: n, style: "heavy", hours: 3, alcohol: true }, locale);
  const b = calculateFoodFor({ adults: n, style: "buffet", hours: 3, alcohol: true, starters: false }, locale);
  const total = (r, id) => {
    const it = itemOf(r, id);
    return it ? it.qty + (it.extra || 0) : 0;
  };
  return {
    n,
    bites: itemOf(g, "bites").qty,
    cheese: itemOf(g, "cheese").qty,
    rawVeg: itemOf(g, "veg").qty,
    baguettes: itemOf(g, "bread").qty,
    meat: total(b, "protein"),
    starch: total(b, "starch"),
    potatoes: itemOf(b, "starch").potatoes,
    veg: itemOf(b, "veg").qty,
    lettuce: itemOf(b, "salad").qty,
    rolls: itemOf(b, "rolls").qty,
    cake: foodText(locale).cake(n),
    alcohol: itemOf(b, "alcohol").qty,
    wine: itemOf(b, "wine").qty,
    na: itemOf(b, "na").qty,
    ice: itemOf(b, "ice").qty,
  };
}
