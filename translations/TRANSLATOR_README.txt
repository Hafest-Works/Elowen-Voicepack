Hafest-Works Skyrim SE Follower Suite — Community Translator Guide
===================================================================
Mods covered:
  - ElowenFollower_Translation_Template.csv    (ElowenFollower.esp + MCM)
  - AruinFollower_Translation_Template.csv     (AruinFollower.esp + MCM)
  - AruinElowenBanter_Translation_Template.csv (AruinElowenBanter.esp)

All CSV files are encoded in UTF-8 with BOM so Microsoft Excel, Google Sheets,
and LibreOffice Calc open Japanese, Chinese, Russian, Korean, German, French,
Spanish, and other scripts cleanly with zero garbled characters.

HOW TO TRANSLATE (3 SIMPLE STEPS)
---------------------------------
1. Open the .csv file in Google Sheets, LibreOffice Calc, or Excel.
2. Fill in ONLY the "Translation" column (column H).
   - Do NOT edit the "Key" column (column A) — our compiler uses it to build
     your zero-slot ESL patch and translated MCM menu automatically.
   - Leave rows blank if you intentionally want them to stay in English
     (for example, the optional Custom Name Bank character names at the bottom
     of Aruin's CSV — though translating the 20 Pet Names & Titles is highly
     recommended!).
   - Use "Translator_Notes" (column I) for any questions or notes to Hafest.
3. Export/Save as UTF-8 CSV and upload it right back on the Community Project
   page with your preferred credit handle/link!
   - Prefer to host your own Nexus page instead? Totally fine — everything is
     open-source ("take what you need, build something greater!").
   - Don't want to maintain a separate Nexus mod page? Upload your CSV back on
     the site and Hafest will compile, error-check, and bundle your translation
     straight into the official FOMOD installer with full credit to you!

IMPORTANT FORMATTING RULES
--------------------------
- Keep placeholders verbatim: e.g., {0} in MCM sliders ("{0} days"), <mag>/<dur>
  in magic effects.
- Keep Book / Letter HTML tags verbatim: e.g., <font face='$HandwrittenFont'>,
  </font>, <br>, <p>, <img>. Translate only the readable text between tags.
- Avoid raw semicolons if unneeded, and keep dialogue natural for spoken lines
  (all English .fuz voice audio remains untouched; your CSV translates subtitles,
  dialogue menus, books/letters, quests, items, and MCM menus).

CHARACTER & TONE CHEAT SHEET (FOR PRONOUNS & REGISTER)
------------------------------------------------------
* ELOWEN (female Lilmothiit, ~250 yrs old, elder distant cousin to Aruin):
  - Breezy, witty, perceptive, playfully teasing, adventurous traveler.
  - Kept her fox tail proudly; NOT a sheltered bookworm.
  - Speaks casually and affectionately with Aruin (warm cousin teasing).
* ARUIN (male Lilmothiit, ~200 yrs old, younger cousin, newcomer to Skyrim):
  - Warm, steady, deeply protective Vanguard Tank ("pay forward the kindness").
  - Raised by Grandmother (Elowen's mother, who is alive and well in present tense).
  - Cut his tail per enclave custom for family safety (zero bitterness toward Elowen).
  - Polite and grounded early on; deeply tender and devoted in Romance Stages 3-4.
* RELATIONSHIP TIERS (check the "Relationship_Tier" column!):
  - General / Platonic     : Friendly traveling companion tone.
  - Affinity 50+           : Closer confidences (enclave/tail history unlocked).
  - Romance: Stage 1       : Early spark / light flirting.
  - Romance: Stage 2       : Courting — warm & affectionate, NO spouse pet names yet.
  - Romance: Stage 3-4     : Engaged / Married — full romantic intimacy & pet names.

Thank you for helping bring Elowen & Aruin to players around the world!
