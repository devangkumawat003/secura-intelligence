import { describe, expect, it } from "vitest";
import { deriveLevel, levelFromLadder, levelFromTitle, normaliseTitle, SENIORITY_LEVELS, type LadderStepInput } from "./level";

describe("SENIORITY_LEVELS matches the employment.seniority_level CHECK", () => {
  it("lists the five levels in order", () => {
    expect(SENIORITY_LEVELS).toEqual(["agency_head", "command_staff", "unit_lead", "operator", "civilian"]);
  });
});

describe("levelFromTitle: title patterns in any language (FR-CHAMP-7)", () => {
  it.each([
    // en
    ["Commander Maria Costa, Drone Unit", "command_staff", "commander"],
    ["Chief of Police", "agency_head", "chief"],
    ["Police Commissioner", "agency_head", "commissioner"],
    ["Deputy Chief, Operations", "command_staff", "deputy chief"],
    ["Assistant Commissioner", "command_staff", "assistant commissioner"],
    ["Superintendent", "command_staff", "superintendent"],
    ["Captain, Real-Time Crime Center", "unit_lead", "captain"],
    ["Head of Aviation Unit", "unit_lead", "head of"],
    ["UAS Program Manager", "unit_lead", "manager"],
    ["Sergeant", "operator", "sergeant"],
    ["Drone Pilot", "operator", "pilot"],
    ["Police Officer", "operator", "officer"],
    ["Sheriff's Deputy", "operator", "sheriff's deputy"],
    ["Deputy Sheriff", "operator", "deputy sheriff"],
    // pt
    ["Comandante-Geral da GNR", "agency_head", "comandante-geral"],
    ["Comandante da Unidade Especial de Polícia", "command_staff", "comandante"],
    ["Inspector-Chefe", "command_staff", "inspector-chefe"],
    ["Diretor Nacional Adjunto", "command_staff", "diretor"],
    ["Chefe de Divisão de Operações", "unit_lead", "chefe de divisão"],
    ["Capitão", "unit_lead", "capitão"],
    ["Agente Principal", "operator", "agente"],
    ["Piloto de drones", "operator", "piloto"],
    // es
    ["Jefe de Policía Local", "agency_head", "jefe"],
    ["Jefe de Sección de Drones", "unit_lead", "jefe de sección"],
    ["Capitán", "unit_lead", "capitán"],
    ["Coronel de la Guardia Civil", "command_staff", "coronel"],
    ["Director General de la Policía", "agency_head", "director-general"],
    // fr
    ["Directeur général de la Gendarmerie", "agency_head", "directeur général"],
    ["Colonel, commandant de groupement", "command_staff", "commandant"],
    ["Capitaine", "unit_lead", "capitaine"],
    ["Télépilote de drone", "operator", "télépilote"],
    // de
    ["Kommandeur der Bereitschaftspolizei", "agency_head", "kommandeur"],
    ["Polizeipräsident", "agency_head", "polizeipräsident"],
    ["Leiter der Drohneneinheit", "unit_lead", "leiter"],
    // nl
    ["Korpschef", "agency_head", "korpschef"],
    ["Teamleider drones", "unit_lead", "teamleider"],
    ["Luitenant", "unit_lead", "luitenant"],
    // civilian staff, before the operator words they contain
    ["Crime Analyst", "civilian", "analyst"],
    ["Procurement Officer", "civilian", "procurement"],
    ["IT Technician", "civilian", "it"],
    ["Public Information Officer", "civilian", "public information officer"],
    ["Communications Officer", "civilian", "communications"],
    ["System Administrator", "civilian", "administrator"],
    ["Analista de informações", "civilian", "analista"],
    ["Técnico de Informática", "civilian", "informática"],
    ["Responsable des achats", "civilian", "achats"],
    ["Porte-parole de la police", "civilian", "porte-parole"],
    ["Sachbearbeiterin Beschaffung", "civilian", "beschaffung"],
    ["Woordvoerder politie", "civilian", "woordvoerder"],
    // a manager of a civilian function is still a unit lead
    ["Procurement Manager", "unit_lead", "manager"],
    // whole words only, case and accents ignored
    ["CHIEF", "agency_head", "chief"],
    ["Mischief Analyst", "civilian", "analyst"],
  ] as const)("%s → %s", (title, level, matched) => {
    expect(levelFromTitle(title)).toEqual({ level, matched });
  });

  it.each([["Erster Polizeihauptkommissar"], ["Agentur für Digitales"], ["Mischief"], [""], [null], [undefined]])(
    "%s → no level",
    (title) => {
      expect(levelFromTitle(title)).toBeNull();
    },
  );
});

describe("normaliseTitle", () => {
  it.each([
    ["Inspector-Chefe", "inspector chefe"],
    ["Polizeipräsident", "polizeiprasident"],
    ["  Chef d'unité  ", "chef d unite"],
  ])("%s → %s", (input, expected) => {
    expect(normaliseTitle(input)).toBe(expected);
  });
});

const PT_GNR: LadderStepInput[] = [
  { id: "s1", rankTitle: "Tenente-General", rankTitleEn: "Lieutenant General", aliases: ["Comandante-Geral"], level: "agency_head" },
  { id: "s2", rankTitle: "Major-General", rankTitleEn: "Major General", aliases: [], level: "command_staff" },
  { id: "s3", rankTitle: "Coronel", rankTitleEn: "Colonel", aliases: [], level: "command_staff" },
  { id: "s4", rankTitle: "Tenente", rankTitleEn: "Lieutenant", aliases: [], level: "unit_lead" },
  { id: "s5", rankTitle: "Guarda", rankTitleEn: "Guard", aliases: ["Guarda Principal"], level: "operator" },
];

describe("levelFromLadder: whole-phrase match against a rank list", () => {
  it.each([
    ["native title, accents and case ignored", null, "TENENTE-GENERAL Rui Silva", "agency_head", "s1"],
    ["English title", "Lieutenant General, GNR", null, "agency_head", "s1"],
    ["alias", "Comandante-Geral da GNR", null, "agency_head", "s1"],
    ["longest phrase wins: Tenente-General beats Tenente", null, "Tenente General", "agency_head", "s1"],
    ["plain Tenente", null, "Tenente da UEP", "unit_lead", "s4"],
    ["Lieutenant alone is unit lead", "Lieutenant", null, "unit_lead", "s4"],
    ["alias longer than title", null, "Guarda Principal", "operator", "s5"],
    ["English title or native title", "Drone pilot", "Coronel", "command_staff", "s3"],
  ] as const)("%s", (_label, title, native, level, stepId) => {
    expect(levelFromLadder(title, native, PT_GNR)).toMatchObject({ level, stepId });
  });

  it.each([
    ["no matching rank", "Drone pilot", null],
    ["part of a word does not count", "Guardian", null],
    ["no titles", null, null],
    ["blank titles", "  ", ""],
  ] as const)("%s → null", (_label, title, native) => {
    expect(levelFromLadder(title, native, PT_GNR)).toBeNull();
  });

  it("an empty ladder matches nothing", () => {
    expect(levelFromLadder("Coronel", null, [])).toBeNull();
  });

  it("on a tie the rank listed first wins", () => {
    const steps: LadderStepInput[] = [
      { id: "a", rankTitle: "Chefe", rankTitleEn: null, aliases: [], level: "unit_lead" },
      { id: "b", rankTitle: "Chefe", rankTitleEn: null, aliases: [], level: "operator" },
    ];
    expect(levelFromLadder("Chefe", null, steps)).toMatchObject({ stepId: "a" });
  });
});

describe("deriveLevel: rank list first, then title patterns, else unknown", () => {
  it.each([
    ["rank list wins over a title pattern", "Colonel", null, PT_GNR, { level: "command_staff", source: "ladder", stepId: "s3" }],
    ["rank list on the native title", "Head of drones", "Tenente", PT_GNR, { level: "unit_lead", source: "ladder", stepId: "s4" }],
    ["no rank matches → title pattern", "Drone pilot", null, PT_GNR, { level: "operator", source: "title_pattern", stepId: null }],
    ["no rank list → title pattern", "Chief of Police", null, null, { level: "agency_head", source: "title_pattern", stepId: null }],
    ["native title pattern when English has none", "Unknown role", "Capitão", [], { level: "unit_lead", source: "title_pattern", stepId: null }],
  ] as const)("%s", (_label, title, titleNative, ladderSteps, expected) => {
    expect(deriveLevel({ title, titleNative, ladderSteps })).toMatchObject(expected);
  });

  it("nothing matches → null", () => {
    expect(deriveLevel({ title: "Volunteer", titleNative: null, ladderSteps: PT_GNR })).toBeNull();
  });
});
