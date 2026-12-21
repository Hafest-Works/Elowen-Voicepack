# Hafest-Works Skyrim SE Followers — Complete Modder Reference

Combined open-source technical reference for **ElowenFollower.esp**, **AruinFollower.esp**, and **AruinElowenBanter.esp**.

---

# Elowen Follower (`ElowenFollower.esp`) — Modder Reference

Open Source: *"Take what you need, build something greater."*
You are free to dissect, patch, translate, or build add-ons on top of `ElowenFollower.esp`. Third-party visual assets remain under their original authors' permissions.

## 1. Plugin & Asset Identity
- **Plugin:** `ElowenFollower.esp` (standard ESP; non-ESL -> `.fuz` FormID mask `$00FFFFFF`)
- **Base Actor (`NPC_`):** `00ElowenFollower` (`xx005900`)
- **Placed Actor Ref (`ACHR`):** `xx00FB03` (College of Winterhold — The Arcanaeum)
- **VoiceType:** `ElowenVoiceType` (`xx00FB08`)
- **Voice Folder:** `Sound\Voice\ElowenFollower.esp\ElowenVoiceType\`
- **FaceGen Files:** `00005900.nif` / `00005900.dds` *(Tip: keep read-only so Creation Kit auto-FaceGen never overwrites her custom RaceMenu sculpt)*
- **Optional ESL Patches:**
  - `Elowen_SexLab.esp` (SexLab bridge; zero master dependency on `ElowenFollower.esp`)
  - `ElowenFollower_Patch_HammetDungeon01.esp`
  - `ElowenFollower_Patch_Maelstrom.esp`
  - `ElowenFollower_Patch_Vominheim.esp`

## 2. Core Quests & Priorities
| Quest EditorID | Local FormID | Priority | Purpose & Scripts |
| :--- | :--- | ---: | :--- |
| `ElowenFollowerQuest` | — | 70 | Core standalone follower commands & AI state |
| `ElowenQuestAwareness` | `xx01F7B2` | 65 | 22-quest commentary (14 Main Quest + 8 College) on `ElowenQAIdle` (`TIF_ElowenQA_Set`) |
| `ElowenRomance` | — | 62 | Romance 0–4 & Stage 3+ Heat Cycle (`ElowenRomanceController`, `ElowenHeatCycleScript`) |
| `ElowenCore` | `xx01002F` | 60 | `ElowenHello` & `ElowenGoodbye` (gated on `ElowenFollowState == 1`, 1.0h cooldown) |
| `ElowenTalkHub` | `xx01A63D` | 60 | `ElowenTalkBackstory`, `ElowenTalkBanter`, `ElowenTalkQuest`, `ElowenTalkExit` |
| `ElowenRadiantQuest` | `xx00FB09` | 50 | `ElowenRadiantIdle` (2,201 vanilla location & radiant lines) |

## 3. Global Variables (`ElowenFollower.esp`)
Use `xx` as the active load-order prefix of `ElowenFollower.esp` (or `ElowenFollower.esp|0x......` in MCM Helper / SKSE `GetFormFromFile`).

| Global EditorID | Local FormID | Default | Values / Notes |
| :--- | :--- | :--- | :--- |
| `ElowenFollowState` | `xx015158` | `0` | `0` = Dismissed, `1` = Following, `2` = Waiting |
| `ElowenAffinity` | *(lookup by EDID)* | `0` | Friendship score; `>= 35.0` auto-unlocks Stage 1 (Spark) |
| `ElowenRomanceStage` | `xx01A63C` | `0` | `0` Friends, `1` Spark, `2` Courting, `3` Engaged, `4` Married |
| `ElowenRomanceLockedOut` | *(lookup by EDID)* | `0` | `0` = Open, `1` = Permanently locked out |
| `ElowenLastCommentID` | `xx01F7B1` | `0` | Handoff ID from `ElowenQAIdle` to `ElowenTalkQuest` follow-up |
| `ElowenIdleChance` | `xx01F907` | `100` | Solo radiant/location chatter probability (`0`–`100`, MCM-wired) |
| `ElowenQAEnabled` | `xx01F908` | `1` | Quest commentary toggle (`0` = Off, `1` = On, MCM-wired) |
| `ElowenHeatActive` | `xx01F909` | `0` | `1` while Stage 3+ Heat Cycle is active |
| `ElowenHeatNextDay` | `xx01F90A` | `0` | Next scheduled heat cycle in-game day (`GameDaysPassed`) |
| `ElowenHeatEnabled` | `xx01F90B` | `1` | Heat cycle master toggle (`0` = Off, `1` = On, MCM-wired) |
| `ElowenHeatCooldownDays` | `xx01F90C` | `6` | Days between heat cycles (MCM-wired) |
| `ElowenHeatDurationDays` | `xx01F90D` | `2` | Active duration of each heat cycle in days (MCM-wired) |
| `ElowenHeatForceFTB` | `xx01F90E` | `0` | `1` = Force Fade-to-Black even when `Elowen_SexLab.esp` is installed |

## 4. Romance, Vows & SKSE ModEvent Hooks
- **Self-Contained Marriage:** Stage 4 vows (`TIF_ElowenRom_Marry`) add Elowen to vanilla `PlayerMarriedFaction` (`000C6472`) and set Relationship Rank to `4` without editing `RelationshipMarriage` or Temple of Mara.
- **Stage 3+ Heat Cycle Topics:** Linked under `ElowenRomRoot` -> `ElowenRomHeat` (`xx024A0F`), `ElowenRomHeatAccept` (`xx024A10`, End Fragment `TIF_ElowenRom_HeatScene`), `ElowenRomHeatDecline` (`xx024A11`).
- **ModEvents (Zero-Master Bridge Pattern):**
  - Outbound from `ElowenHeatCycleScript`: `"Elowen_StartHeatScene"` (listen for this in any custom SexLab/OStim/animation bridge plugin).
  - Return event to `ElowenHeatCycleScript`: `"Elowen_EndHeatScene"` (resets active flag and schedules next cooldown).
  - *Tip:* Use an ESL-safe plugin check (`Game.GetModByName()` AND `Game.GetLightModByName()`) when detecting bridge plugins in FE slots.

## 5. Voice Generation Specs (Matching Elowen's Voice)
- **ElevenLabs Public Voice:** `"Elowen"` (Voice ID: `3bMMFnv44fDwVPsFtKwZ`)
- **Model & Format:** `eleven_v4_turbo`, `pcm_24000` (24 kHz 16-bit mono WAV)
- **Voice Settings:** `stability: 0.45`, `similarity_boost: 0.75`, `style: 0.35` *(for loud/exclamatory lines, `stability: 0.50`, `style: 0.20` prevents top-end breakup)*
- **Mastering & Packing:** `-2.5 dB` high-shelf @ `5.5 kHz`, `-19.5 dBFS` active-speech RMS, `-3.5 dBFS` soft-knee ceiling -> `xwmaencode.exe -b 48000` + `LipGenerator.exe` (16 kHz mono WAV, `[tags]` stripped) -> FUZE v1 `.fuz`.

---

# Aruin Follower (`AruinFollower.esp`) — Modder Reference

Open Source: *"Take what you need, build something greater."*
You are free to dissect, patch, translate, or build add-ons on top of `AruinFollower.esp`. Third-party visual assets remain under their original authors' permissions.

## 1. Plugin & Asset Identity
- **Plugin:** `AruinFollower.esp` (standard ESP; non-ESL -> `.fuz` FormID mask `$00FFFFFF`)
- **Base Actor (`NPC_`):** `00AruinFollower` (`xx000807`)
- **VoiceType:** `AruinVoiceType`
- **Voice Folder:** `Sound\Voice\AruinFollower.esp\AruinVoiceType\` (483 `.fuz` lines)
- **FaceGen & Body Match:** `00000807.nif` / `00000807.dds` · `QNAM` Skin Lighting RGB `(255, 244, 226)` · Weight `100` · Head Part `00KLH_MaleHeadHighElf` (+ bundled `.tri` morphs). *Keep `00000807.nif` read-only and ensure all `BSDynamicTriShape` names match `PNAM` head parts 1:1 if resculpting.*
- **Default Home:** `WindhelmCandlehearthHallLocation` (Candlehearth Hall, Windhelm)
- **Summon Power:** `AruinSummonPower` (`xx00AC1F`, Voice slot) / `AruinSummonEffect` (`xx00AC1E`)
- **Optional ESL Bridge:** `Aruin_SexLab.esp` (zero master dependency on `AruinFollower.esp`)

## 2. Core Quests & AI Package Stack
| Quest EditorID | Local FormID | Purpose & Key Scripts |
| :--- | :--- | :--- |
| `AruinFollowerController` | — | Main standalone controller (`AruinUtilityScript`), aliases `AruinAlias` & `AruinHomeLoc`, 10 voiced commands |
| `AruinRescueQuest` | — | Slaver hideout rescue (`Stage 10` = lead active, `Stage 40` = rescued & auto-recruited via `TIF__0400AC2F`) |
| `AruinTalkHub` | — | `AruinTalkRoot` (gated `AruinFollowState >= 1`); `AruinTalkKids`/`CheckIn` (0+), `Campfire` (20+), `Family` (50+) |
| `AruinRadiantQuest` | — | 84 radiant/combat lines + `AruinRadCombatToNormal` (`xx0269D6`) + PNAM-layered caring variants |
| `AruinLocationQuest` | `xx026913` | `AruinLocIdleTopic` (`xx026914`) — 120 standalone city & interior lines across 27 priority tiers + caring variants |
| `AruinQuestAwareness` | — | 22 quests (14 Main Quest + 8 Civil War; 176 paired lines; `TIF_AruinQA_Set` / `TIF_AruinQA_Reset`) |
| `AruinRomanceQuest` | — | `AruinRomanceScript`, `AruinRomBranch` / `AruinRomRoot` (Stages 0–4 + Stage 3+ Heat Cycle) |

**5-Tier Base Actor AI Package Stack (Top-to-Bottom Priority):**
1. `AruinCageHoldPackage` (highest priority during rescue)
2. `AruinRelaxPackage` (`AruinRelaxGlobal == 1`)
3. `AruinWaitPackage` (`AruinFollowState == 2`)
4. `AruinFollowPackage` (`AruinFollowState == 1`)
5. `AruinHomeSandboxPackage` (applied dynamically via `AruinAlias` -> `AruinHomeLoc`)

## 3. Global Variables (`AruinFollower.esp`)
| Global EditorID | Local FormID | Default | Values / Notes |
| :--- | :--- | :--- | :--- |
| `AruinFollowState` | `xx02098D` | `0` | `0` = Dismissed, `1` = Following, `2` = Waiting |
| `AruinRelaxGlobal` | *(lookup by EDID)* | `0` | `0` = Normal following, `1` = Relaxing/sandboxing |
| `AruinAffinity` | `xx000801` | `0` | `0`–`100` scale (`20` Friend, `50` Confidant/Spark, `70` Courting, `85` Engaged, `95` Married) |
| `AruinAffinityNextTalk` | *(lookup by EDID)* | `0` | 6-hour conversation gain cooldown timestamp |
| `AruinRomanceStage` | `xx0267A5` | `0` | `0` Friends, `1` Spark, `2` Courting, `3` Engaged, `4` Married |
| `AruinRomanceLockedOut` | `xx0267A6` | `0` | `0` = Open, `1` = Permanently locked out |
| `AruinLastCommentID` | `xx0267A7` | `0` | Handoff ID from `AruinQAIdleTopic` to follow-up topic |
| `AruinHeatActive` | *(lookup by EDID)* | `0` | `1` while Stage 3+ Heat Cycle is active |
| `AruinHeatNextDay` | *(lookup by EDID)* | `0` | Next scheduled heat cycle in-game day |
| `AruinRadChance` | `xx0269DD` | `100` | Radiant & combat chatter probability (`0`–`100`, MCM-wired) |
| `AruinLocChance` | `xx0269DE` | `100` | City & interior commentary probability (`0`–`100`, MCM-wired) |
| `AruinQAEnabled` | `xx0269DF` | `1` | Quest commentary toggle (`0` = Off, `1` = On, MCM-wired) |
| `AruinHeatEnabled` | `xx0269E0` | `1` | Heat cycle toggle (`0` = Off, `1` = On, MCM-ready) |
| `AruinHeatCooldownDays` | `xx0269E1` | `6` | Days between heat cycles (MCM-ready) |
| `AruinHeatDurationDays` | `xx0269E2` | `2` | Active duration of each heat cycle in days (MCM-ready) |
| `AruinHeatForceFTB` | `xx0269E3` | `0` | `1` = Force Fade-to-Black over SexLab (MCM-ready) |

## 4. Public Papyrus API (`AruinUtilityScript` on `AruinFollowerController`)
Cast `(AruinFollowerController as AruinUtilityScript)` from external quests or fragments:
- `Recruit()` — Sets `AruinFollowState = 1`, teammate flag, relationship rank `>= 1`, grants `AruinSummonPower`, calls `EvaluatePackage()`.
- `Dismiss()` — Sets `AruinFollowState = 0`, clears waiting/relax/teammate flags, calls `EvaluatePackage()`.
- `SetWait(bool abWait)` — Toggles `AruinFollowState` (`2` vs `1`) and `WaitingForPlayer` AV.
- `SetRelaxState(bool abRelax)` — Toggles `AruinRelaxGlobal` (`1` vs `0`).
- `OpenTrade()` / `StartFavor()` / `GrantSummonPower()`
- `SetHomeHere()` / `ResetHome()` — Forces `AruinHomeLoc` to player's current location or resets to `DefaultHomeLoc` (Candlehearth Hall).

## 5. Romance, Vows & SKSE ModEvent Hooks
- **Self-Contained Marriage:** Stage 4 vows add Aruin to vanilla `PlayerMarriedFaction` (`000C6472`) + Relationship Rank `4`.
- **PNAM-Layered Caring Variants:** 42 lines (Stages 1–4) prepended above Stage 0 across 7 topics (`AruinRadHello`, `AruinRadGoodbye`, `AruinRadBleedOut`, `AruinRadIdle`, `AruinLocIdleTopic`, `AruinTalkCheckIn`, `AruinRadCombatToNormal`) using explicit `PNAM = 00000000` on every logical topic head and per-tier `Random End = 1`.
- **ModEvents (Zero-Master Bridge Pattern):**
  - Outbound: `"Aruin_StartHeatScene"` (listened to by `Aruin_SexLab.esp` / `Aruin_SexLabBridge.pex`)
  - Return: `"Aruin_EndHeatScene"`

## 6. Voice & Audio Pipeline Specs
- **Model & Format:** ElevenLabs `eleven_v4_turbo`, `pcm_24000` (`stability: 0.50–0.52`, `similarity_boost: 0.75`, `style: 0.20–0.25`)
- **Mastering & Packing:** `-2.5 dB` high-shelf @ `5.5 kHz`, `-19.5 dBFS` active RMS, `-3.5 dBFS` soft-knee ceiling -> `xwmaencode.exe -b 48000` + `LipGenerator.exe` (16 kHz mono WAV) -> FUZE v1 `.fuz`.

---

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

## 2. Quests & Papyrus Scripts
| Quest EditorID | Priority | Attached Script (on `PlayerAlias`) | Purpose |
| :--- | ---: | :--- | :--- |
| `AEBanter_ReunionQuest` | 65 | `AEBanter_ReunionTriggerScript.pex` | Bidirectional reunion discovery (Elowen city rumor -> `AruinRescueQuest` Stage 10; Aruin -> College Stage 20 objective; mid-save road fallback) |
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
4. **Always Regenerate `.seq`:** After adding or editing Start Game Enabled quests or dialogue topics, run SSEEdit **Other -> Create SEQ File** and include `Seq\AruinElowenBanter.seq`.
