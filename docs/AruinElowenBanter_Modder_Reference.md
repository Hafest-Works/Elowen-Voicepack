# Elowen & Aruin: Cousin Banter (`AruinElowenBanter.esp`) — Modder Reference (v1.2)

Open Source: *"Take what you need, build something greater."*
You are free to dissect, expand, translate, or add new location/mod banter scenes on top of `AruinElowenBanter.esp`.

## 1. Plugin & ESL Architecture
- **Plugin:** `AruinElowenBanter.esp`
- **Header & Format:** **HEDR `1.71`** ESL-flagged plugin (**2,694 / 4,095** extended ESL record cap; requires **Backported Extended ESL Support / BEES** on Skyrim 1.5.97; native on Skyrim 1.6.1130+).
- **Locked Base FormID Range:** `00000032` – `00000A5F` (v1.0/v1.1 base) + `00000A60+` (v1.2 Oswin, Family & Speech Coordinator). **Do NOT re-compact** if preserving existing `.fuz` audio — always append new records at the end.
- **Masters:** `Skyrim.esm`, `Update.esm`, `Dawnguard.esm`, `HearthFires.esm`, `Dragonborn.esm`, `ElowenFollower.esp` (v1.6.2+ / v1.7), `AruinFollower.esp` (v1.3+).
- **`.fuz` FormID Mask:** `$00000FFF` (ESL 12-bit mask).
- **Voice Folders (2,622 `.fuz` files total):**
  - `Sound\Voice\AruinElowenBanter.esp\AruinVoiceType\` (**1,323** files)
  - `Sound\Voice\AruinElowenBanter.esp\ElowenVoiceType\` (**1,299** files)
- **Optional German Localization ESL:**
  - `AruinElowenBanter_DE.esp` (HEDR 1.71 ESL, 0 plugin slots, **2,629** audited strings, 0 `NPC_`/`SCEN` overrides, 0 SSEEdit errors; requires BEES on Skyrim 1.5.97; English `.fuz` voices stay untouched)

## 2. Quests & Papyrus Scripts
| Quest EditorID | Priority | Key Scripts | Purpose |
| :--- | ---: | :--- | :--- |
| `AEBanter_ReunionQuest` | 65 | `AEBanter_ReunionTriggerScript.pex` | 3-path reunion discovery with polling + `Is3DLoaded()`/`IsPlaying()` verification |
| `AEBanter_SpeechCoordQuest` | 60 | `AEBanter_SpeechCoordScript.pex`, `AEBanter_SpeechMonitorEffect.pex`, `AEBanter_SpeechPlayerAliasScript.pex` | **v1.2 8-Second Cross-Mod Speech Coordinator:** hidden `AEBanter_IsTalkingAb` / `AEBanter_IsTalkingMGEF` (`Subject.IsTalking == 1`, `Hide in UI`) on Aruin, Elowen & Player; drives `AruinVoiceQuiet` & `ElowenVoiceQuiet` with an 8.0s cousin buffer, 4.0s player SPVS buffer, 35s failsafe & 0% idle polling + 6 synchronous C++ `IsTalking == 0` QDC overrides (0 ESL slots) |
| `AruinElowenBanterQuest` | 58 | `AEBanter_LocationTriggerScript.pex` | Hooks `OnCellLoad()` + `OnLocationChange()` for 1,061 location scenes; drives 120-exchange non-repeating swap-remove idle grab-bag |
| `AEBanter_OswinQuest` | 58 | `AEBanter_OswinControllerScript.pex`, `AEBanter_OswinPlayerAliasScript.pex` | **v1.2 Oswin Crossover:** once-only 3-line teasing exchange (calibrated via Rule 10 `@WAV` timings) firing at Oswin's reunion or first outdoor meeting with Elowen |
| `AEBanter_FamilyQuest` | 58 | `AEBanter_FamilyControllerScript.pex`, `AEBanter_FamilyPlayerAliasScript.pex` | **v1.2 4-Branch Marriage-Aware Family Banter:** 12 voiced lines (4 three-line exchanges) adapting to Aruin-only, Elowen-only, dual-married, and platonic setups around adopted kids & Hearthfire homes |

## 3. Global Variables & ModEvents (`AruinElowenBanter.esp`)
| Global / ModEvent | Values / Purpose |
| :--- | :--- |
| `AEBanter_ReunionState` | `0` = Not reunited · `1` = Elowen gave city rumor lead · `2` = Aruin gave College lead · `3` = Reunited (gates location & idle banter) |
| `AEBanter_IdleID` | Selected idle exchange index (`1`–`120`) written by `AEBanter_LocationTriggerScript` |
| `AEBanter_OswinBanterDone` | `0` = Ready · `1` = Oswin teasing crossover completed |
| `AEBanter_FamilyBanterDone` | `0` = Ready · `1` = 4-branch Family crossover completed |
| `AEBanter_MuteSolo` / `AEBanter_UnmuteSolo` | Optional SKSE ModEvents listened to by `AEBanter_SpeechCoordScript` so external banter scenes can temporarily hold both cousins' solo idle chatter and release into the 8s buffer cleanly |

## 4. Scene & Topic Map (2,622 Voiced Responses)
- **Location Banter (2,299 lines across 1,061 unique targets; Say Once):** `AEBanter_Scene_AruinLeads` (`AEBanter_AL1/2/3`) & `AEBanter_Scene_ElowenLeads` (`AEBanter_EL1/2/3`).
- **Normal Idle Grab-Bag (120 exchanges / 280 lines; non-repeating swap-remove):** `AEBanter_Scene_Idle_AruinLeads` & `AEBanter_Scene_Idle_ElowenLeads`.
- **Reunion Quest (7 beats · 28 voiced responses):** City Lead, Cage Spot, Rescue Reunion, Aruin Lead, College Reunion, Road Reunion, and `AEBanter_ReunionFollowup`.
- **v1.2 Oswin & 4-Branch Family Crossovers (15 voiced responses):** `AEBanter_OswinQuest` (3 lines) + `AEBanter_FamilyQuest` (12 lines across 4 branches).

## 5. Key xEdit & Engine Rules for Patching/Remixing
1. **`.fuz` Filename Truncation Rule:** Truncate ONLY when `len(QuestID) + len(TopicID) > 25` -> `Quest[:10]_Topic[:15]_FORMID_RespNum.fuz`. When `<= 25`, keep the full prefix. Mask FormID with `$00000FFF` (ESL) or `$00FFFFFF` (non-ESL).
2. **Papyrus Multi-Speaker Timing (`Actor.Say()`):** Vanilla `Actor.psc` does NOT have `IsTalking()` (it is a dialogue/spell condition `CTDA` only). Calibrate scripted `Utility.Wait()` pauses from real synthesized WAV durations (`actual_wav_sec + 0.55s`) via `@WAV` anchors, or use a hidden Constant-Effect Ability conditioned on `Subject.IsTalking == 1` (`AEBanter_IsTalkingAb`) for reactive state detection.
3. **Skyrim SE `PNAM` Head Rule:** Always write an explicit `PNAM = 00000000` subrecord on the logical head INFO of every multi-INFO topic.
4. **Pure-String ESL Local FormIDs:** On `0xFE` light plugins, extract the 3-hex-digit local offset (`00000xxx`) via string slicing in JvInterpreter to avoid 32-bit signed integer overflow.
5. **Always Regenerate `.seq`:** After adding or editing Start Game Enabled quests or dialogue topics, run SSEEdit **Other -> Create SEQ File** and include `Seq\AruinElowenBanter.seq`.
