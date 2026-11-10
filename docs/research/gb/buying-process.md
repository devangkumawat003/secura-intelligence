# How a UK public-safety body buys a drone or a dock (process map)

United Kingdom · 6 Nov 2026 · Builds on `country-map.md` (sections C, D, E). Every line cites a page saved in the app. The ids are `source_item` ids (first 8 characters); open one with `./scripts/research/sweep.sh show GB <full id>`. ⚠ marks a line that still needs a second source or the full document. Money is GBP. Under the Procurement Act 2023 the thresholds **include VAT**; the older PCR 2015 figures, the Scottish 2014 Act and the NI control limits are **excluding VAT**, as each line says. The money bands are also in `thresholds.json` (31 bands, each with its quote), and the layer 6 check found every quote on its page. How to watch each route: `buying-tracks.md` (same route numbers).

Saved searches: `gb-b-law` (Procurement Act sections, commencement), `gb-b-guidance` (Cabinet Office guidance, PPNs), `gb-b-frameworks` (central buyers and frameworks), `gb-b-devolved` (Scotland, Wales, Northern Ireland), `gb-b-local` (police, fire and council internal rules), plus the Phase 0 sources `p0-a-*`.

Main saved law texts:
- Procurement Act 2023: s.2 contracting authority `939e74ca`, s.7 defence and security `c3af825a`, s.87 below-threshold notices `62d90e6c`, s.88 `4d6d14c8`.
- Schedule 1: as amended from 1 Jan 2026 `beef4f97`; as at go-live on 24 Feb 2025 `17f62983`.
- Commencement: S.I. 2024/716 `264f73ba`, amended by S.I. 2024/959 `3ffdd584` ("for “28th October 2024” substitute “24th February 2025”").
- Guidance: PPN 023 "2026 Threshold amounts" `a48a715f`; thresholds guidance `ef7ffb4d`; below-threshold guidance `3e73447b`; defence and security guidance `beeaed3e`.
- Scotland: PCSR 2015 reg. 5 `80c8c5cc`; gov.scot thresholds `610d1285`.
- Wales: thresholds guidance `7f3918f2`.
- Northern Ireland: PPN 04/21 FAQ `e7d06c2d`.

## The organisations in one picture

```
UK GOVERNMENT (rules, money, national buyers)
  Cabinet Office ── Procurement Act 2023, PPNs, Find a Tender and Contracts Finder
  Home Office ── police grant (Police Main Grant), NPCC Drones Programme money (over £11m)  d00d0f15, b07dd815
  Government Commercial Agency (CCS joined it on 1 Apr 2026) ── "over 100 commercial agreements"  4066be2b
  BlueLight Commercial ── police commercial body; white paper of 26 Jan 2026 plans a national police service with commercial included  81bca6df, 87ca498f
  NFCC Procurement Hub ── fire sector buying (£518m a year, categories incl. Ops Equipment)  1ece6425
  MCA (HM Coastguard), Border Force, HMPPS, NHS ambulance trusts ── central government authorities (lower thresholds)
        │
POLICE (England and Wales)
  PCC / mayor ── sets the budget and precept, signs contracts; chief constable signs within the scheme of delegation  7eac1b86, 97a33fb7
  NPCC Drones Programme ── runs DFR nationally; the Met buys the docks for it  b50d597d
        │
FIRE ── fire and rescue authority (combined fire authority, county council, PFCC or mayor)  4d0f04e6, 4ae9a751
COUNCILS ── county, unitary, metropolitan and London councils; contract procedure rules  0ceb237f
FRAMEWORK OWNERS any body may call off from ── YPO (DPS 1148), KCS (Y23046 Lot 4), ESPO, GCA  63564b65, dd69a2e3, f24b1e1b
DEVOLVED ── Scotland (own law: SPA, SFRS, SAS, councils), Wales (Act + Welsh rules), Northern Ireland (Act + NI control limits)
```

## Who decides, step by step
Country map section C gives the full chain. In short:
1. **Need:** the force drone unit or control room; nationally, the NPCC Drones Programme ("The BVLOS Pathway Programme") `7502c98f`.
2. **Approval:** a business case or procurement approval document. West Yorkshire Fire uses "A PAD (Procurement Approval Document)" `4ae9a751`. Police use their own papers, not named ⚠.
3. **Budget:** the PCC sets the budget and precept (PCC council tax increase "more than £15.00 greater" counts as excessive for 2026-27) `4d0f04e6`. Home Office grants for DFR come through the NPCC programme `d00d0f15`, `77cc4c1c`.
4. **Who signs:** Dorset: up to £500,000 the Chief Constable's CFO, £500,000 to £1m the Chief Constable, over £1m the PCC `7eac1b86`. Derbyshire: "Tenders need not be invited for contracts estimated to have a value of £25,000 or less" `b6137ba6`.
5. **Publication:** Find a Tender (the central digital platform) for notices under the Act since 24 Feb 2025; Contracts Finder for older notices; Public Contracts Scotland; Sell2Wales `d29e8d6e`; eTendersNI `e7d06c2d`.

## Money bands (from `thresholds.json`)

| Band | Amount | VAT | Rule | In force | Page |
| --- | --- | --- | --- | --- | --- |
| Below-threshold notice, central government authority | £12,000 | incl. | Act s.87(4)(a)(i) | 24 Feb 2025 | `62d90e6c` |
| Below-threshold notice, other contracting authorities (police, fire, councils) | £30,000 | incl. | Act s.87(4)(b) | 24 Feb 2025 | `3e73447b` |
| Below-threshold notice, devolved Welsh authorities | £30,000 | incl. | Act s.87; Procurement (Wales) Regs 2024 reg. 47(3) | 24 Feb 2025 | `7f3918f2` |
| Full Act regime, goods and services, central government | £135,018 | incl. | Sch. 1 row 11 (S.I. 2025/1200) | 1 Jan 2026 (before: £139,688) | `a48a715f` |
| Full Act regime, goods and services, sub-central | £207,720 | incl. | Sch. 1 row 12 | 1 Jan 2026 (before: £214,904) | `a48a715f`, `beef4f97` |
| Utilities goods and services (ports, airports) | £415,440 | incl. | Sch. 1 row 6 | 1 Jan 2026 (before: £429,809) | `a48a715f` |
| Defence and security goods and services | £415,440 | incl. | Sch. 1 row 3; s.7 | 1 Jan 2026 (before: £429,809) | `a48a715f` |
| Light touch contracts | £663,540 | incl. | Sch. 1 row 8 | not changed in 2026 | `a48a715f` |
| Works | £5,193,000 | incl. | Sch. 1 row 10 | 1 Jan 2026 (before: £5,372,609) | `a48a715f` |
| Pipeline notice | £100,000,000 | incl. | Act s.93 | 24 Feb 2025 | `3e73447b` |
| Scotland PCSR 2015, central government | £135,018 | incl. | PCSR reg. 5(1)(b) (S.S.I. 2025/299) | 1 Jan 2026 | `80c8c5cc` |
| Scotland PCSR 2015, other bodies (SPA, SFRS, councils) | £207,720 | incl. | PCSR reg. 5(1)(c) | 1 Jan 2026 | `610d1285` |
| Scotland 2014 Act, goods and services | £50,000 | excl. | Procurement Reform (Scotland) Act 2014 s.3 | unchanged since 2014 | `610d1285` |
| Scotland 2014 Act, works | £2,000,000 | excl. | 2014 Act s.3 | unchanged since 2014 | `610d1285` |
| Scotland utilities | £415,440 | incl. | Utilities Contracts (Scotland) Regs 2016 | 1 Jan 2026 | `610d1285` |
| Northern Ireland, quotations | £10,000 | excl. | NI PPN 04/21 (policy) | 6 Mar 2025 | `e7d06c2d` |
| Northern Ireland, eTendersNI competition | £50,000 | excl. | NI PPN 04/21 | 6 Mar 2025 | `e7d06c2d` |
| Police internal: Derbyshire, tender | above £25,000 (three quotes from £5,000) | not stated | Derbyshire CSOs 5.10.1 | Apr 2026 version | `b6137ba6` |
| Police internal: Dorset, award of contracts | PCC above £1m | not stated | Dorset scheme of delegation | Sep 2025 | `7eac1b86` |
| Fire internal: West Yorkshire FRA countersignature | £75,000 | not stated | WYFRA CPR 15 | Feb 2025 | `4ae9a751` |
| Welsh council internal: Carmarthenshire quotations | £30,000 | not stated | Carmarthenshire CPR v6 8.1 | 2025 | `0ceb237f` |

Notes:
- **VAT:** "threshold estimate includes VAT" (Act s.3, s.123; thresholds guidance) `ef7ffb4d`. PCR 2015 figures were exclusive of VAT `1550bd52`.
- **Before the Act:** PCR 2015 thresholds from 1 Jan 2024 were £139,688 central and £214,904 others `1550bd52`. The Act started at the same amounts, now including VAT `17f62983`.
- **Northern Ireland:** the Act's below-threshold notice duty does not apply to NI authorities, except reserved or devolved ones as stated `3e73447b`.

## Classic sectors: state buyers and other buyers
- **Central government authorities** (Home Office, MCA, HMPPS, Border Force, NHS trusts incl. ambulance trusts) have the lower bands: £12,000 notice, £135,018 full regime `62d90e6c`, `a48a715f`.
- **Sub-central** (PCCs, police forces, fire authorities, councils, combined authorities): £30,000 notice, £207,720 full regime `3e73447b`, `a48a715f`.
- **Who counts as a contracting authority (s.2):** public authorities "funded wholly or mainly out of public funds", or subject to public oversight `939e74ca`. The RNLI's Charity Commission record: total income £286.70m (FY 2025), donations and legacies £255.50m, "£4,869,639 from 38 government contract(s)" `1f9362ee`. So the RNLI is not mainly publicly funded and, on our reading, not a contracting authority. Mountain rescue and lowland rescue charities are not checked ⚠.

## Utilities (ports and airports)
Privately owned ports and airports (Heathrow, ABP, Peel Ports…) are utilities only when they hold special or exclusive rights; then the utilities band of £415,440 incl. VAT applies `a48a715f`. Which UK ports and airports are covered utilities is not checked ⚠. Trust ports (Dover Harbour Board, Port of London Authority, Belfast Harbour Commissioners) are public bodies ⚠.

## Defence and security
- The Act covers defence and security contracts (s.7) `c3af825a`. The Defence and Security Public Contract Regulations 2011 are repealed for new procurements (Schedule 11 para. 4; saving for procurements started before, S.I. 2024/716 reg. 3) `beeaed3e`.
- The guidance says a civil product bought for military use can fall under s.7(1)(g) (para. 15) `beeaed3e`. A drone bought for the MOD Police or the service police may therefore be a defence and security contract (band £415,440 incl. VAT) ⚠ our reading.
- The national security exemption is in Schedule 2 para. 25 `beeaed3e`.
- Police drones are not defence contracts unless the buyer says so ⚠.

## Frameworks and central buyers, and who may call off
| Framework | Owner | Who may call off | Drone or dock use | Page |
| --- | --- | --- | --- | --- |
| Drones and Associated Services DPS 1148 (Lot 1 supply of drones, Lot 2 drone services) | YPO | "designed to meet the needs of all public sector organisations"; Customer Access Agreement | Met NPCC DFR docks (Colena), WMFS, Leicestershire Police | `63564b65`, `bff49f37`, `b50d597d` |
| Drone and Drone Services (1356), new tender Oct 2026 | YPO | ⚠ not read yet (Find a Tender ocds-h6vhtk-06df58) | successor to DPS 1148 ⚠ | not saved ⚠ |
| Y23046 Emergency Response, Rescue Equipment and Associated Services, Lot 4 Drones and Thermal Imaging | KCS (Kent County Council) | "All public bodies will have access"; to 30 June 2027 | BTP Project Falcon DJI Dock 3 call-off (iRed) | `dd69a2e3`, `47d42175`, `f3f1a85f` |
| Commercial agreements | Government Commercial Agency (formerly CCS) | central government and the wider public sector | no drone agreement seen ⚠ | `4066be2b` |
| Frameworks | ESPO | public sector | no drone framework seen | `f24b1e1b` |
| Police national buying | BlueLight Commercial | police forces | managed service for unmanned aircraft (Schiebel) on Contracts Finder ⚠ (see `official-records.md`) | `81bca6df` |
| Fire national buying | NFCC Procurement Hub | fire and rescue services | Ops Equipment category; no drone framework seen ⚠ | `1ece6425` |

A call-off from a framework or a DPS still gets a contract details notice when above the notice band (the Met and BTP call-offs are on Contracts Finder) `b50d597d`, `f3f1a85f`.

## Small purchases and internal rules
- Below £30,000 incl. VAT, a sub-central body has no notice duty `3e73447b`. Its own rules still apply:
  - Derbyshire police: three quotes from £5,000, tender above £25,000 `b6137ba6`.
  - Carmarthenshire council: up to £10,000 value for money, £10,000 to £30,000 three quotations `0ceb237f`.
  - Suffolk and Norfolk bought drones for £69,793 including VAT, "Purchased in accordance with CSOs" `c765832b`.
- The Scottish Police Authority has "Standing Orders Relating to Contracts"; the saved page gives no £ figures ⚠ `27d7f31b`.
- Direct award below threshold happens: a Home Office unit bought drones "Below threshold - without competition" `1f8c75e9`.

## Scotland, Wales, Northern Ireland
- **Scotland** keeps its own law: PCSR 2015 and the Procurement Reform (Scotland) Act 2014. PCSR thresholds follow the UK ones from 1 Jan 2026 `80c8c5cc`, `610d1285`. The 2014 Act's £50,000 goods band is "unchanged from the levels set in 2014"; a consultation on raising it ran in Oct 2025 `80e9d574`. Notices go on Public Contracts Scotland.
- **Wales:** the Act applies, with Welsh rules (Procurement (Wales) Regulations 2024) and Sell2Wales `7f3918f2`, `d29e8d6e`.
- **Northern Ireland:** the Act applies. Control limits under NI PPN 04/21 apply from 6 Mar 2025: up to £10,000 two prices; £10,000 to £50,000 written quotations; above £50,000 a competition on eTendersNI, usually through a Centre of Procurement Expertise `e7d06c2d`.

## Changes in the last 24 months
| Date | Change | Page |
| --- | --- | --- |
| 1 Jan 2024 | PCR 2015 thresholds: £139,688 central, £214,904 others (excl. VAT) | `1550bd52` |
| 24 Feb 2025 | Procurement Act 2023 in force (go-live moved from 28 Oct 2024 by S.I. 2024/959); thresholds now incl. VAT | `264f73ba`, `3ffdd584`, `17f62983` |
| 6 Mar 2025 | NI control limits (PPN 04/21) | `e7d06c2d` |
| Oct 2025 | Scottish consultation on the 2014 Act thresholds | `80e9d574` |
| 1 Jan 2026 | New thresholds: £135,018 central, £207,720 sub-central, £415,440 utilities and defence, £5,193,000 works (S.I. 2025/1200; Wales S.I. 2025/1296) | `a48a715f`, `beef4f97` |
| 26 Jan 2026 | Police white paper: "We are wasting money by procuring technology and equipment 43 different ways"; PCCs abolished in 2028 | `87ca498f`, `f9b1f3a3` |
| 1 Apr 2026 | Crown Commercial Service joins the Government Commercial Agency | `4066be2b` |
| Oct 2026 | YPO tenders a new "Drone and Drone Services (1356)" framework ⚠ | not saved ⚠ |

## Gaps ⚠
- MOPAC (Met) signing limits: london.gov.uk is behind a bot check.
- Police signing limits are sampled from two forces only (Dorset, Derbyshire).
- Which ports and airports are covered utilities.
- Mountain and lowland rescue charities as buyers.
- YPO 1356 lots and buyers.
- BlueLight Commercial framework list.
- KCS Y23046 lot per supplier.
- Scottish Police Authority £ limits.
