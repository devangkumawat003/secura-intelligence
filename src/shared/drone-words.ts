/**
 * Words that mean drone / UAV / unmanned aircraft, per language (native words from saved pages and block H of each
 * docs/research/<cc>/country-map.md, owner-approved; principle 7: never machine-translated). Shared by the page word
 * sort (collectors, keywords.ts: where each language's words came from is noted there) and the Auto-accept stage guard
 * (extraction, rules/stage-guard.ts: a stage fact is accepted automatically only when its own words name a drone).
 * Moved here from collectors/rules/keywords.ts on 19 Nov 2026 (remediation plan Phase 7) so both read one list.
 * Extended only by a person.
 */
export const DRONE_WORDS = {
  en: ["drone", "drones", "UAV", "UAS", "unmanned aircraft", "unmanned aerial", "uncrewed aircraft", "uncrewed aerial", "RPAS"],
  no: ["drone", "droner", "dronene", "dronar", "dronepilot"],
  da: ["drone", "droner", "dronen", "dronerne", "droneberedskab", "fjernpilot", "ubemandede luftfartøjer", "statsluftfartøjer"],
  sv: ["drönare", "drönaren", "UAV", "drönarna", "polisdrönare", "obemannade luftfartyg"],
  de: ["Drohne", "Drohnen", "UAV", "unbemannte", "Multikopter", "Fernpilot"],
  nl: ["drone", "drones", "onbemand", "RPAS", "op afstand bestuurde"],
  fr: ["drone", "drones", "aéronef sans pilote", "aéronefs sans équipage", "télépilote", "télépiloté", "télé-pilote", "aéronefs non habités"],
  es: ["dron", "drones", "UAV", "no tripulado", "no tripuladas", "RPAS"],
  ca: ["drons", "dron", "aeronaus no tripulades", "aeronaus pilotades per control remot", "equip de drons"],
  pt: ["drone", "drones", "UAV", "não tripulado", "não tripulada", "aeronaves não pilotadas", "RPAS", "VANT"],
  it: ["drone", "droni", "UAV", "a pilotaggio remoto", "SAPR", "aeromobile senza equipaggio"],
  pl: ["dron", "drony", "bezzałogowy", "drona", "dronów", "bezzałogowe", "bezzałogowiec", "BSP", "dronowej", "dronowych"],
  fi: ["drooni", "droonit", "miehittämätön", "droonin", "drooneja", "miehittämättömien", "lennokki", "lennokkeja", "kuvauskopteri", "RPAS"],
  cs: ["dron", "drony", "dronů", "bezpilotní", "dronová", "dronové"],
  sk: ["dron", "drony", "dronov", "dronu", "bezpilotné lietadlo", "bezpilotný", "bezpilotných", "bezpilotné prostriedky"],
  sl: ["dron", "droni", "dronov", "brezpilotni letalnik", "brezpilotnih letalnikov", "brezpilotni zrakoplov", "brezpilotne zrakoplove", "brezpilotnih zrakoplovov", "pilot na daljavo"],
  hu: ["drón", "drónok", "drónt", "drónnal", "pilóta nélküli légijármű", "pilóta nélküli állami légijármű", "pilóta nélküli légi jármű", "drónpilóta", "drónflotta"],
  hr: ["dron", "dronovi", "dronova", "bespilotna letjelica", "bespilotne letjelice", "bespilotni zrakoplov", "bespilotnog zrakoplova", "udaljeni pilot", "dronove", "bespilotnih letjelica", "bespilotnu letjelicu", "zrakoplov na daljinsko upravljanje", "bespilotni vazduhoplov", "bespilotnih vazduhoplova"],
  is: ["dróni", "dróna", "drónar", "drónum", "lögregludróna", "lögregludrónar", "flugdróna", "flugdrónum", "drónaflug", "ómannað loftfar", "ómannaðra loftfara", "mannlaust loftfar", "fjarflugmaður"],
  et: ["droon", "droonid", "drooni", "droonide", "mehitamata õhusõiduk", "kaugpiloot"],
  lv: ["drons", "droni", "dronu", "dronus", "bezpilota gaisa kuģis", "bezpilota lidaparāts", "bezpilota lidaparātu", "tālvadības pilots"],
  lt: ["dronas", "dronai", "dronų", "dronais", "bepilotis orlaivis", "bepiločiai orlaiviai", "bepiločių orlaivių", "nepilotuojami orlaiviai"],
  ro: ["dronă", "dronele", "dronei", "aeronave fără pilot la bord", "sistem de aeronavă fără pilot la bord", "vehicule aeriene fără echipaj uman la bord", "dispozitive de zbor fără pilot"],
  bg: ["дрон", "дронове", "дрона", "безпилотен летателен апарат", "безпилотни летателни апарата", "безпилотна летателна система", "безпилотни летателни системи", "БЛС", "безпилотно въздухоплавателно средство", "безпилотни въздухоплавателни средства", "БВС", "дистанционно управляващ пилот"],
  el: ["ΣμηΕΑ", "μη επανδρωμένα αεροσκάφη", "μη επανδρωμένων εναέριων οχημάτων", "ΜΗ ΣΤΕΛΕΧΩΜΕΝΩΝ ΜΕΣΩΝ", "πολυκόπτερο", "ΜΕΑ", "ΣΜΕΑ", "Σ.Μ.Ε.Α", "τετρακόπτερο"],
  tr: ["dron", "dronlar", "insansız hava aracı", "İHA", "insansız hava araçları", "Pilotsuz hava araçları"],
  sq: ["dron", "dronë", "dronët", "dronëve", "droni", "drona", "avion pa pilot", "pa pilot", "avionëve pa pilot", "sistemit ajror pa pilot", "mjeteve ajrore pa pilot"],
  mk: ["дрон", "дронови", "дронот", "беспилотни воздухоплови", "воздухоплов без екипаж", "воздухоплови без екипаж", "УАС", "беспилотен воздухопловен систем"],
  sr: ["dron", "dronovi", "dronova", "dronove", "bespilotne letelice", "bespilotnih letelica", "bespilotni vazduhoplov", "беспилотни ваздухоплов", "sistem bespilotnog vazduhoplova", "daljinski pilot", "kvadkopter", "dronovima"],
  uk: ["дрон", "дрони", "БпЛА", "БПЛА", "квадрокоптер", "безпілотні літальні апарати", "дрона", "дронів", "квадрокоптери", "безпілотне повітряне судно", "безпілотні системи"],
} as const satisfies Record<string, readonly string[]>;

export type DroneWordLanguage = keyof typeof DRONE_WORDS;

