#!/usr/bin/env python3
"""
sync_site_anomimice_tab.py
==========================
Losslessly wires the new "AnomiMIce's Additions" tab into all 7 existing HTML pages
in your local Hafest-Works GitHub Pages folder:
  1. Adds <link rel="stylesheet" href="css/nav-wrap.css" /> right after css/styles.css
  2. Adds <a class="nav-link" href="anomimice.html">AnomiMIce's Additions</a> right after Voicepack
  3. Adds a compact AnomiMIce contributor spotlight banner inside voicepack.html
     right below the 3 Nexus Voicepack download cards.

Safe & idempotent: re-running skips any page that is already updated.
Run from a separate workfolder (never keep .py files inside the GitHub Pages repo):
    python sync_site_anomimice_tab.py --site-dir "D:\path\to\Elowen-Voicepack"
"""

import argparse
import os
import re
import sys

TARGET_PAGES = [
    "index.html",
    "voicepack.html",
    "follower.html",
    "aruin.html",
    "banter.html",
    "updates.html",
    "community.html",
]

NAV_CSS_LINK = '<link rel="stylesheet" href="css/nav-wrap.css" />'
NAV_TAB_LINK = '<a class="nav-link" href="anomimice.html">AnomiMIce\'s Additions</a>'

VOICEPACK_CALLOUT_MARKER = 'id="anomimiceSpotlightBanner"'
VOICEPACK_CALLOUT_HTML = """
      <div id="anomimiceSpotlightBanner" style="margin-top:14px; padding:14px 16px; border-radius:10px; border:1px solid rgba(61, 230, 198, 0.38); background:linear-gradient(90deg, rgba(61, 230, 198, 0.10), rgba(212, 175, 106, 0.08)); display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px;">
        <div>
          <div style="font-family:'JetBrains Mono',monospace; font-size:0.72rem; letter-spacing:0.08em; text-transform:uppercase; color:#3de6c6; margin-bottom:2px;">First Community Contributor · 39 Net-New Mods</div>
          <div style="font-size:0.92rem; color:#edf2fb; line-height:1.45;">
            Want even more coverage? Check out <strong>AnomiMIce's Additions</strong> — 4 extra DBReV Elowen FOMODs covering 45 additional Nexus &amp; LoversLab mods (<em>Helgen Reborn</em>, <em>Wheels of Lull</em>, <em>Bards Reborn</em>, and more).
          </div>
        </div>
        <a class="mod-link" href="anomimice.html" style="flex-shrink:0;">Browse AnomiMIce's Additions →</a>
      </div>"""


def patch_html(filepath, is_voicepack=False):
    with open(filepath, "r", encoding="utf-8") as f:
        original = f.read()

    updated = original
    changes = []

    # 1. Inject css/nav-wrap.css right after css/styles.css
    if "css/nav-wrap.css" not in updated:
        m_css = re.search(r'([ \t]*)(<link\s+rel="stylesheet"\s+href="css/styles\.css"\s*/?>)', updated)
        if not m_css:
            raise RuntimeError(f"{os.path.basename(filepath)}: could not find css/styles.css link")
        indent = m_css.group(1)
        replacement = f"{m_css.group(0)}\n{indent}{NAV_CSS_LINK}"
        updated = updated[:m_css.start()] + replacement + updated[m_css.end():]
        changes.append("added css/nav-wrap.css")

    # 2. Inject AnomiMIce's Additions nav tab right after Voicepack link
    if 'href="anomimice.html"' not in updated:
        m_nav = re.search(
            r'([ \t]*)(<a\s+class="nav-link(?:\s+active)?"\s+href="voicepack\.html">Voicepack</a>)',
            updated,
        )
        if not m_nav:
            raise RuntimeError(f"{os.path.basename(filepath)}: could not find Voicepack nav link")
        indent = m_nav.group(1)
        replacement = f"{m_nav.group(0)}\n{indent}{NAV_TAB_LINK}"
        updated = updated[:m_nav.start()] + replacement + updated[m_nav.end():]
        changes.append("added nav tab")

    # 3. On voicepack.html, add the contributor callout right before </section> of #voicepackDownloads
    if is_voicepack and VOICEPACK_CALLOUT_MARKER not in updated:
        m_sec = re.search(
            r'(<section[^>]*id="voicepackDownloads"[\s\S]*?)(\n[ \t]*</section>)',
            updated,
        )
        if m_sec:
            updated = (
                updated[:m_sec.start(2)]
                + VOICEPACK_CALLOUT_HTML
                + updated[m_sec.start(2):]
            )
            changes.append("added AnomiMIce spotlight banner")

    if updated != original:
        with open(filepath, "w", encoding="utf-8", newline="") as f:
            f.write(updated)
        return changes
    return []


def main():
    parser = argparse.ArgumentParser(description="Wire AnomiMIce's Additions tab into all Hafest-Works site HTML pages.")
    parser.add_argument(
        "--site-dir",
        required=True,
        help="Path to your local Elowen-Voicepack GitHub Pages folder (containing index.html).",
    )
    args = parser.parse_args()

    site_dir = os.path.abspath(args.site_dir)
    if not os.path.isdir(site_dir):
        print(f"ERROR: Site directory not found: {site_dir}")
        sys.exit(1)

    if os.path.dirname(site_dir) == site_dir:
        print("ERROR: Refusing to run directly on a root drive directory.")
        sys.exit(1)

    # Verify new drop-in files exist in site_dir
    required_new = [
        "anomimice.html",
        os.path.join("js", "anomimice.js"),
        os.path.join("css", "nav-wrap.css"),
    ]
    missing_new = [rel for rel in required_new if not os.path.isfile(os.path.join(site_dir, rel))]
    if missing_new:
        print("WARNING: Extract the site_files/ folder from the ZIP into your site folder first!")
        print("Missing:", ", ".join(missing_new))

    print(f"Updating navigation across {site_dir}...\n")
    for page in TARGET_PAGES:
        full_path = os.path.join(site_dir, page)
        if not os.path.isfile(full_path):
            print(f"  [MISS] {page} (not found)")
            continue
        changes = patch_html(full_path, is_voicepack=(page == "voicepack.html"))
        if changes:
            print(f"  [OK]   {page}: {', '.join(changes)}")
        else:
            print(f"  [SKIP] {page}: already up to date")

    print("\nDone! You can now push your updated site folder with Hafest_Site_Deployer.exe.")


if __name__ == "__main__":
    main()
