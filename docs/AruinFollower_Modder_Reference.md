# Aruin Follower (`AruinFollower.esp`) — Modder Reference (v1.3)

Open Source: *"Take what you need, build something greater."*
You are free to dissect, patch, translate, or build add-ons on top of `AruinFollower.esp`. Third-party visual assets remain under their original authors' permissions.

## 1. Plugin & Asset Identity
- **Plugin:** `AruinFollower.esp` (standard ESP; non-ESL -> `.fuz` FormID mask `$00FFFFFF`, 3,788 records)
- **Base Actor (`NPC_`):** `00AruinFollower` (`xx000807`) · Placed Ref (`ACHR`): `xx00AC1D`
- **VoiceType:** `AruinVoiceType` (`xx000800`, ElevenLabs Voice ID: `A48Y4xFQ2YpCgXhLXguK`)
- **Voice Folder:** `Sound\Voice\AruinFollower.esp\AruinVoiceType\` (**2,796** standalone `.fuz` lines: 483 base + 224 Tender Moments + 1,300 v1.2 "Threads of the North" + 789 v1.3 Cozy/Oswin/Care/Bond/Wave-1 Names)
- **Custom SFX:** `Sound\FX\AruinFollower\aruin_oswin_whistle.wav` (Oswin horse-call whistle)
- **Class & Combat Style:** `AruinTankClass` (`xx000805`: Heavy Armor 3, Block 3, One-Handed 2, Restoration 2, Two-Handed 1, Archery 1 | HP 3, SP 2, MP 1 | Bleedout 0.10) · `AruinVanguardCombatStyle` (`xx026AE8`: Offensive 0.72, Defensive 0.90, Group 0.85, Melee 2.40, Magic 0.85, Bash Power Attack 2.00, Fallback 0.10, Dueling off)
- **FaceGen, Body Match & Slot 31 Wig Hair Parts:** `00000807.nif` / `00000807.dds` · `QNAM` Skin Lighting RGB `(255, 244, 226)` · Weight `100` · Head Part `00KLH_MaleHeadHighElf` (+ bundled `.tri` morphs) · Standalone Hair HDPT `AruinHair` (`xx0269E7`) + Extra Parts `AruinHairHL1` (`xx0269E5`) & `AruinHairHL2` (`xx0269E6`). *(Keep `00000807.nif` read-only and ensure all `BSDynamicTriShape` names match `PNAM` head parts 1:1 if resculpting.)*
- **Default Home & Summon Power:** `WindhelmCandlehearthHallLocation` (Candlehearth Hall, Windhelm) · `AruinSummonPower` (`xx00AC1F`, Voice slot, FULL: `"Call Aruin"`) / `AruinSummonEffect` (`xx00AC1E`)
- **Named Caravan Steed & Containers:** `AruinOswinHorse` (`xx027113`), `AruinOswinRef` (`xx027114`), `AruinOswinSaddlebags` (unlimited non-respawning CONT), `AruinHearthWardrobe` / `AruinRoadGearStash`
- **Spells, Meals & 10 Readable Keepsakes:** `AruinWarmthSpell` (`xx0269F7`, +10% Stamina/Magicka regen 600s), `AruinHealPlayerSpell` (`xx0269F8`, 100 HP Restoration heal), `AruinHoneyFlatbread` (`xx0270F2`, 0.0 wt), `AruinCaravanRations` (`xx0270F3`, 0.0 wt), 6 Keepsake Letters (`AruinLetterStage1`–`4` `xx0269F9`–`FC`, `AruinLetterGrandmaPlat` `xx026CCE`, `AruinLetterGrandmaRom` `xx026CCF`) + 4 Rotating Pack Notes (`AruinPackNote1`–`4`, 0.0 wt)
- **Optional ESL Bridges & Translation:**
  - `Aruin_SexLab.esp` (SexLab ESL bridge; zero master dependency on `AruinFollower.esp`)
  - `Aruin_OStim.esp` v1.1 (OStim Standalone 7.2+ HEDR 1.70 ESL bridge; `Skyrim.esm`-only master; `AruinOStimGestureQuest` `0x000D63`, `Aruin_OStimController.pex`, `Aruin_OStimPlayerAlias.pex`, `Aruin_OStimBridge.pex` — Heat Cycle + 20 clothed dialogue gestures)
  - `AruinFollower_DE.esp` (German subtitles, 10 Letters/Notes, hand-translated German *Kosenamen*, UI & 34-control MCM ESL patch — HEDR 1.70, 0 plugin slots, **2,734** audited strings, 0 `NPC_` overrides, works on Skyrim 1.5.97 & 1.6.x without BEES; English `.fuz` voices stay untouched)

## 2. Core Quests & 6-Slot AI Package Stack
| Quest EditorID | Local FormID | Purpose & Key Scripts |
| :--- | :--- | :--- |
| `AruinFollowerController` | `xx000808` | Main standalone controller (`AruinUtilityScript`, `AruinAffinityScript`), aliases `AruinAlias` & `AruinHomeLoc`, 8 expanded 6-variant commands |
| `AruinRescueQuest` | `xx000809` | Slaver hideout rescue (`Stage 10` = lead active, `Stage 40` = rescued & auto-recruited) |
| `AruinTalkHub` | `xx00AC21` | `AruinTalkRoot` (26 `TCLT` links, gated `AruinFollowState >= 1`) |
| `AruinRadiantQuest` | `xx026740` | Radiant/combat barks (125 INFOs) + `AruinRadHello` (38-node PNAM chain incl. 20 Morning-After greetings); QDC gated on `AruinVoiceQuiet == 0` |
| `AruinLocationQuest` | `xx026913` | `AruinLocIdleTopic` (`xx026914`, 120 standalone city/interior lines); QDC gated on `AruinVoiceQuiet == 0` |
| `AruinQuestAwareness` | `xx02685D` | 22 quests (14 Main Quest + 8 Civil War; 176 paired lines); QDC gated on `AruinVoiceQuiet == 0` |
| `AruinRomanceQuest` | `xx02698F` | `AruinRomanceScript`, `AruinRomBranch` / `AruinRomRoot` (Stages 0–4 + Stage 3+ Heat Cycle) |
| `AruinTenderQuest` | `xx0269FD` | v1.1 "Tender Moments" (`AruinTenderControllerScript`, `AruinTenderPlayerAliasScript`, 9 `TIF_AruinTM_*`) |
| `AruinOathkeeperQuest` | `xx026B11` | Platonic Affinity-driven Vanguard Tank progression (`AruinOathkeeperScript` 32 props + `EnsureCombatAI()`, `AruinOathkeeperPlayerAliasScript`) |
| `AruinLoreQuest` | `xx026B12` | v1.2 Phase 1 TalkHub Lore expansion (`AruinLoreBranch`, 74 topics / 360 INFOs) |
| `AruinTrailQuest` | `xx026CD0` | v1.2 Phase 2 "Threads of the North" investigative arc (`AruinTrailControllerScript`, 7 `TIF_AruinTR_*`, 260 INFOs + 2 Letters to Grandmother) |
| `AruinHearthQuest` | `xx026DF1` | v1.2 Phase 3 Fireside, Caretaking & 4h Post-Heat Aftercare (`AruinHearthControllerScript`, `TIF_AruinHR_Warmth`, 400 INFOs) |
| `AruinPresenceQuest` | `xx026FC0` | v1.2 Phase 4 Voiced Oathkeeper Milestones & Atmospheric Presence (160 INFOs; QDC gated on `AruinVoiceQuiet == 0`) |
| `AruinCozyQuest` | `xx0270F4` | v1.3 Target 1 "Unarmored at the Hearth" (`AruinCozyControllerScript` 20 props, `AruinCozyPlayerAliasScript`, 3 `TIF_AruinCZ_*`; slot-safe Body/Hands/Feet/Shield swaps, Lilmothiit Sleep Habit, daily 0-weight meals) |
| `AruinOswinQuest` | `xx02711B` | v1.3 Target 2 Caravan Steed "Oswin" (`AruinOswinControllerScript`, `AruinOswinPlayerAliasScript`, `AruinOswinHorseAliasScript`, 5 `TIF_AruinOS_*`; 3-choice reunion, auto-mount, saddlebags, Affinity 50+ riding) |
| `AruinCareQuest` | `xx02714C` | v1.3 Target 3 Reactive Caretaking + Kids/Pets/Hearthfire Awareness (`AruinCareControllerScript` 33 props + `AruinVoiceQuiet` sync, `AruinCarePlayerAliasScript`, 12 DIALs / 52 INFOs) |
| `AruinBondQuest` | *(lookup by EDID)* | v1.3 Target 4 Pack Rituals + "Get to Know You" + 323-Entry Name Bank (`AruinBondControllerScript` 39 props, `AruinBondPlayerAliasScript`, `AruinNameRegistryScript` Global helpers, 15 `TIF_AruinBD_*`, 30 DIALs / 693 INFOs) |
| `AruinMCMQuest` | `xx0269E4` | Zero-master MCM Helper quest (`MCM_ConfigBase` + `SKI_PlayerLoadGameAlias`, **34 live controls + 9 action buttons**) |

## 3. Key Global Variables (`AruinFollower.esp`)
| Global EditorID | Local FormID | Default | Values / Notes |
| :--- | :--- | :--- | :--- |
| `AruinFollowState` | `xx02098D` | `0` | `0` = Dismissed, `1` = Following, `2` = Waiting |
| `AruinRelaxGlobal` | `xx000803` | `0` | `0` = Normal following, `1` = Relaxing/sandboxing |
| `AruinFollowDistance` | `xx0269E8` | `1` | `0` = Close (72/144), `1` = Medium (128/256), `2` = Far (280/512) (MCM-wired) |
| `AruinAffinity` | `xx000801` | `0` | `0`–`100` (`20` Rank I, `35` Spark, `50` Rank II/Oswin ride, `70` Court, `80` Rank III, `85` Eng, `95` Mar, `100` Rank IV) |
| `AruinRomanceStage` | `xx0267A5` | `0` | `0` Friends, `1` Spark, `2` Courting, `3` Engaged, `4` Married |
| `AruinRadChance` / `LocChance` / `QAEnabled` | `xx0269DD`–`DF` | `100/100/1` | Chatter & Quest Awareness MCM controls |
| `AruinHeatEnabled` / `Cooldown` / `Duration` / `ForceFTB` | `xx0269E0`–`E3` | `1/6/2/0` | Stage 3+ Heat Cycle MCM globals |
| `AruinOath_Enabled` / `AruinOath_*On` | `xx026ADD`–`E1` | `1` | Master toggle & 4 individual Vanguard Tank trait toggles (MCM-wired) |
| `AruinOStimGesturesEnabled` / `Duration` | `xx0270E4` / `E5` | `1` / `12` | Toggle & duration (`0` = manual exit) for `Aruin_OStim.esp` v1.1 clothed gestures (MCM-wired) |
| `AruinHearthOutfitEnabled` / `SleepHabitEnabled` / `DailyMealEnabled` | *(by EDID)* | `1/1/1` | Target 1 Cozy Hearth toggles (MCM-wired) |
| `AruinOswinMountEnabled` / `SaddlebagsEnabled` / `OswinStage` | *(by EDID)* | `1/1/0` | Target 2 Oswin auto-mount, saddlebags & quest stage (`0..2`) |
| `AruinCareEnabled` / `FamilyEnabled` / `CareCooldownHours` | *(by EDID)* | `1/1/6` | Target 3 Caretaking & Family toggles + `2`–`24`h cooldown slider (MCM-wired) |
| `AruinPackRitualEnabled` / `NameCallEnabled` / `PlayerNameID` | *(by EDID)* | `1/1/0` | Target 4 Pack Ritual & Name Calling toggles + active NameID (`1`–`20` Pet/Titles, `101`–`403` Wave 1 names) |
| `AruinKnowsCold` / `Drink` / `Past` / `War` | *(by EDID)* | `0` | Target 4 "Get to Know You" player preference globals driving memory callbacks |
| `AruinVoiceQuiet` | *(by EDID)* | `0` | v1.3 Cross-Mod Speech Coordinator quiet gate (`0` = Free, `1` = Held by `AruinElowenBanter.esp` v1.2 while Elowen/Player speaks; stays `0` standalone) |

## 4. Public Papyrus APIs & Name Registry
- **`AruinUtilityScript`** (`AruinFollowerController`): `Recruit()`, `Dismiss()`, `SetWait(bool)`, `SetRelaxState(bool)`, `OpenTrade()`, `StartFavor()`, `GrantSummonPower()`, `SetHomeHere()`, `ResetHome()`.
- **`AruinTenderControllerScript`** (`AruinTenderQuest`): `RefreshFollowDistanceFromMCM()`, `GrantSummonSpellFromMCM()`, `ApplyWarmthBuff()`, `CastHealOnPlayer()`, `DeliverLetter(int)`, `ReceiveGift(int)`.
- **`AruinOathkeeperScript`** (`AruinOathkeeperQuest`): `RefreshFromMCM()`, `RefreshAll(bool, bool)`, `EnsureCombatAI()`, `EnsureStarterShieldOnce()`.
- **`AruinCozyControllerScript`** (`AruinCozyQuest`): `OpenWardrobeFromMCM()`, `RestoreRoadGearFromMCM()`, `ApplyHearthMode()`, `ApplySleepMode(bool)`, `RestoreRoadMode(bool)`.
- **`AruinOswinControllerScript`** (`AruinOswinQuest`): `CallOswinFromMCM()`, `OpenSaddlebagsFromMCM()`, `StartOswinQuestNow()`.
- **`AruinBondControllerScript`** (`AruinBondQuest`) & **`AruinNameRegistryScript`** (static `Global` helpers): `AutoDetectPlayerName(bool)`, `CallMyNameFromMCM()`, `ResetAutoDetectNameFromMCM()`, `SpeakPlayerName(bool)`, `AruinNameRegistryScript.AutoMatchName(String)`, `AruinNameRegistryScript.GetDisplayNameByID(Int)`.

## 5. SKSE ModEvent Hooks
- **Heat Cycle Bridge (`Aruin_SexLab.esp` / `Aruin_OStim.esp`):**
  - Outbound: `"Aruin_StartHeatScene"` pushing `(PlayerRef, AruinRef)`.
  - Return: 4-arg `"Aruin_EndHeatScene"` (resets active flag & opens the 4-hour post-Heat aftercare window in `AruinHearthControllerScript`).
- **OStim Clothed Dialogue Gestures (`Aruin_OStim.esp` v1.1):**
  - Outbound from 20 dialogue choices: `"Aruin_OStimGesture"` carrying gesture tag string (`hug`, `kiss`, `cuddle`, `holdhands`, `comfort`, etc.) handled by `Aruin_OStimController.pex` after `Dialogue Menu` closes (`NoUndressing`, `NoAutoMode`, configurable duration via `AruinOStimGestureDuration`).

## 6. Voice & Audio Pipeline Specs (v4 Transparent Mastering)
- **Model & Format:** ElevenLabs `eleven_v4_turbo`, `pcm_24000`, Voice ID `A48Y4xFQ2YpCgXhLXguK` — omit `use_speaker_boost` (3-key profile: normal `stability: 0.65`, `similarity_boost: 0.75`, `style: 0.12`; intimate `stability: 0.68`, `similarity_boost: 0.75`, `style: 0.10`)
- **Mastering & Packing:** `-2.5 dB` high-shelf @ `5.5 kHz`, `-19.5 dBFS` active RMS, `6 ms` lookahead envelope limiter @ `-1.5 dBFS` (0.001% THD) -> `xwmaencode.exe -b 48000` + `LipGenerator.exe` (16 kHz mono WAV, ASCII `LipGen_Text`) -> FUZE v1 `.fuz`.
