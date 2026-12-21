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
