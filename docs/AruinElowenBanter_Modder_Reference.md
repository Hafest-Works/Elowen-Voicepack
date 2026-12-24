# Elowen & Aruin: Cousin Banter (`AruinElowenBanter.esp`) — Modder Reference

Open Source: *"Take what you need, build something greater."*
You are free to dissect, expand, translate, or add new location/mod banter scenes on top of `AruinElowenBanter.esp`.

## 1. Plugin & ESL Architecture
- **Plugin:** `AruinElowenBanter.esp`
- **Header & Format:** **HEDR `1.71`** ESL-flagged plugin (4,095 extended ESL record cap; requires **Backported Extended ESL Support / BEES** on Skyrim 1.5.97; native on Skyrim 1.6.1130+).
- **Compacted FormID Range:** `00000032` – `00000A5F` (2,656 total records; **do NOT re-compact** if preserving existing `.fuz` audio—append new records at `0x000A60+`).
- **Masters:** `Skyrim.esm`, `Update.esm`, `Dawnguard.esm`, `HearthFires.esm`, `Dragonborn.esm`, `ElowenFollower.esp`, `AruinFollower.esp` *(zero edits to either base follower `.esp`)*.
- **`.fuz` FormID Mask:** `$00000FFF` (ESL 12-bit mask).
- **Voice Folders (2,607 `.fuz` files total):**
  - `Sound\Voice\AruinElowenBanter.esp\AruinVoiceType\` (1,314 files)
  - `Sound\Voice\AruinElowenBanter.esp\ElowenVoiceType\` (1,293 files)
- **Optional German Localization ESL:**
  - `AruinElowenBanter_DE.esp` (HEDR 1.71 ESL, 0 plugin slots, 2,612 audited strings, 2,608 overrides, 0 `NPC_`/`SCEN` overrides, 0 SSEEdit errors across 2,642 records; requires BEES on Skyrim 1.5.97; all English `.fuz` voices stay untouched)

## 2. Quests & Papyrus Scripts
| Quest EditorID | Priority | Attached Script (on `PlayerAlias`) | Purpose |
| :--- | ---: | :--- | :--- |
| `AEBanter_ReunionQuest` | 65 | `AEBanter_ReunionTriggerScript.pex` | Bidirectional reunion discovery with polling + `Is3DLoaded()`/`IsPlaying()` verification (Elowen city rumor -> `AruinRescueQuest` Stage 10; Aruin -> College Stage 20 objective; mid-save road fallback) |
| `AruinElowenBanterQuest` | 58 | `AEBanter_LocationTriggerScript.pex` | Hooks `OnCellLoad()` + `OnLocationChange()` for 1,061 location scenes; drives 120-exchange non-repeating swap-remove idle grab-bag |

## 3. Global Variables (`AruinElowenBanter.esp`)
| Global EditorID | Values / Purpose |
| :--- | :--- |
| `AEBanter_ReunionState` | `0` = Not reunited · `1` = Elowen gave city rumor lead · `2` = Aruin gave College lead · `3` = Reunited (gates all location & idle banter) |
| `AEBanter_IdleID` | Selected idle exchange index (`1`–`120`) written by `AEBanter_LocationTriggerScript` before starting an idle scene |

## 4. Scene & Topic Map (10 Scenes · 34 Topics · 2,607 Voiced Responses)
### Location Banter (2,299 lines across 1,061 unique targets; Say Once per location)
- **`AEBanter_Scene_AruinLeads`** -> `AEBanter_AL1` (593 Aruin) -> `AEBanter_AL2` (593 Elowen) -> `AEBanter_AL3` (92 Aruin)
- **`AEBanter_Scene_ElowenLeads`** -> `AEBanter_EL1` (468 Elowen) -> `AEBanter_EL2` (468 Aruin) -> `AEBanter_EL3` (85 Elowen)
- *PNAM Priority Order:* `INTERIOR_CELL` (`GetInCell`) -> `MONUMENT_LANDMARK` -> `CITY_TOWN` -> `DUNGEON_CAMP` / `LOCATION_OTHER` -> `HOLD` -> Fallbacks.

### Normal Idle Grab-Bag (120 exchanges / 280 lines; non-repeating swap-remove array)
- **`AEBanter_Scene_Idle_AruinLeads`** -> `AEBanter_Idle_AL1` (60) -> `AEBanter_Idle_AL2` (60) -> `AEBanter_Idle_AL3` (27)
- **`AEBanter_Scene_Idle_ElowenLeads`** -> `AEBanter_Idle_EL1` (60) -> `AEBanter_Idle_EL2` (60) -> `AEBanter_Idle_EL3` (13)
- *Context Gating (Phase 1 only):* `EXTERIOR_ONLY`, `NIGHT_EXTERIOR`, `INN_ONLY`, `DUNGEON_ONLY`.

### Reunion Quest (7 beats · 28 voiced responses; 14 Elowen / 14 Aruin)
- **`AEBanter_Scene_ElowenCityLead`** -> `AEBanter_LeadEA_P1..P4` (4 Elowen lines; triggers in `LocTypeCity` at `ElowenAffinity >= 10`)
- **`AEBanter_Scene_CageSpot`** -> `AEBanter_CageSpot_P1..P2` (2 Elowen lines inside `AruinSlaverHideout`)
- **`AEBanter_Scene_RescueReunion`** -> `AEBanter_RescueReu_P1..P4` (4 phases; PNAM-layered `ElowenRomanceStage >= 2` variants on P2 & P4)
- **`AEBanter_Scene_AruinLead`** -> `AEBanter_LeadAE_P1..P4` (4 Aruin lines; sets Stage 20 objective to `ElowenAlias`)
- **`AEBanter_Scene_CollegeReunion`** -> `AEBanter_CollegeReu_P1..P4` (4 phases; PNAM-layered `AruinRomanceStage >= 2` variants on P2 & P4)
- **`AEBanter_Scene_RoadReunion`** -> `AEBanter_RoadReu_P1..P3` (3 lines; mid-save fallback when both followers are already active)
- **`AEBanter_ReunionFollowup`** (TalkHub branch) -> 1 Elowen line + 1 two-response Aruin check-in (`00000A5F_1` & `_2`), gated on both `ElowenFollowState == 1` and `AruinFollowState == 1`.

## 5. Key xEdit & Engine Rules for Patching/Remixing
1. **`.fuz` Filename Truncation Rule:** Truncate ONLY when `len(QuestID) + len(TopicID) > 25` -> `Quest[:10]_Topic[:15]_FORMID_RespNum.fuz`. When `<= 25`, keep the full prefix. Mask FormID with `$00000FFF` (ESL) or `$00FFFFFF` (non-ESL).
2. **Skyrim SE `PNAM` Head Rule:** Always write an explicit `PNAM = 00000000` subrecord on the logical head INFO of every multi-INFO topic (missing `PNAM` on an appended INFO causes Skyrim SE to push it to the bottom).
3. **xEdit `.pas` `SCEN` Dialogue Action Path:** In SSEEdit 4.1.5+, scene topic links live at `Dialogue\DATA` (not bare `DATA`), and written FormIDs in `CTDA` / `PNAM` must be converted via `LoadOrderFormIDtoFileFormID()` so master indices never swap.
4. **Pure-String ESL Local FormIDs:** On `0xFE` light plugins, extract the 3-hex-digit local offset (`00000xxx`) via string slicing in JvInterpreter to avoid 32-bit signed integer overflow when exporting/injecting translation CSVs.
5. **Always Regenerate `.seq`:** After adding or editing Start Game Enabled quests or dialogue topics, run SSEEdit **Other -> Create SEQ File** and include `Seq\AruinElowenBanter.seq`.
