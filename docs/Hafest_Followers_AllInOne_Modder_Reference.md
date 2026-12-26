# Hafest-Works Followers — Complete All-in-One Modder Reference

Combined reference for `ElowenFollower.esp` v1.7 (2,814 lines), `AruinFollower.esp` v1.3 (2,796 lines), and `AruinElowenBanter.esp` v1.2 (2,622 lines) — **8,232 combined core voiced `.fuz` lines + 8,404 audited German ESL strings**.

---

# Elowen Follower (`ElowenFollower.esp`) — Modder Reference (v1.7)

Open Source: *"Take what you need, build something greater."*
You are free to dissect, patch, translate, or build add-ons on top of `ElowenFollower.esp`. Third-party visual assets remain under their original authors' permissions.

## 1. Plugin & Asset Identity
- **Plugin:** `ElowenFollower.esp` (standard ESP; non-ESL -> `.fuz` FormID mask `$00FFFFFF`)
- **Base Actor (`NPC_`):** `00ElowenFollower` (`xx005900`)
- **Placed Actor Ref (`ACHR`):** `xx00FB03` (College of Winterhold — The Arcanaeum)
- **VoiceType:** `ElowenVoiceType` (`xx00FB08`)
- **Voice Folder:** `Sound\Voice\ElowenFollower.esp\ElowenVoiceType\` (**2,814** core `.fuz` lines: 2,654 base + 160 v1.7 Spotlight Wave)
- **Combat Style & Summon Power:** `ElowenCombatStyle` (`xx024A1E`) · `ElowenSummonPower` (`xx01F7A1`)
- **FaceGen, Tail & Slot 31 Wig Hair Parts:** `00005900.nif` / `00005900.dds` · Standalone Hair HDPT `ElowenHair` (`xx024A1D`) + Extra Parts `ElowenHairHL1` (`xx024A1B`) & `ElowenHairHL2` (`xx024A1C`) · Fox Tail on `ElowenSkinNaked` (`xx00FB06`, `ElowenTailARMA` `xx00FB05`, Slot 40). *(Keep `00005900.nif` read-only so Creation Kit auto-FaceGen never overwrites her custom RaceMenu sculpt.)*
- **v1.7 Keepsake Notes, Hearth Containers & Magic-Warmed Herbal Teas:**
  - 4 Readable `$HandwrittenFont` Keepsake Notes (`0.0` wt): `ElowenKeepsakeNote1` (`xx024AC9`), `ElowenKeepsakeNote2` (`xx024ACA`), `ElowenKeepsakeNote3Plat` (`xx024ACB`), `ElowenKeepsakeNote3Rom` (`xx024ACC`)
  - 2 Hidden Persistent Containers (in `WinterholdCollegeArcanaeum` at `Z = -10000`): `ElowenHearthWardrobe` (`xx024A77`), `ElowenRoadGearStash` (`xx024A78`)
  - 2 Zero-Weight Magic-Warmed Tea Flasks (`ALCH`, Potions tab, `Food Item = 0`, with `Update.esm` Survival Mode warmth `01002EE5`/`01002EE6` conditioned on `Survival_ModeEnabledShared` `0100314A`): `ElowenWildHerbTea` (`xx024A7B`), `ElowenSpicedTea` (`xx024A7C`)
- **Optional ESL Bridges, Translation & Dungeon Patches:**
  - `Elowen_SexLab.esp` (SexLab ESL bridge; zero master dependency on `ElowenFollower.esp`)
  - `Elowen_OStim.esp` (OStim Standalone 7.x ESL bridge; zero master dependency — `Skyrim.esm` only)
  - `ElowenFollower_DE.esp` (German subtitles, 4 Keepsake Notes, UI & 18-control MCM ESL patch — HEDR 1.70, 0 plugin slots, **3,041** audited strings, 0 `NPC_` overrides, works on Skyrim 1.5.97 & 1.6.x without BEES; all English `.fuz` voices stay untouched)
  - `ElowenFollower_Patch_HammetDungeon01.esp`
  - `ElowenFollower_Patch_Maelstrom.esp`
  - `ElowenFollower_Patch_Vominheim.esp`

## 2. Core Quests & AI Package Stack
| Quest EditorID | Local FormID | Priority | Purpose & Scripts |
| :--- | :--- | ---: | :--- |
| `ElowenFollowerQuest` | `xx01515C` | 70 | Core standalone follower commands & 6-slot `ElowenAlias` package stack |
| `ElowenAngerQuest` | `xx024B22` | 66 | **v1.7 Module B:** Unique-Creature Anger Reactivity (`ElowenAngerControllerScript`, 9 `TIF_ElowenAN_*`, 32 lines for cruel-branch Paarthurnax, Eldergleam `T03`, Barbas `DA03`, White Stag/Sinding `DA05` + `EB1_Aftermath`; `EB1_AngerIdle` gated on `ElowenVoiceQuiet == 0`) |
| `ElowenQuestAwareness` | `xx01F7B2` | 65 | 22-quest commentary (14 Main Quest + 8 College) on `ElowenQAIdle` (`TIF_ElowenQA_Set`; QDC gated on `ElowenVoiceQuiet == 0`) |
| `ElowenRomance` | `xx01F866` | 62 | Romance 0–4 & Stage 3+ Heat Cycle (`ElowenRomanceController`, `ElowenHeatCycleScript`) |
| `ElowenDepthQuest` | `xx024ACD` | 61 | **v1.7 Module A:** Paced 3-Tier Personal Depth Arc (`0–49` / `50–64` / `65–79` / `80+`, `ElowenDepthControllerScript`, 4 `TIF_ElowenDP_*`, 62 lines + 4 `$HandwrittenFont` Keepsake Notes under `EA1_DepthHub`) |
| `ElowenCore` | `xx01002F` | 60 | `ElowenHello` (19 lines incl. 8 Morning-After + 8 Romance), `ElowenGoodbye` (10), `ElowenWin` (`CombatToNormal`, 11), `ElowenBleed` (6), `ElowenHit` (6), `ElowenAlert` (5), `ElowenAttack` (6) — PNAM-layered Caring Variants & fixed randomization |
| `ElowenTalkHub` | `xx01A63D` | 60 | `ElowenTalkRoot` linking Backstory, Tail, CheckIn, Skyrim, Banter, Quest, Cozy (`EC1_*`), Personal Depth (`EA1_DepthHub`), Reactivity (`EB1_*`), and Exit |
| `ElowenCozyQuest` | `xx024A7D` | 58 | **v1.7 Module C:** Passive Slot-Safe Hearth Wardrobe (Body 32 / Hands 33 / Feet 37 / Shield 39 only — strictly protects Slot 30 Head, Slot 31 Wigs & Slot 40 Tail), MCM-toggleable Lilmothiit Sleep Habit (`ElowenEmptyOutfit`), daily 0-weight Magic-Warmed Herbal/Spiced Teas (`ElowenCozyControllerScript`, 0-prop `ElowenCozyPlayerAliasScript`, 3 `TIF_ElowenCZ_*`, 18 lines) |
| `ElowenProgressionQuest` | `xx024A69` | 55 | Traveler Growth & Traits (`ElowenProgressionScript`, `ElowenProgressionPlayerAlias`, `TIF_ElowenLocProgress` across 2,201 `ElowenRadiantIdle` INFOs) + MCM Follow Distance & Summon Power |
| `ElowenRadiantQuest` | `xx00FB09` | 50 | `ElowenRadiantIdle` (2,201 vanilla location & radiant lines; QDC gated on `ElowenVoiceQuiet == 0`) |
| `ElowenMCMQuest` | `xx024A1A` | 50 | Zero-master MCM Helper quest (`MCM_ConfigBase` + `SKI_PlayerLoadGameAlias`, **18 live controls + 4 action buttons**) |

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
| `ElowenAffinity` | `xx01A63A` | `0` | Friendship score; `>= 35` Spark, `50` Depth Tier 2 / Sleep Chat, `65` Inaction/Note 2, `80+` Breakthrough/Note 3 |
| `ElowenRomanceStage` | `xx01A63C` | `0` | `0` Friends, `1` Spark, `2` Courting, `3` Engaged, `4` Married |
| `ElowenRomanceLockedOut` | `xx01F865` | `0` | `0` = Open, `1` = Permanently locked out |
| `ElowenLastCommentID` | `xx01F7B1` | `0` | Handoff ID from `ElowenQAIdle` to `ElowenTalkQuest` follow-up |
| `ElowenIdleChance` | `xx01F907` | `100` | Solo radiant/location chatter probability (`0`–`100`, MCM-wired) |
| `ElowenQAEnabled` | `xx01F908` | `1` | Quest commentary toggle (`0` = Off, `1` = On, MCM-wired) |
| `ElowenVoiceQuiet` | `xx024A6D` | `0` | Cross-Mod Speech Coordinator quiet gate (`0` = Free, `1` = Held by `AruinElowenBanter.esp` v1.2 while Aruin/Player speaks; stays `0` standalone) |
| `ElowenHeatActive` / `Enabled` / `ForceFTB` | `xx01F909` / `0B` / `0E` | `0/1/0` | Stage 3+ Heat Cycle active state, master toggle & Fade-to-Black override (MCM-wired) |
| `ElowenHeatCooldownDays` / `DurationDays` | `xx01F90C` / `0D` | `6` / `2` | Days between cycles & cycle duration (MCM-wired) |
| `ElowenGrowthEnabled` / `Notify` / `TraitEn*` | `xx024A2B`–`32` | `1` | Traveler Growth master toggle, notifications & 6 individual trait toggles (MCM-wired) |
| `ElowenJustWokeUp` | *(by EDID)* | `0` | **v1.7:** `1` for 2 in-game hours after `OnSleepStop` at Inns/Homes (unlocks Morning-After greetings & `EC1_TeaThanks`) |
| `ElowenHearthOutfitEnabled` / `SleepHabitEnabled` / `DailyTeaEnabled` | *(by EDID)* | `1/1/1` | **v1.7:** Cozy Hearth Wardrobe, Lilmothiit Sleep Habit & Daily Magic-Warmed Tea toggles (MCM-wired) |
| `ElowenDepthStage` / `Note1Given`..`Note3Given` | *(by EDID)* | `0` | **v1.7:** Personal Depth breakthrough (`3` = Alarm Bells completed) & Keepsake Note delivery flags |
| `ElowenAngerPaar` / `Tree` / `Barbas` / `DA05` / `AnyResolved` | *(by EDID)* | `0` | **v1.7:** Unique-creature reactivity state per target (`0` fresh, `1` idle spoken, `2` confronted) & `EB1_Aftermath` gate |

## 4. Traveler Growth & Traits (`ElowenProgressionQuest`)
Tracks unique spoken `ElowenRadiantIdle` lines in an O(1) bit-packed `Int[80]` array (zero `.fuz` rebuilds) driving:
- **10 Traveler Ranks** (`5, 15, 30, 55, 85, 125, 175, 235, 310, 400` unique lines): swappable `ElowenGrowth_Tier01..Tier10` Ability SPELs + global-gated `ElowenGrowth_RankDamagePerk` (`xx024A65`, +10%..+100% weapon damage).
- **6 Category-Driven 3-Tier Traits:**
  - *Dungeons & Ruins (`8 / 25 / 60`):* **Shadowblade** (`ElowenTrait_ShadowbladePerk` `xx024A66` + `ElowenShadowbladeBleedSpell` `xx024A5E`) & **Fox-Footed** (`ElowenTrait_UtilityPerk` `xx024A68`, preserves Light Foot).
  - *Cities & Interiors (`6 / 20 / 50`):* **Nimble Fingers** (Favor lockpicking up to Expert, 5 spare lockpicks, Tier 3 `ElowenMasterLockPower` with quest-key safety) & **Old-Tome Dabbler** (Fast Healing, Stoneflesh, Ebonyflesh, Ice Spike, +25% spell magnitude).
  - *Wilderness & Holds (`4 / 12 / 28`):* **Sharpshooter** (`ElowenTrait_SharpshooterPerk` `xx024A67`, `ElowenSharpshooterSlowSpell` `xx024A60`, 35% proc `ElowenSharpshooterStaggerSpell` `xx024A62`) & **Road-Smart** (+Carry Weight, Stamina/Health regen, Magic Resist).
- **MCM Actions & ModEvent Hook:** `RefreshFromMCM()`, `GrantSummonSpellFromMCM()` (`0x01F7A1` fallback), `OpenWardrobeFromMCM()` / `RestoreRoadGearFromMCM()` on `ElowenCozyControllerScript`, and optional `"Elowen_ModdedLineSpoken"` ModEvent listener for modded dungeon ESLs.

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
- **Voice Settings (v4 3-key profile, omit `use_speaker_boost`):** normal `stability: 0.55`, `similarity_boost: 0.75`, `style: 0.16` | intimate `stability: 0.62`, `similarity_boost: 0.75`, `style: 0.12`
- **Mastering & Packing:** `-2.5 dB` high-shelf @ `5.5 kHz`, `-19.5 dBFS` active-speech RMS, `6 ms` lookahead envelope limiter @ `-1.5 dBFS` -> `xwmaencode.exe -b 48000` + `LipGenerator.exe` (16 kHz mono WAV, `[tags]` stripped) -> FUZE v1 `.fuz`.

---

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

---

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
