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
