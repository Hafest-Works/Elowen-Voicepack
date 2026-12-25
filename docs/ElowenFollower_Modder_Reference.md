# Elowen Follower (`ElowenFollower.esp`) — Modder Reference (v1.6.2)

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
| `ElowenQuestAwareness` | `xx01F7B2` | 65 | 22-quest commentary (14 Main Quest + 8 College) on `ElowenQAIdle` (`TIF_ElowenQA_Set`; QDC gated on `ElowenVoiceQuiet == 0`) |
| `ElowenRomance` | — | 62 | Romance 0–4 & Stage 3+ Heat Cycle (`ElowenRomanceController`, `ElowenHeatCycleScript`) |
| `ElowenCore` | `xx01002F` | 60 | `ElowenHello` & `ElowenGoodbye` (gated on `ElowenFollowState == 1`, 1.0h cooldown) |
| `ElowenTalkHub` | `xx01A63D` | 60 | `ElowenTalkBackstory`, `ElowenTalkBanter`, `ElowenTalkQuest`, `ElowenTalkExit` |
| `ElowenProgressionQuest` | `xx024A69` | 55 | Traveler Growth & Traits (`ElowenProgressionScript`, `ElowenProgressionPlayerAlias`, `TIF_ElowenLocProgress` across 2,201 `ElowenRadiantIdle` INFOs) + MCM Follow Distance & Summon Power |
| `ElowenRadiantQuest` | `xx00FB09` | 50 | `ElowenRadiantIdle` (2,201 vanilla location & radiant lines; QDC gated on `ElowenVoiceQuiet == 0`) |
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
| `ElowenVoiceQuiet` | *(lookup by EDID)* | `0` | v1.6.2 Cross-Mod Speech Coordinator quiet gate (`0` = Free, `1` = Held by `AruinElowenBanter.esp` v1.2 while Aruin/Player speaks; stays `0` standalone) |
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
- **Mastering & Packing:** `-2.5 dB` high-shelf @ `5.5 kHz`, `-19.5 dBFS` active-speech RMS, `6 ms` lookahead envelope limiter @ `-1.5 dBFS` -> `xwmaencode.exe -b 48000` + `LipGenerator.exe` (16 kHz mono WAV, `[tags]` stripped) -> FUZE v1 `.fuz`.
