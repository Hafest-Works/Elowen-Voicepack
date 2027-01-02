# Hafest-Works Open-Source External Banter Bridge Template

**License:** Open Source — *"Take what you need, build something greater!"* (Hafest-Works)  
**Target:** Skyrim Special Edition / Anniversary Edition (`1.6+` + SKSE64 + SSEEdit `4.1.5f`)  
**Plugin Footprint:** Zero hard masters (`Skyrim.esm` only), HEDR 1.71 ESL (`0` plugin slots), **0% idle Papyrus polling**.

---

## Why This Exists

Most cross-follower banter patches either add hard ESP masters (breaking if a player uninstalls one follower) or poll every second in the background with `RegisterForUpdate()`, slowly bogging down heavy Wabbajack modlists.

This template shows how **any** custom follower author can plug clean, multi-turn voiced banter directly into **Elowen**, **Aruin**, and the **8-Second Cross-Mod Speech Coordinator** (`AruinElowenBanter.esp`) — or reuse the exact same architecture between two of their own followers:

- **Zero hard masters:** Resolves Elowen and Aruin dynamically via `Game.GetFormFromFile()`.
- **Speech Coordinator handshake:** Fires `AEBanter_MuteSolo` / `AEBanter_UnmuteSolo` over SKSE `ModEvent` (plus direct `VoiceQuiet` Global fallback if `AruinElowenBanter.esp` isn't installed) so solo idles never talk over your scene and an 8-second breathing buffer runs afterward.
- **Story-safe:** Automatically respects `ElowenStoryActive` / `AruinStoryActive` so banter never interrupts Fireside Stories.
- **Drift-free async pacing:** Uses non-blocking `OnUpdate()` + `Utility.GetCurrentRealTime()` with automatic `MenuMode` pause compensation — zero frame-jitter lag on 1,500-mod lists and zero dialogue-menu deadlocks.

---

## Live Contract Reference (Verified Against Elowen v1.8.5 & Aruin v1.4.5)

### 1. Soft-Lookup FormIDs (`Game.GetFormFromFile(localHex, espName)`)

| Plugin | EditorID | Type | Local FormID | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `ElowenFollower.esp` | `ElowenRef` | `ACHR` (`Actor`) | `0x00FB03` | Elowen's persistent actor reference |
| `ElowenFollower.esp` | `ElowenFollowState` | `GLOB` | `0x015158` | `1` = actively following player |
| `ElowenFollower.esp` | `ElowenAffinity` | `GLOB` | `0x01A63A` | `0–100` friendship / affinity score |
| `ElowenFollower.esp` | `ElowenRomanceStage` | `GLOB` | `0x01A63C` | `0` none, `1` interest, `2` courting, `3` engaged, `4` married |
| `ElowenFollower.esp` | `ElowenVoiceQuiet` | `GLOB` | `0x024A6D` | Set to `1` while speaking to silence Elowen's solo idles |
| `ElowenFollower.esp` | `ElowenStoryActive` | `GLOB` | `0x024BAB` | `1` while Elowen is telling a Fireside Story (do not interrupt) |
| `AruinFollower.esp` | `AruinRef` | `ACHR` (`Actor`) | `0x00AC1D` | Aruin's persistent actor reference |
| `AruinFollower.esp` | `AruinFollowState` | `GLOB` | `0x02098D` | `1` = actively following player |
| `AruinFollower.esp` | `AruinAffinity` | `GLOB` | `0x000801` | `0–100` friendship / affinity score |
| `AruinFollower.esp` | `AruinRomanceStage` | `GLOB` | `0x0267A5` | `0` none, `1` interest, `2` courting, `3` engaged, `4` married |
| `AruinFollower.esp` | `AruinVoiceQuiet` | `GLOB` | `0x02718E` | Set to `1` while speaking to silence Aruin's solo idles |
| `AruinFollower.esp` | `AruinStoryActive` | `GLOB` | `0x027492` | `1` while Aruin is telling Grandmother's Stories (do not interrupt) |

### 2. SKSE `ModEvent` Bus (`AruinElowenBanter.esp` — Optional)

- **`AEBanter_MuteSolo`**: Send before starting a multi-speaker exchange. Holds both `ElowenVoiceQuiet` and `AruinVoiceQuiet` at `1` until released.
- **`AEBanter_UnmuteSolo`**: Send when the exchange finishes. Releases the hold and automatically starts the **8-second post-banter breathing buffer** so neither cousin fires a solo idle immediately afterward.

---

## Included Files

- `Source/Scripts/HafestExtBanter_TemplateScript.psc` — Ready-to-compile async banter controller (pre-verified with `PapyrusCompiler.exe`).
- `Source/Scripts/HafestExtBanter_PlayerAliasScript.psc` — Zero-polling `OnPlayerLoadGame` + `OnLocationChange` event trigger.
- `xEdit/Scaffold_External_Banter_ESL.pas` — SSEEdit `4.1.5f` script that generates a complete `QUST` + `PlayerAlias` + non-Top-Level `DLBR` (`DNAM = 0`) + 3 starter `DIAL`/`INFO` records + strict A–Z `VMAD` bindings in one click.

---

## Quick Start (5 Minutes)

1. In SSEEdit `4.1.5f`, create a new ESL-flagged ESP (master: `Skyrim.esm` + your own follower plugin) and run `xEdit/Scaffold_External_Banter_ESL.pas` on it.
2. Bind `MyFollowerRef` in the generated quest's `VMAD` to your follower's persistent `ACHR` reference.
3. Keep **Quest Dialogue Conditions** empty on your banter quest so both speakers can voice via `Actor.Say()`, and keep all `Say()` topics on the non-Top-Level branch (`DLBR\DNAM = 0`).
4. Compile `HafestExtBanter_TemplateScript.psc` and `HafestExtBanter_PlayerAliasScript.psc` (with SKSE64 sources ahead of vanilla sources), drop your `.fuz` voice files into `Sound\Voice\<YourBridge.esp>\<VoiceType>\`, and run **Other -> Create SEQ File** in SSEEdit.
5. For Elowen or Aruin voice lines in your own patches, download the open-source **Elowen & Aruin Voice / TTS Modder's Kit** on Nexus (`#206506`).
