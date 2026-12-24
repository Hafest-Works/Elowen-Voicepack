# Hafest-Works Followers — Complete All-in-One Modder Reference

Combined reference for `ElowenFollower.esp` (2,654 lines), `AruinFollower.esp` (2,007 lines), and `AruinElowenBanter.esp` (2,607 lines) — 7,268 combined core voiced `.fuz` lines + 7,942 audited German ESL strings.

---

# Elowen Follower (`ElowenFollower.esp`) — Modder Reference

Open Source: *"Take what you need, build something greater."*
You are free to dissect, patch, translate, or build add-ons on top of `ElowenFollower.esp`. Third-party visual assets remain under their original authors' permissions.

## 1. Plugin & Asset Identity
- **Plugin:** `ElowenFollower.esp` (standard ESP; non-ESL -> `.fuz` FormID mask `$00FFFFFF`)
- **Base Actor (`NPC_`):** `00ElowenFollower` (`xx005900`)
- **Placed Actor Ref (`ACHR`):** `xx00FB03` (College of Winterhold — The Arcanaeum)
- **VoiceType:** `ElowenVoiceType` (`xx00FB08`)
- **Voice Folder:** `Sound\Voice\ElowenFollower.esp\ElowenVoiceType\` (2,654 core `.fuz` lines)
- **Combat Style & Summon Power:** `ElowenCombatStyle` (`xx024A1E`) · `ElowenSummonPower` (`xx01F7A1`)
- **FaceGen & Slot 31 Wig Hair Parts:** `00005900.nif` / `00005900.dds` · Standalone Hair HDPT `ElowenHair` (`xx024A1D`) + Extra Parts `ElowenHairHL1` (`xx024A1B`) & `ElowenHairHL2` (`xx024A1C`). *(Keep `00005900.nif` read-only so Creation Kit auto-FaceGen never overwrites her custom RaceMenu sculpt.)*
- **Optional ESL Bridges, Translation & Dungeon Patches:**
  - `Elowen_SexLab.esp` (SexLab ESL bridge; zero master dependency on `ElowenFollower.esp`)
  - `Elowen_OStim.esp` (OStim Standalone 7.x ESL bridge; zero master dependency — `Skyrim.esm` only)
  - `ElowenFollower_DE.esp` (German subtitles, UI & MCM ESL patch — HEDR 1.70, 0 plugin slots, 2,829 strings, 0 `NPC_` overrides, works on Skyrim 1.5.97 & 1.6.x without BEES; all English `.fuz` voices stay untouched)
  - `ElowenFollower_Patch_HammetDungeon01.esp`
  - `ElowenFollower_Patch_Maelstrom.esp`
  - `ElowenFollower_Patch_Vominheim.esp`

## 2. Core Quests & AI Package Stack
| Quest EditorID | Local FormID | Priority | Purpose & Scripts |
| :--- | :--- | ---: | :--- |
| `ElowenFollowerQuest` | — | 70 | Core standalone follower commands & 6-slot `ElowenAlias` package stack |
| `ElowenQuestAwareness` | `xx01F7B2` | 65 | 22-quest commentary (14 Main Quest + 8 College) on `ElowenQAIdle` (`TIF_ElowenQA_Set`) |
| `ElowenRomance` | — | 62 | Romance 0–4 & Stage 3+ Heat Cycle (`ElowenRomanceController`, `ElowenHeatCycleScript`) |
| `ElowenCore` | `xx01002F` | 60 | `ElowenHello` & `ElowenGoodbye` (gated on `ElowenFollowState == 1`, 1.0h cooldown) |
| `ElowenTalkHub` | `xx01A63D` | 60 | `ElowenTalkBackstory`, `ElowenTalkBanter`, `ElowenTalkQuest`, `ElowenTalkExit` |
| `ElowenProgressionQuest` | `xx024A69` | 55 | Traveler Growth & Traits (`ElowenProgressionScript`, `ElowenProgressionPlayerAlias`, `TIF_ElowenLocProgress` across 2,201 `ElowenRadiantIdle` INFOs) + MCM Follow Distance & Summon Power |
| `ElowenRadiantQuest` | `xx00FB09` | 50 | `ElowenRadiantIdle` (2,201 vanilla location & radiant lines) |
| `ElowenMCMQuest` | `xx024A1A` | 50 | Zero-master MCM Helper quest (`MCM_ConfigBase` + `SKI_PlayerLoadGameAlias`, 15 live controls + 2 action buttons) |

**6-Slot `ElowenAlias` AI Package Stack (Top-to-Bottom Priority):**
1. Wait package (`ElowenFollowState == 2`)
2. Relax / Sandbox package
3. `ElowenPkgFollowClose` (`xx024A6B`, Min 72 / Max 144, `ElowenFollowDistance == 0`)
4. `ElowenPkgFollowFar` (`xx024A6C`, Min 280 / Max 512, `ElowenFollowDistance == 2`)
5. `ElowenPkgFollow` (`xx015159`, Min 128 / Max 256, Medium default fallback)
6. Dismissed Home sandbox package

## 3. Global Variables (`ElowenFollower.esp`)
Use `xx` as the active load-order prefix of `ElowenFollower.esp` (or `ElowenFollower.esp|0x......` in MCM Helper / SKSE `GetFormFromFile`).

| Global EditorID | Local FormID | Default | Values / Notes |
| :--- | :--- | :--- | :--- |
| `ElowenFollowState` | `xx015158` | `0` | `0` = Dismissed, `1` = Following, `2` = Waiting |
| `ElowenFollowDistance` | `xx024A6A` | `1` | `0` = Close (72/144), `1` = Medium (128/256), `2` = Far (280/512) (MCM-wired) |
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
| `ElowenHeatForceFTB` | `xx01F90E` | `0` | `1` = Force Fade-to-Black even when `Elowen_SexLab.esp` or `Elowen_OStim.esp` is installed |
| `ElowenGrowthEnabled` | `xx024A2B` | `1` | Master toggle for Traveler Growth & Traits (MCM-wired) |
| `ElowenGrowthNotify` | `xx024A2C` | `1` | Corner notifications on Traveler Rank & Trait unlocks (MCM-wired) |
| `ElowenTraitEn*` (6 toggles) | `xx024A2D`–`xx024A32` | `1` | Individual MCM toggles: Shadowblade (`2D`), Fox-Footed (`2E`), Sharpshooter (`2F`), Road-Smart (`30`), Nimble Fingers (`31`), Old-Tome Dabbler (`32`) |

## 4. Traveler Growth & Traits (`ElowenProgressionQuest`)
Tracks unique spoken `ElowenRadiantIdle` lines in an O(1) bit-packed `Int[80]` array (zero `.fuz` rebuilds) driving:
- **10 Traveler Ranks** (`5, 15, 30, 55, 85, 125, 175, 235, 310, 400` unique lines): swappable `ElowenGrowth_Tier01..Tier10` Ability SPELs + global-gated `ElowenGrowth_RankDamagePerk` (`xx024A65`, +10%..+100% weapon damage).
- **6 Category-Driven 3-Tier Traits:**
  - *Dungeons & Ruins (`8 / 25 / 60`):* **Shadowblade** (`ElowenTrait_ShadowbladePerk` `xx024A66` + `ElowenShadowbladeBleedSpell` `xx024A5E`) & **Fox-Footed** (`ElowenTrait_UtilityPerk` `xx024A68`, preserves Light Foot).
  - *Cities & Interiors (`6 / 20 / 50`):* **Nimble Fingers** (Favor lockpicking up to Expert, 5 spare lockpicks, Tier 3 `ElowenMasterLockPower` with quest-key safety) & **Old-Tome Dabbler** (Fast Healing, Stoneflesh, Ebonyflesh, Ice Spike, +25% spell magnitude).
  - *Wilderness & Holds (`4 / 12 / 28`):* **Sharpshooter** (`ElowenTrait_SharpshooterPerk` `xx024A67`, `ElowenSharpshooterSlowSpell` `xx024A60`, 35% proc `ElowenSharpshooterStaggerSpell` `xx024A62`) & **Road-Smart** (+Carry Weight, Stamina/Health regen, Magic Resist).
- **MCM Actions & ModEvent Hook:** `RefreshFromMCM()` (recalculates ranks/traits & displays progress), `GrantSummonSpellFromMCM()` (grants `ElowenSummonPower` with `0x01F7A1` fallback), and optional `"Elowen_ModdedLineSpoken"` ModEvent listener for modded dungeon ESLs.

## 5. Romance, Vows & SKSE ModEvent Hooks
- **Self-Contained Marriage:** Stage 4 vows (`TIF_ElowenRom_Marry`) add Elowen to vanilla `PlayerMarriedFaction` (`000C6472`) and set Relationship Rank to `4` without editing `RelationshipMarriage` or Temple of Mara.
- **Stage 3+ Heat Cycle Topics:** Linked under `ElowenRomRoot` -> `ElowenRomHeat` (`xx024A0F`), `ElowenRomHeatAccept` (`xx024A10`, End Fragment `TIF_ElowenRom_HeatScene`), `ElowenRomHeatDecline` (`xx024A11`).
- **ModEvents (Zero-Master Bridge Pattern):**
  - Outbound from `ElowenHeatCycleScript`: `"Elowen_StartHeatScene"` pushing `(ElowenRef, PlayerRef)` (listened to by `Elowen_SexLab.esp` / `Elowen_OStim.esp`).
  - Return event to `ElowenHeatCycleScript`: 0-arg `"Elowen_EndHeatScene"` (`ModEvent.Create`/`Send` — resets active flag and schedules next cooldown).
  - *Tip:* Use an ESL-safe plugin check (`Game.GetModByName()` AND `Game.GetLightModByName()`) when detecting bridge plugins or `OStim.esp` in FE slots.

## 6. Voice Generation Specs (Matching Elowen's Voice)
- **ElevenLabs Public Voice:** `"Elowen"` (Voice ID: `3bMMFnv44fDwVPsFtKwZ`)
- **Model & Format:** `eleven_v4_turbo`, `pcm_24000` (24 kHz 16-bit mono WAV)
- **Voice Settings:** `stability: 0.45`, `similarity_boost: 0.75`, `style: 0.35` *(for loud/exclamatory lines, `stability: 0.50`, `style: 0.20` prevents top-end breakup)*
- **Mastering & Packing:** `-2.5 dB` high-shelf @ `5.5 kHz`, `-19.5 dBFS` active-speech RMS, `-3.5 dBFS` soft-knee ceiling (or v4 `6 ms` lookahead limiter @ `-1.5 dBFS`) -> `xwmaencode.exe -b 48000` + `LipGenerator.exe` (16 kHz mono WAV, `[tags]` stripped) -> FUZE v1 `.fuz`.

---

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
