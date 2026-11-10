/**
 * Invented example data (PRD 6.6 walkthrough, 10.5 worked trace). All URLs
 * use the reserved `.example` TLD so they are clearly fake and removable.
 */

export type Tier = "primary" | "strong" | "weak";

export type PageDef = {
  key: string;
  url: string;
  title: string;
  publisher: string;
  publishDate: string;
  language: string;
  tier: Tier;
  isPrimaryPublisher?: boolean;
  text: string;
};

const lines = (...xs: string[]) => xs.join("\n");

export const PAGES = {
  itm101: {
    key: "itm-101",
    url: "https://skyline-integrations.example/case-studies/tagus-regional-guard",
    title: "How Tagus Regional Guard trialled docked drones",
    publisher: "Skyline Integrations",
    publishDate: "2026-05-20",
    language: "en",
    tier: "strong",
    text: lines(
      "How Tagus Regional Guard trialled docked drones",
      "",
      "Skyline Integrations | Case study | 20 May 2026",
      "",
      "Tagus Regional Guard (GRT) patrols the river valley north of Lisbon, where a single incident can be forty minutes away by road. In May 2026, Tagus Regional Guard began a pilot of docked drones for first response, with Skyline Integrations as the integration partner.",
      "",
      "The pilot places drones in weatherproof docks at district command posts. When a call comes in, the dispatcher launches a drone from the nearest dock and the live video reaches the patrol before it arrives on scene. Skyline Integrations configured the docks, connected the video feed to the GRT control room and trained the first group of pilots.",
      "",
      "\"We wanted to know if a drone could be our first eyes on an incident,\" said Commander Maria Costa, who leads the GRT Drone Unit. \"After the first weeks, the answer is yes for most of our rural calls.\"",
      "",
      "The first flights went out on 14 May 2026. During the pilot, crews used the drones for missing person searches, traffic collisions on the regional roads and early checks on reported wildfires.",
      "",
      "Skyline Integrations will publish the full results after the pilot ends. Commander Maria Costa is also expected to present the first findings at the Iberian Emergency Tech Forum 2026 in Lisbon this November.",
      "",
      "About Skyline Integrations: a Portuguese systems integrator for public safety drone programmes, based in Lisbon.",
    ),
  },
  itm103: {
    key: "itm-103",
    url: "https://noticias-do-tejo.example/2026/05/guarda-regional-testa-drones",
    title: "Guarda Regional do Tejo testa drones em estações automáticas",
    publisher: "Notícias do Tejo",
    publishDate: "2026-05-22",
    language: "pt",
    tier: "strong",
    text: lines(
      "Guarda Regional do Tejo testa drones em estações automáticas",
      "",
      "Notícias do Tejo | 22 de maio de 2026",
      "",
      "A Guarda Regional do Tejo (GRT) iniciou em maio de 2026 um projeto-piloto de drones em estações automáticas para a primeira resposta. O projeto foi descrito num estudo de caso publicado pela Skyline Integrations, a empresa que instalou o sistema.",
      "",
      "Segundo o estudo, os drones ficam em estações protegidas nos postos de comando distritais. Quando chega uma ocorrência, o operador lança o drone mais próximo e o vídeo em direto chega à patrulha antes de esta chegar ao local.",
      "",
      "\"Queríamos saber se um drone podia ser os nossos primeiros olhos numa ocorrência\", afirmou a comandante Maria Costa, responsável pela Unidade de Drones da GRT. Os primeiros voos realizaram-se a 14 de maio de 2026.",
      "",
      "Durante o piloto, as equipas usaram os drones em buscas de pessoas desaparecidas, acidentes nas estradas regionais e verificações de incêndios florestais. A Skyline Integrations prevê publicar os resultados completos no final do projeto.",
      "",
      "Este artigo é uma tradução e adaptação do estudo de caso original.",
    ),
  },
  itm104: {
    key: "itm-104",
    url: "https://grt.example/en/press/2026-06-03-docked-drone-pilot",
    title: "GRT confirms docked drone pilot in Santarém district",
    publisher: "Tagus Regional Guard",
    publishDate: "2026-06-03",
    language: "en",
    tier: "primary",
    isPrimaryPublisher: true,
    text: lines(
      "GRT confirms docked drone pilot in Santarém district",
      "",
      "Press release | Tagus Regional Guard | 3 June 2026",
      "",
      "Tagus Regional Guard confirms that the Guard has been running a pilot of docked drones since 14 May 2026. The pilot is funded under the drone programme of the Ministério da Administração Interna and runs for three months.",
      "",
      "The Guard has installed three DJI Dock 2 stations at the Santarém district command. Each dock holds one drone that can launch on request from the regional control room and return to charge on its own. Pilots from the Guard's Drone Unit supervise every flight.",
      "",
      "The pilot is led by Commander Maria Costa, head of the Drone Unit. \"Our goal is simple: get eyes on an incident in minutes, not tens of minutes, and send the right patrol with the right equipment,\" said Commander Costa.",
      "",
      "The Guard thanks Skyline Integrations for installing the docks and training the first pilots. Results will be shared with the Ministry when the pilot ends in August 2026, together with a recommendation on whether to extend docked drones to other districts.",
      "",
      "Media contact: press office, Tagus Regional Guard.",
    ),
  },
  cascaisNews: {
    key: "itm-201",
    url: "https://jornal-da-costa.example/2026/07/bombeiros-cascais-drones",
    title: "Bombeiros de Cascais querem drones para incêndios",
    publisher: "Jornal da Costa",
    publishDate: "2026-07-03",
    language: "pt",
    tier: "strong",
    text: lines(
      "Bombeiros de Cascais querem drones para incêndios",
      "",
      "Jornal da Costa | 3 de julho de 2026",
      "",
      "Os Bombeiros Voluntários de Cascais pretendem adquirir drones com estação automática para apoiar o combate a incêndios florestais na serra de Sintra. A intenção foi apresentada pelo comandante da corporação numa reunião com a câmara municipal, no dia 2 de julho.",
      "",
      "Segundo o comandante, os drones permitiriam confirmar alertas de incêndio em poucos minutos, sobretudo à noite e em zonas de difícil acesso. A corporação já usa dois drones manuais, operados por bombeiros com formação específica, mas cada voo exige uma equipa no terreno.",
      "",
      "A câmara municipal ainda não decidiu se vai financiar o projeto. Os bombeiros esperam uma resposta até ao final do ano e admitem candidatar-se a fundos europeus caso o financiamento municipal não avance.",
      "",
      "A corporação conta com cerca de 120 bombeiros voluntários e responde a mais de três mil ocorrências por ano.",
    ),
  },
  cascaisBlog: {
    key: "itm-202",
    url: "https://drone-watch-blog.example/posts/cascais-firefighters-drones",
    title: "Are Cascais firefighters really buying drones?",
    publisher: "Drone Watch (blog)",
    publishDate: "2026-07-10",
    language: "en",
    tier: "weak",
    text: lines(
      "Are Cascais firefighters really buying drones?",
      "",
      "Drone Watch | Blog | 10 July 2026",
      "",
      "Local papers ran the story last week: Bombeiros Voluntários de Cascais want docked drones for wildfire alerts. We asked around, and the picture is less clear.",
      "",
      "A volunteer we spoke to at the station said the Cascais volunteer firefighters have no plans to buy docked drones this year, and that the idea came up only as a wish list item in a meeting with the council. Budgets are tight, and the corps is still paying for a new tanker truck.",
      "",
      "That does not mean it will never happen. The corps already flies two manual drones, and European funds for wildfire prevention are open until spring. But for now, we would treat the headlines as an ambition rather than a purchase.",
      "",
      "We will update this post if the council or the corps publishes anything official. As always, this blog reflects our own reading of public information and conversations, not an official statement.",
    ),
  },
  musterstadt: {
    key: "itm-301",
    url: "https://stadtanzeiger-musterstadt.example/2026/08/polizei-drohnen-pilot",
    title: "Polizei Musterstadt testet Drohnen als Ersthelfer",
    publisher: "Stadtanzeiger Musterstadt",
    publishDate: "2026-08-12",
    language: "de",
    tier: "strong",
    text: lines(
      "Polizei Musterstadt testet Drohnen als Ersthelfer",
      "",
      "Stadtanzeiger Musterstadt | 12. August 2026",
      "",
      "Die Polizei Musterstadt testet seit August 2026 Drohnen als Ersthelfer bei Notrufen. Im Rahmen eines sechsmonatigen Pilotprojekts startet eine Drohne vom Dach des Polizeipräsidiums, sobald ein passender Notruf eingeht, und überträgt Live-Bilder in die Leitstelle.",
      "",
      "Nach Angaben eines Sprechers soll die Drohne vor allem bei Verkehrsunfällen, vermissten Personen und Bränden helfen, die Lage schneller einzuschätzen. Die Streifenwagen erhalten die Bilder direkt auf ihre Tablets.",
      "",
      "Der Datenschutzbeauftragte der Stadt wurde vor Beginn des Projekts eingebunden. Die Drohne filmt nur während eines Einsatzes, und die Aufnahmen werden nach 30 Tagen gelöscht, sofern sie nicht als Beweismittel benötigt werden.",
      "",
      "Über eine Ausweitung will die Stadt nach Ende des Pilotprojekts im Februar 2027 entscheiden. Eine offizielle Mitteilung der Polizei lag bis Redaktionsschluss nicht vor.",
    ),
  },
  lakeview: {
    key: "itm-401",
    url: "https://lakeviewcounty.example/sheriff/news/drone-as-first-responder",
    title: "Sheriff's Office launches Drone as First Responder program",
    publisher: "Lakeview County Sheriff's Office",
    publishDate: "2026-09-08",
    language: "en",
    tier: "primary",
    isPrimaryPublisher: true,
    text: lines(
      "Sheriff's Office launches Drone as First Responder program",
      "",
      "Lakeview County Sheriff's Office | News release | September 8, 2026",
      "",
      "The Lakeview County Sheriff's Office today launched its Drone as First Responder program. Deputies now have two Skydio Dock stations in service, one at the north precinct and one at the county fairgrounds, covering most of the unincorporated county.",
      "",
      "When a 911 call comes in, a dispatcher can send a drone to the address in under two minutes. The drone streams live video to dispatch and to responding deputies, helping them decide what resources to send and how to approach the scene safely.",
      "",
      "\"This program gives our deputies information before they arrive,\" said the Sheriff. \"It makes our community and our deputies safer.\"",
      "",
      "The program was approved by the County Board of Supervisors in June after a public comment period. Flights follow the Sheriff's Office drone policy, which is available on the county website, and flight logs will be published every month.",
      "",
      "Residents with questions can contact the Sheriff's Office public information officer.",
    ),
  },
  villanueva: {
    key: "itm-501",
    url: "https://villanueva.example/actualidad/policia-local-drones",
    title: "La Policía Local de Villanueva tendrá drones en 2027",
    publisher: "Ayuntamiento de Villanueva",
    publishDate: "2026-09-15",
    language: "es",
    tier: "primary",
    isPrimaryPublisher: true,
    text: lines(
      "La Policía Local de Villanueva tendrá drones en 2027",
      "",
      "Ayuntamiento de Villanueva | Actualidad | 15 de septiembre de 2026",
      "",
      "El Ayuntamiento de Villanueva tiene previsto incorporar drones a la Policía Local en 2027. El pleno municipal aprobó ayer, por unanimidad, iniciar los trámites para un programa de drones de primera respuesta que dará apoyo a las patrullas en emergencias, eventos multitudinarios y búsqueda de personas desaparecidas.",
      "",
      "La concejala de Seguridad Ciudadana explicó que el proyecto se incluirá en los presupuestos municipales del próximo año. Antes de la compra, la Policía Local estudiará las opciones del mercado y formará a un primer grupo de agentes como pilotos certificados.",
      "",
      "El Ayuntamiento informará a los vecinos sobre el uso de los drones y publicará las normas de vuelo y de protección de datos antes de que el servicio entre en funcionamiento.",
      "",
      "Para más información, los vecinos pueden dirigirse a la oficina de atención ciudadana.",
    ),
  },
} satisfies Record<string, PageDef>;

export type PageKey = keyof typeof PAGES;

export const EVENT = {
  seriesName: "Iberian Emergency Tech Forum",
  website: "https://iberian-emergency-tech.example",
  editionLabel: "2026",
  editionUrl: "https://iberian-emergency-tech.example/2026",
} as const;
