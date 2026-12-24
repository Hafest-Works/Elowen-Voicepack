# Aruin Follower (`AruinFollower.esp`) — Modder Reference

Open Source: *"Take what you need, build something greater."*
You are free to dissect, patch, translate, or build add-ons on top of `AruinFollower.esp`. Third-party visual assets remain under their original authors' permissions.

## 1. Plugin & Asset Identity
- **Plugin:** `AruinFollower.esp` (standard ESP; non-ESL -> `.fuz` FormID mask `$00FFFFFF`)
- **Base Actor (`NPC_`):** `00AruinFollower` (`xx000807`) · Placed Ref (`ACHR`): `xx00AC1D`
- **VoiceType:** `AruinVoiceType` (`xx000800`, ElevenLabs Voice ID: `A48Y4xFQ2YpCgXhLXguK`)
- **Voice Folder:** `Sound\Voice\AruinFollower.esp\AruinVoiceType\` (2,007 standalone `.fuz` lines: 483 base + 224 Tender Moments + 1,300 v1.2 "Threads of the North")
- **Class & Combat Style:** `AruinTankClass` (`xx000805`: Heavy Armor 3, Block 3, One-Handed 2, Restoration 2, Two-Handed 1, Archery 1 | HP 3, SP 2, MP 1 | Bleedout 0.10) · `AruinVanguardCombatStyle` (`xx026AE8`: Offensive 0.72, Defensive 0.90, Group 0.85, Melee 2.40, Magic 0.85, Bash Power Attack 2.00, Fallback 0.10, Dueling off)
- **FaceGen, Body Match & Slot 31 Wig Hair Parts:** `00000807.nif` / `00000807.dds` · `QNAM` Skin Lighting RGB `(255, 244, 226)` · Weight `100` · Head Part `00KLH_MaleHeadHighElf` (+ bundled `.tri` morphs) · Standalone Hair HDPT `AruinHair` (`xx0269E7`) + Extra Parts `AruinHairHL1` (`xx0269E5`) & `AruinHairHL2` (`xx0269E6`). *(Keep `00000807.nif` read-only and ensure all `BSDynamicTriShape` names match `PNAM` head parts 1:1 if resculpting.)*
- **Default Home:** `WindhelmCandlehearthHallLocation` (Candlehearth Hall, Windhelm)
- **Summon Power:** `AruinSummonPower` (`xx00AC1F`, Voice slot) / `AruinSummonEffect` (`xx00AC1E`)
- **Spells & 6 Keepsake Books:** `AruinWarmthSpell` (`xx0269F7`, +10% Stamina/Magicka regen 600s via `xx0269F5`/`xx0269F6`), `AruinHealPlayerSpell` (`xx0269F8`, 100 HP Restoration heal), `AruinLetterStage1`–`4` (`xx0269F9`–`xx0269FC`), `AruinLetterGrandmaPlat` (`xx026CCE`), `AruinLetterGrandmaRom` (`xx026CCF`)
- **Optional ESL Bridges & Translation:**
  - `Aruin_SexLab.esp` (SexLab ESL bridge; zero master dependency on `AruinFollower.esp`)
  - `Aruin_OStim.esp` (OStim Standalone 7.x ESL bridge; zero master dependency — `Skyrim.esm` only)
  - `AruinFollower_DE.esp` (German subtitles, 6 Keepsake Letters, UI & MCM ESL patch — HEDR 1.70, 0 plugin slots, 2,501 audited strings, 0 `NPC_` overrides, works on Skyrim 1.5.97 & 1.6.x without BEES; all English `.fuz` voices stay untouched)

## 2. Core Quests & 6-Slot AI Package Stack
| Quest EditorID | Local FormID | Purpose & Key Scripts |
| :--- | :--- | :--- |
| `AruinFollowerController` | `xx000808` | Main standalone controller (`AruinUtilityScript`, `AruinAffinityScript`), aliases `AruinAlias` & `AruinHomeLoc`, 8 expanded 6-variant commands (48 INFOs) |
| `AruinRescueQuest` | `xx000809` | Slaver hideout rescue (`Stage 10` = lead active, `Stage 40` = rescued & auto-recruited via `TIF__0400AC2F`) |
| `AruinTalkHub` | — | `AruinTalkRoot` (gated `AruinFollowState >= 1`); `AruinTalkKids`/`CheckIn` (0+), `Campfire` (20+), `Family` (50+) |
| `AruinRadiantQuest` | `xx026740` | Radiant/combat lines (+80 v1.2 Vanguard combat barks -> 125 spliced INFOs) + `AruinRadCombatToNormal` (`xx0269D6`) + PNAM-layered caring variants + 20 Morning-After greetings on `AruinRadHello` (38-node PNAM chain) |
| `AruinLocationQuest` | `xx026913` | `AruinLocIdleTopic` (`xx026914`) — 120 standalone city & interior lines across 27 priority tiers + caring variants |
| `AruinQuestAwareness` | — | 22 quests (14 Main Quest + 8 Civil War; 176 paired lines; `TIF_AruinQA_Set` / `TIF_AruinQA_Reset`) |
| `AruinRomanceQuest` | `xx02698F` | `AruinRomanceScript`, `AruinRomBranch` / `AruinRomRoot` (Stages 0–4 + Stage 3+ Heat Cycle) |
| `AruinTenderQuest` | `xx0269FD` | v1.1 "Tender Moments" controller (`AruinTenderControllerScript` + `PlayerAlias` `AruinTenderPlayerAliasScript` for `OnSleepStop` & MCM close refresh; `AruinTenderBranch` `xx0269FE`; 9 `TIF_AruinTM_*` fragments) |
| `AruinOathkeeperQuest` | `xx026B11` | Platonic Affinity-driven Vanguard Tank progression (`AruinOathkeeperScript` [32 props + `EnsureCombatAI()` self-heal] + `PlayerAlias` `AruinOathkeeperPlayerAliasScript`; 0 QDC conditions) |
| `AruinLoreQuest` | `xx026B12` | v1.2 Phase 1 TalkHub Lore expansion (`AruinLoreBranch` `xx026B13`, 74 topics / 360 INFOs covering escort roads, enclave visits, Grandmother's matchmaking, Lilmothiit heritage, and Skyrim newcomer chats) |
| `AruinTrailQuest` | `xx026CD0` | v1.2 Phase 2 "Threads of the North" organic investigative arc (`AruinTrailBranch` `xx026CD1`, 24 topics / 260 INFOs, `AruinTrailControllerScript` + `AruinTrailPlayerAliasScript` + 7 `TIF_AruinTR_*` fragments + 2 Letters to Grandmother) |
| `AruinHearthQuest` | `xx026DF1` | v1.2 Phase 3 Deepened Romance, Hearth & Aftercare (`AruinHearthBranch` `xx026DF2`, 60 topics / 400 intimate INFOs, `AruinHearthControllerScript` + `AruinHearthPlayerAliasScript` + `TIF_AruinHR_Warmth`, 4h post-Heat aftercare window) |
| `AruinPresenceQuest` | `xx026FC0` | v1.2 Phase 4 Voiced Oathkeeper Milestones & Atmospheric Presence (`AruinPresenceBranch` `xx026FC1`, 10 `AO4_*` topics / 160 INFOs; pure dialogue quest, 0 scripts) |
| `AruinMCMQuest` | `xx0269E4` | Zero-master MCM Helper quest (`MCM_ConfigBase` + `SKI_PlayerLoadGameAlias`, 15 live controls + 3 action buttons) |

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
| `AruinAffinity` | `xx000801` | `0` | `0`–`100` scale (`20` Friend/Rank I, `35` Romance Spark, `50` Confidant/Rank II, `70` Courting, `80` Ally/Rank III, `85` Engaged, `95` Married, `100` Rank IV) |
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
| `AruinOath_Enabled` | `xx026ADD` | `1` | Master toggle for platonic Oathkeeper Vanguard Tank progression (MCM-wired) |
| `AruinOath_BulwarkOn` / `ShieldbreakerOn` / `SpellguardOn` / `HearthwardOn` | `xx026ADE`–`E1` | `1` | Individual MCM toggles for all 4 Vanguard Tank traits |
| `AruinOath_Rank` / `*Tier` / `ShieldGiven` | `xx026AE2`–`E7` | `0` | Internal runtime tier globals gating custom `PRKR` perks + one-time existing-save Steel Shield flag |
| `AruinTrailStage` / `AruinTrailIdleChance` (+ region flags) | *(lookup by EDID)* | `0` / `100` | v1.2 Phase 2 "Threads of the North" investigative stage, region flags, and trail idle chance |
| `AruinAftercareActive` / `EndDay` / `HearthIdleChance` | *(lookup by EDID)* | `0` / `0` / `100` | v1.2 Phase 3 4-hour post-Heat aftercare window (`Aruin_EndHeatScene` + Fade-to-Black) and hearth idle chance |
| `AruinPresenceIdleChance` | *(lookup by EDID)* | `100` | v1.2 Phase 4 atmospheric presence idle chance |

## 4. Vanguard Tank & Oathkeeper Progression (`AruinOathkeeperQuest`)
100% platonic — reads strictly from `AruinAffinity` (`20 / 50 / 80 / 100`, independent of `AruinRomanceStage`), using swappable Ability SPELs + global-gated `PRKR` perks:
- **Baseline Vanguard Foundation on `00AruinFollower`:** `AIDT` (`Foolhardy`, `Helps Friends and Allies`, Energy `50`, `Unaggressive`), `ACBS` offsets (`+50 HP / +25 SP / +25 MP`, `PC Level Mult 1.0`, min `10`, uncapped), `LightFoot`, `BlockRunner`, `PowerBashPerk`, `FastHealing`, and `1x ArmorSteelShield` (`00013955`) in `CNTO` (keeping `ArmorSteelNoHelmetOutfit` untouched for Slot 31 wigs/FaceGen). `EnsureCombatAI()` automatically repairs baked v1.0 AIDT values on upgraded saves; v1.0 saves can also run `setlevel 1000,0,10,0` on Aruin once to recalculate base class stats.
- **4 Core Oathkeeper Ranks (`AruinOath_Rank01..04` + `AruinOath_RankMitigationPerk`):** Swappable Ability SPELs scaling up to `+300 HP / +175 SP / +110 MP / +200 Armor / +40% Magic Resist / +75% HP & SP Regen`, plus `-5%..-20%` incoming damage and `+10%..+50%` melee damage.
- **4 Toggleable 3-Tier Traits (Unlock at Affinity `20 / 50 / 80`):**
  - **Bulwark** (`AruinTrait_BulwarkT1..T3` + `AruinTrait_BulwarkPerk`): Heavy Armor skill/rating, `Conditioning` (T2), `DeflectArrows` (T2), `TowerOfStrength` 50% stagger immunity (T3).
  - **Shieldbreaker** (`AruinTrait_ShieldbreakerT1..T3` + `AruinTrait_ShieldbreakerPerk`): Block/1H/Stamina, ShieldWall & DeadlyBash scaling, plus `Apply Bashing Spell` Armor-Sunder (`-60/-120` Armor 8s) + Stagger procs (`AruinShieldbreakerBashT2/T3`).
  - **Spellguard** (`AruinTrait_SpellguardT1..T3` + `AruinTrait_SpellguardPerk`): Fire/Frost/Shock resist (`+10/+20/+30%`), incoming hostile spell reduction (`-10%/-15%/-20%`), and 50% `ElementalProtection` while blocking (T2+).
  - **Hearthward** (`AruinTrait_HearthwardT1..T3`): Restoration skill, Magicka & Regen, Carry Weight (`+50/+100/+150`), and dynamic `CloseWounds` combat self-heal unlock at Tier 2+.

## 5. Public Papyrus APIs (`AruinUtilityScript`, `AruinTenderControllerScript` & `AruinOathkeeperScript`)
Cast `(AruinFollowerController as AruinUtilityScript)` from external quests or fragments:
- `Recruit()` — Sets `AruinFollowState = 1`, teammate flag, relationship rank `>= 1`, grants `AruinSummonPower`, calls `EvaluatePackage()`.
- `Dismiss()` — Sets `AruinFollowState = 0`, clears waiting/relax/teammate flags, calls `EvaluatePackage()`.
- `SetWait(bool abWait)` / `SetRelaxState(bool abRelax)` / `OpenTrade()` / `StartFavor()` / `GrantSummonPower()`
- `SetHomeHere()` / `ResetHome()` — Forces `AruinHomeLoc` to player's current location or resets to `DefaultHomeLoc` (Candlehearth Hall).

Cast `(AruinTenderQuest as AruinTenderControllerScript)` for Tender Moments & MCM helpers:
- `RefreshFollowDistanceFromMCM()` / `GrantSummonSpellFromMCM()` — Instant package evaluation & summon power grant (with `0x00AC1F` fallback).
- `ApplyWarmthBuff()` / `CastHealOnPlayer()` / `DeliverLetter(Int aiStage)` / `ReceiveGift(Int aiGiftCode)` / `UpdatePreHeatFlag()`.

Cast `(AruinOathkeeperQuest as AruinOathkeeperScript)` for Vanguard Tank progression:
- `RefreshFromMCM()` / `RefreshAll(bool abNotifyRankUp, bool abShowStatus)` / `EnsureCombatAI()` / `EnsureStarterShieldOnce()`.

## 6. Romance, Tender Moments, Threads of the North & SKSE ModEvent Hooks
- **Self-Contained Marriage:** Stage 4 vows add Aruin to vanilla `PlayerMarriedFaction` (`000C6472`) + Relationship Rank `4`.
- **v1.1 Tender Moments (224 Voiced Lines across 5 Modules):** Linked inside `AruinRomRoot` via 4 voiced sub-hubs (`AruinTM_Hub_CheckIn`, `AruinTM_Hub_Gestures`, `AruinTM_Hub_Vignettes`, `AruinTM_Hub_Gifts`), `AruinTM_HealCare`, `AruinTM_LetterS1`–`S4`, `AruinTM_LowHPIdle`, and 20 Morning-After greetings prepended above the 18 existing `AruinRadHello` lines (unbroken 38-node PNAM chain).
- **v1.2 "Threads of the North" (+1,300 Voiced Lines across 4 Phases):** `AruinLoreQuest` (360 TalkHub lore lines), `AruinTrailQuest` (260 investigative arc lines + 2 Letters to Grandmother), `AruinHearthQuest` (400 Fireside, Caretaking, Stage 3–4 Gesture & 4h Post-Heat Aftercare lines wired via `AR3_AfterHub` & `AR3_HearthHub` on `AruinRomRoot`), and `AruinPresenceQuest` + spliced combat/command pools (280 lines).
- **PNAM-Layered Caring Variants:** 42 lines (Stages 1–4) prepended above Stage 0 across 7 topics (`AruinRadHello`, `AruinRadGoodbye`, `AruinRadBleedOut`, `AruinRadIdle`, `AruinLocIdleTopic`, `AruinTalkCheckIn`, `AruinRadCombatToNormal`) using explicit `PNAM = 00000000` on every logical topic head and per-tier `Random End = 1`.
- **ModEvents (Zero-Master Bridge Pattern):**
  - Outbound: `"Aruin_StartHeatScene"` pushing `(PlayerRef, AruinRef)` (listened to by `Aruin_SexLab.esp` / `Aruin_OStim.esp`)
  - Return: 4-arg `"Aruin_EndHeatScene"` (`SendModEvent("Aruin_EndHeatScene")` — also opens the 4h post-Heat aftercare window in `AruinHearthControllerScript`)

## 7. Voice & Audio Pipeline Specs (v4 Transparent Mastering)
- **Model & Format:** ElevenLabs `eleven_v4_turbo`, `pcm_24000`, Voice ID `A48Y4xFQ2YpCgXhLXguK` — omit `use_speaker_boost` (3-key profile: normal `stability: 0.65`, `similarity_boost: 0.75`, `style: 0.12`; intimate `stability: 0.68`, `similarity_boost: 0.75`, `style: 0.10`)
- **Mastering & Packing:** `-2.5 dB` high-shelf @ `5.5 kHz`, `-19.5 dBFS` active RMS, `6 ms` lookahead envelope limiter @ `-1.5 dBFS` (0.001% THD) -> `xwmaencode.exe -b 48000` + `LipGenerator.exe` (16 kHz mono WAV) -> FUZE v1 `.fuz`.
