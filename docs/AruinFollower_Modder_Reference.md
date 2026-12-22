# Aruin Follower (`AruinFollower.esp`) — Modder Reference

Open Source: *"Take what you need, build something greater."*
You are free to dissect, patch, translate, or build add-ons on top of `AruinFollower.esp`. Third-party visual assets remain under their original authors' permissions.

## 1. Plugin & Asset Identity
- **Plugin:** `AruinFollower.esp` (standard ESP; non-ESL -> `.fuz` FormID mask `$00FFFFFF`)
- **Base Actor (`NPC_`):** `00AruinFollower` (`xx000807`) · Placed Ref (`ACHR`): `xx00AC1D`
- **VoiceType:** `AruinVoiceType` (`xx000800`, ElevenLabs Voice ID: `A48Y4xFQ2YpCgXhLXguK`)
- **Voice Folder:** `Sound\Voice\AruinFollower.esp\AruinVoiceType\` (707 standalone `.fuz` lines: 483 base + 224 Tender Moments)
- **FaceGen, Body Match & Slot 31 Wig Hair Parts:** `00000807.nif` / `00000807.dds` · `QNAM` Skin Lighting RGB `(255, 244, 226)` · Weight `100` · Head Part `00KLH_MaleHeadHighElf` (+ bundled `.tri` morphs) · Standalone Hair HDPT `AruinHair` (`xx0269E7`) + Extra Parts `AruinHairHL1` (`xx0269E5`) & `AruinHairHL2` (`xx0269E6`). *(Keep `00000807.nif` read-only and ensure all `BSDynamicTriShape` names match `PNAM` head parts 1:1 if resculpting.)*
- **Default Home:** `WindhelmCandlehearthHallLocation` (Candlehearth Hall, Windhelm)
- **Summon Power:** `AruinSummonPower` (`xx00AC1F`, Voice slot) / `AruinSummonEffect` (`xx00AC1E`)
- **Tender Moments Spells & Keepsake Books:** `AruinWarmthSpell` (`xx0269F7`, +10% Stamina/Magicka regen 600s via `xx0269F5`/`xx0269F6`), `AruinHealPlayerSpell` (`xx0269F8`, 100 HP Restoration heal), `AruinLetterStage1`–`4` (`xx0269F9`–`xx0269FC`)
- **Optional ESL Bridges:**
  - `Aruin_SexLab.esp` (SexLab ESL bridge; zero master dependency on `AruinFollower.esp`)
  - `Aruin_OStim.esp` (OStim Standalone 7.x ESL bridge; zero master dependency — `Skyrim.esm` only)

## 2. Core Quests & 6-Slot AI Package Stack
| Quest EditorID | Local FormID | Purpose & Key Scripts |
| :--- | :--- | :--- |
| `AruinFollowerController` | `xx000808` | Main standalone controller (`AruinUtilityScript`, `AruinAffinityScript`), aliases `AruinAlias` & `AruinHomeLoc`, 10 voiced commands |
| `AruinRescueQuest` | `xx000809` | Slaver hideout rescue (`Stage 10` = lead active, `Stage 40` = rescued & auto-recruited via `TIF__0400AC2F`) |
| `AruinTalkHub` | — | `AruinTalkRoot` (gated `AruinFollowState >= 1`); `AruinTalkKids`/`CheckIn` (0+), `Campfire` (20+), `Family` (50+) |
| `AruinRadiantQuest` | `xx026740` | 84 radiant/combat lines + `AruinRadCombatToNormal` (`xx0269D6`) + PNAM-layered caring variants + 20 prepended Morning-After greetings on `AruinRadHello` (38-node PNAM chain) |
| `AruinLocationQuest` | `xx026913` | `AruinLocIdleTopic` (`xx026914`) — 120 standalone city & interior lines across 27 priority tiers + caring variants |
| `AruinQuestAwareness` | — | 22 quests (14 Main Quest + 8 Civil War; 176 paired lines; `TIF_AruinQA_Set` / `TIF_AruinQA_Reset`) |
| `AruinRomanceQuest` | `xx02698F` | `AruinRomanceScript`, `AruinRomBranch` / `AruinRomRoot` (Stages 0–4 + Stage 3+ Heat Cycle) |
| `AruinTenderQuest` | `xx0269FD` | v1.1 "Tender Moments" controller (`AruinTenderControllerScript` + `PlayerAlias` `AruinTenderPlayerAliasScript` for `OnSleepStop` & MCM close refresh; `AruinTenderBranch` `xx0269FE`; 9 `TIF_AruinTM_*` fragments) |
| `AruinMCMQuest` | `xx0269E4` | Zero-master MCM Helper quest (`MCM_ConfigBase` + `SKI_PlayerLoadGameAlias`, 10 live controls + 2 action buttons) |

**6-Slot Base Actor AI Package Stack on `00AruinFollower` (Top-to-Bottom Priority):**
1. `AruinCageHoldPackage` (`xx00FD52` — highest priority during rescue)
2. `AruinRelaxPackage` (`xx02098E` — `AruinRelaxGlobal == 1`)
3. `AruinWaitPackage` (`xx02098F` — `AruinFollowState == 2`)
4. `AruinPkgFollowClose` (`xx0269F3` — Min 72 / Max 144, `AruinFollowDistance == 0`)
5. `AruinPkgFollowFar` (`xx0269F4` — Min 280 / Max 512, `AruinFollowDistance == 2`)
6. `AruinFollowPackage` (`xx020990` — Min 128 / Max 256, Medium default fallback)
*(+ runtime `AruinHomeSandboxPackage` applied dynamically via `AruinAlias -> AruinHomeLoc`)*

## 3. Global Variables (`AruinFollower.esp`)
| Global EditorID | Local FormID | Default | Values / Notes |
| :--- | :--- | :--- | :--- |
| `AruinFollowState` | `xx02098D` | `0` | `0` = Dismissed, `1` = Following, `2` = Waiting |
| `AruinRelaxGlobal` | `xx000803` | `0` | `0` = Normal following, `1` = Relaxing/sandboxing |
| `AruinFollowDistance` | `xx0269E8` | `1` | `0` = Close (72/144), `1` = Medium (128/256), `2` = Far (280/512) (MCM-wired) |
| `AruinAffinity` | `xx000801` | `0` | `0`–`100` scale (`20` Friend, `35` Romance Spark, `50` Confidant/Family Lore, `70` Courting, `85` Engaged, `95` Married) |
| `AruinAffinityNextTalk` | `xx000802` | `0` | 6-hour conversation gain cooldown timestamp |
| `AruinRomanceStage` | `xx0267A5` | `0` | `0` Friends, `1` Spark, `2` Courting, `3` Engaged, `4` Married |
| `AruinRomanceLockedOut` | `xx0267A6` | `0` | `0` = Open, `1` = Permanently locked out |
| `AruinLastCommentID` | `xx0267A7` | `0` | Handoff ID from `AruinQAIdleTopic` to follow-up topic |
| `AruinHeatActive` / `NextDay` | `xx02698D` / `8E` | `0` | Stage 3+ Heat Cycle active flag & next scheduled day |
| `AruinRadChance` | `xx0269DD` | `100` | Radiant & combat chatter probability (`0`–`100`, MCM-wired) |
| `AruinLocChance` | `xx0269DE` | `100` | City & interior commentary probability (`0`–`100`, MCM-wired) |
| `AruinQAEnabled` | `xx0269DF` | `1` | Quest commentary toggle (`0` = Off, `1` = On, MCM-wired) |
| `AruinHeatEnabled` / `Cooldown` / `Duration` / `ForceFTB` | `xx0269E0`–`E3` | `1/6/2/0` | Heat cycle MCM globals (read live via `Game.GetFormFromFile()` in `AruinRomanceScript.psc`) |
| `AruinJustWokeUp` | `xx0269E9` | `0` | `1` for 2 in-game hours after `OnSleepStop` (unlocks Morning-After `AruinRadHello` tier) |
| `AruinPreHeatReady` | `xx0269EA` | `0` | `1` when Stage 3+ and within 1 day of next Heat Cycle (or active) |
| `AruinWarmthEnabled` / `NextDay` | `xx0269EB` / `EC` | `1` / `0` | Toggle (MCM-wired) & 2-hour cooldown timestamp for `AruinWarmthSpell` |
| `AruinGiftNextDay` | `xx0269ED` | `0` | 12-hour Small Gift Exchange affinity cooldown |
| `AruinAutoTuckLetters` | `xx0269EE` | `0` | `0` = dialogue handoff only; `1` = also auto-tuck unread Keepsake Letters on sleep (MCM-wired) |
| `AruinLetter1Given`–`4Given` | `xx0269EF`–`F2` | `0` | Delivery flags for Keepsake Letters `AruinLetterStage1`–`4` |

## 4. Public Papyrus APIs (`AruinUtilityScript` & `AruinTenderControllerScript`)
Cast `(AruinFollowerController as AruinUtilityScript)` from external quests or fragments:
- `Recruit()` — Sets `AruinFollowState = 1`, teammate flag, relationship rank `>= 1`, grants `AruinSummonPower`, calls `EvaluatePackage()`.
- `Dismiss()` — Sets `AruinFollowState = 0`, clears waiting/relax/teammate flags, calls `EvaluatePackage()`.
- `SetWait(bool abWait)` / `SetRelaxState(bool abRelax)` / `OpenTrade()` / `StartFavor()` / `GrantSummonPower()`
- `SetHomeHere()` / `ResetHome()` — Forces `AruinHomeLoc` to player's current location or resets to `DefaultHomeLoc` (Candlehearth Hall).

Cast `(AruinTenderQuest as AruinTenderControllerScript)` for v1.1 Tender Moments & MCM helpers:
- `RefreshFollowDistanceFromMCM()` / `GrantSummonSpellFromMCM()` — Instant package evaluation & summon power grant (with `0x00AC1F` fallback).
- `ApplyWarmthBuff()` / `CastHealOnPlayer()` / `DeliverLetter(Int aiStage)` / `ReceiveGift(Int aiGiftCode)` / `UpdatePreHeatFlag()`.

## 5. Romance, Tender Moments & SKSE ModEvent Hooks
- **Self-Contained Marriage:** Stage 4 vows add Aruin to vanilla `PlayerMarriedFaction` (`000C6472`) + Relationship Rank `4`.
- **v1.1 Tender Moments (224 Voiced Lines across 5 Modules):** Linked inside `AruinRomRoot` via 4 voiced sub-hubs (`AruinTM_Hub_CheckIn`, `AruinTM_Hub_Gestures`, `AruinTM_Hub_Vignettes`, `AruinTM_Hub_Gifts`), `AruinTM_HealCare`, `AruinTM_LetterS1`–`S4`, `AruinTM_LowHPIdle`, and 20 Morning-After greetings prepended above the 18 existing `AruinRadHello` lines (unbroken 38-node PNAM chain).
- **PNAM-Layered Caring Variants:** 42 lines (Stages 1–4) prepended above Stage 0 across 7 topics (`AruinRadHello`, `AruinRadGoodbye`, `AruinRadBleedOut`, `AruinRadIdle`, `AruinLocIdleTopic`, `AruinTalkCheckIn`, `AruinRadCombatToNormal`) using explicit `PNAM = 00000000` on every logical topic head and per-tier `Random End = 1`.
- **ModEvents (Zero-Master Bridge Pattern):**
  - Outbound: `"Aruin_StartHeatScene"` pushing `(PlayerRef, AruinRef)` (listened to by `Aruin_SexLab.esp` / `Aruin_OStim.esp`)
  - Return: 4-arg `"Aruin_EndHeatScene"` (`SendModEvent("Aruin_EndHeatScene")`)

## 6. Voice & Audio Pipeline Specs
- **Model & Format:** ElevenLabs `eleven_v4_turbo`, `pcm_24000`, Voice ID `A48Y4xFQ2YpCgXhLXguK` (`stability: 0.50–0.52`, `similarity_boost: 0.75`, `style: 0.20–0.25`; intimate Tender Moments scenes use `stability: 0.55`, `style: 0.18`)
- **Mastering & Packing:** `-2.5 dB` high-shelf @ `5.5 kHz`, `-19.5 dBFS` active RMS, `-3.5 dBFS` soft-knee ceiling -> `xwmaencode.exe -b 48000` + `LipGenerator.exe` (16 kHz mono WAV) -> FUZE v1 `.fuz`.
