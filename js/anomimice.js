/**
 * AnomiMIce's Additions — Community Contributor DBReV Voice Packs Directory
 * Handles:
 * - Pack Overview Card Filtering & Pill Filters (4 FOMOD Installers, 45 Mods)
 * - Instant Search with Match Highlighting & "Net-New Only" Toggle (39 Net-New)
 * - Hidden Session Visit Tracker (Main Hafest-Works Google Sheet Visits Tab)
 */
(function () {
  "use strict";

  const VISIT_API_URL =
    "https://script.google.com/macros/s/AKfycbw5jgSbFaAK15qrjShDemlfkU8MNjKdIqTOsoW3EsUZVubldThzEcn5dTsR7H4S4S6ogA/exec";

  const PACK_META = {
    nexus1: { label: "Nexus Mods 1", badgeClass: "am-pack-nexus", adult: false },
    sl1: { label: "SL Mods 1", badgeClass: "am-pack-sl", adult: true },
    sl2: { label: "SL Mods 2", badgeClass: "am-pack-sl", adult: true },
    sl3: { label: "SL Mods 3", badgeClass: "am-pack-sl", adult: true },
  };

  // Complete 45-mod catalog across AnomiMIce's 4 DBReV Elowen FOMOD installers
  // status: "new" (net-new beyond main pack) | "overlap" (already in main pack) | "check" (check plugin variant)
  const ADDITIONS = [
    // --- DBReV Elowen Nexus Mods 1 (23 mods: 20 net-new, 1 overlap, 2 check) ---
    { pack: "nexus1", name: "Hearthfire Multiple Adoptions", ver: "", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/3862" },
    { pack: "nexus1", name: "Helgen Reborn", ver: "", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/5673" },
    { pack: "nexus1", name: "Loot and Degradation", ver: "", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/21744" },
    { pack: "nexus1", name: "Moon and Star", ver: "", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/4301" },
    { pack: "nexus1", name: "Nether's Follower Framework", ver: "", status: "overlap", note: "Already covered in main pack (nwsFollowerFramework.esp) — safe to skip in FOMOD.", url: "https://www.nexusmods.com/skyrimspecialedition/mods/55653" },
    { pack: "nexus1", name: "Wheels of Lull", ver: "v6.0.0.7", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/748" },
    { pack: "nexus1", name: "Bards Reborn", ver: "v5.0", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/47994" },
    { pack: "nexus1", name: "Become a Bard", ver: "v6.1.2", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/2303" },
    { pack: "nexus1", name: "The Adventurer's Guild", ver: "v1.1", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/46591" },
    { pack: "nexus1", name: "Tools of Kagrenac", ver: "v1.62", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/14168" },
    { pack: "nexus1", name: "Convenient Carriages", ver: "v6.2.4", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/12693" },
    { pack: "nexus1", name: "On a Crimson Trail", ver: "v1.1", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/52647" },
    { pack: "nexus1", name: "Keep it Clean", ver: "v3.15a", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/17846" },
    { pack: "nexus1", name: "Thugs Not Assassins Extended", ver: "v1.2", status: "check", note: "Main pack covers base ThugsNotAssassins.esp — check if you run the Extended edition.", url: "https://www.nexusmods.com/skyrimspecialedition/mods/87634" },
    { pack: "nexus1", name: "New Beginnings - Live Another Life Extension SSE", ver: "", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/4939" },
    { pack: "nexus1", name: "Blood on the Ice Redux SE", ver: "v2.1.1", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/6126" },
    { pack: "nexus1", name: "Wounds Add-Ons - Healers - Spells - Patches", ver: "v1.01", status: "check", note: "Main pack includes Wounds-Addon.esp — check plugin overlap if installing both.", url: "https://www.nexusmods.com/skyrimspecialedition/mods/31088" },
    { pack: "nexus1", name: "Immersive Lap Sitting", ver: "", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/69697" },
    { pack: "nexus1", name: "Astronomer's Loft by the Key", ver: "", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/38059" },
    { pack: "nexus1", name: "Amulet Evangelism", ver: "", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/34196" },
    { pack: "nexus1", name: "Defy the Gardener", ver: "v1.1", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/58079" },
    { pack: "nexus1", name: "Followers Can Relax", ver: "", status: "new", note: "", url: "https://www.nexusmods.com/skyrimspecialedition/mods/4795" },
    { pack: "nexus1", name: "Auto Sleep For Me Now", ver: "", status: "new", note: "Main pack only covers the Kaidan patch — this adds the main mod.", url: "https://www.nexusmods.com/skyrimspecialedition/mods/56850" },

    // --- DBReV Elowen SL Mods 1 (12 mods: 11 net-new, 1 overlap) ---
    { pack: "sl1", name: "Animal Mansion Plus SE", ver: "v1.1", status: "new", note: "", url: "https://www.loverslab.com/files/file/13508-animal-mansion-plus-se/" },
    { pack: "sl1", name: "Balazar's Bitch", ver: "v0.95", status: "new", note: "", url: "https://www.loverslab.com/files/file/29983-adventures-with-balazar-balazars-bitch-beta/" },
    { pack: "sl1", name: "SexLab Demanding Trainers", ver: "", status: "new", note: "", url: "https://www.loverslab.com/files/file/12373-sexlab-demanding-trainers/" },
    { pack: "sl1", name: "SexLab Romance SE", ver: "v1.06", status: "new", note: "", url: "https://www.loverslab.com/files/file/9893-sexlab-romance-se/" },
    { pack: "sl1", name: "Devious Devices (Integration lines)", ver: "", status: "overlap", note: "Already covered in main pack (Devious Devices - Integration.esm) — safe to skip.", url: "" },
    { pack: "sl1", name: "SLSF Fame Comments Reloaded", ver: "v1.3", status: "new", note: "", url: "https://www.loverslab.com/files/file/14089-slsf-fame-comments-reloaded/" },
    { pack: "sl1", name: "TDF Aggressive Prostitution", ver: "", status: "new", note: "", url: "https://www.loverslab.com/files/file/5827-sexlab-tdf-prostitution-and-pimping-the-former-aggressive-prostitution-2023/" },
    { pack: "sl1", name: "SexLab Pay Sex Crime", ver: "", status: "new", note: "", url: "https://www.loverslab.com/files/file/1816-sexlab-paysexcrime/" },
    { pack: "sl1", name: "SexLab Bounty", ver: "", status: "new", note: "", url: "https://www.loverslab.com/files/file/1837-sexlab-sex-bounty/" },
    { pack: "sl1", name: "Sleep for Credit SE", ver: "v1", status: "new", note: "", url: "https://www.loverslab.com/files/file/9894-sleep-for-credit-se/" },
    { pack: "sl1", name: "Troubles of Heroine (incl. DB & DG)", ver: "v3.0.2", status: "new", note: "", url: "https://www.loverslab.com/files/file/10454-troubles-of-heroine/" },
    { pack: "sl1", name: "Prison Overhaul Patched", ver: "", status: "new", note: "", url: "https://www.loverslab.com/files/file/28554-prison-overhaul-patched-ae/" },

    // --- DBReV Elowen SL Mods 2 (4 mods: 3 net-new, 1 overlap) ---
    { pack: "sl2", name: "Bestial Essence SE", ver: "v0.5", status: "new", note: "", url: "https://www.loverslab.com/files/file/10036-bestial-essence-se/" },
    { pack: "sl2", name: "SexLab Dialogues", ver: "", status: "new", note: "", url: "https://www.loverslab.com/files/file/38860-sexlab-dialogues-se-december-2026/" },
    { pack: "sl2", name: "Sisterhood of Dibella", ver: "", status: "new", note: "", url: "https://www.loverslab.com/files/file/26037-the-sisterhood-of-dibella-se-december-2026/" },
    { pack: "sl2", name: "Animal Mansion Reborn", ver: "", status: "overlap", note: "Already included in Hafest's main Nexus pack (also noted by AnomiMIce).", url: "" },

    // --- DBReV Elowen SL Mods 3 (6 mods: 5 net-new, 1 check) ---
    { pack: "sl3", name: "Cum Alchemy", ver: "", status: "new", note: "", url: "https://www.loverslab.com/files/file/20833-lese-cum-alchemy-remastered/" },
    { pack: "sl3", name: "Dibella's Love", ver: "", status: "new", note: "", url: "https://www.loverslab.com/files/file/47915-dibellas-love-vow-of-nudity-beta-leseae/" },
    { pack: "sl3", name: "Wartimes", ver: "", status: "new", note: "", url: "https://www.loverslab.com/blogs/entry/20177-wartimes-tweak/" },
    { pack: "sl3", name: "Remove Your Tats", ver: "", status: "new", note: "", url: "https://www.loverslab.com/files/file/31435-remove-your-tats-se/" },
    { pack: "sl3", name: "Reward Your Followers", ver: "", status: "new", note: "", url: "https://www.loverslab.com/files/file/1885-reward-your-followers-v9/" },
    { pack: "sl3", name: "SexLab Solutions Revisited", ver: "", status: "check", note: "Main pack covers SexLab_Solutions.esp — check if Revisited uses a separate plugin.", url: "https://www.loverslab.com/files/file/10742-sexlab-solutions-revisited-se/" },
  ];

  const searchInput = document.getElementById("amSearchInput");
  const clearBtn = document.getElementById("amClearBtn");
  const netNewToggle = document.getElementById("amNetNewBtn");
  const packFilterBtns = document.querySelectorAll("[data-pack-filter]");
  const packCards = document.querySelectorAll("[data-pack-card]");
  const tableBody = document.getElementById("amTableBody");
  const emptyState = document.getElementById("amEmptyState");
  const resultsSummary = document.getElementById("amResultsSummary");

  let activePack = "all";
  let netNewOnly = false;

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, function (s) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[s];
    });
  }

  function highlight(text, q) {
    const safe = escapeHtml(text);
    if (!q) return safe;
    const escapedQ = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return safe.replace(new RegExp("(" + escapedQ + ")", "ig"), "<mark>$1</mark>");
  }

  function getLinkLabel(url) {
    if (!url) return "";
    if (url.includes("nexusmods.com")) return "Nexus Mods ↗";
    if (url.includes("loverslab.com")) return "LoversLab ↗";
    return "Mod Page ↗";
  }

  function getStatusBadge(status) {
    if (status === "new") {
      return '<span class="am-status-pill is-new">Net-New Addition</span>';
    }
    if (status === "overlap") {
      return '<span class="am-status-pill is-overlap">In Main Pack</span>';
    }
    return '<span class="am-status-pill is-check">Check Variant</span>';
  }

  function syncPackButtons() {
    packFilterBtns.forEach(function (btn) {
      const match = btn.getAttribute("data-pack-filter") === activePack;
      btn.classList.toggle("active", match);
      btn.setAttribute("aria-pressed", String(match));
    });
    packCards.forEach(function (card) {
      const match = card.getAttribute("data-pack-card") === activePack;
      card.classList.toggle("is-selected", match);
    });
  }

  function render() {
    if (!tableBody) return;
    const q = searchInput ? searchInput.value.trim() : "";
    const qLower = q.toLowerCase();
    if (clearBtn) clearBtn.classList.toggle("visible", q.length > 0);

    const filtered = ADDITIONS.filter(function (item) {
      if (activePack !== "all" && item.pack !== activePack) return false;
      if (netNewOnly && item.status !== "new") return false;
      if (qLower) {
        const packLabel = (PACK_META[item.pack] && PACK_META[item.pack].label) || "";
        return (
          item.name.toLowerCase().includes(qLower) ||
          item.ver.toLowerCase().includes(qLower) ||
          packLabel.toLowerCase().includes(qLower) ||
          item.note.toLowerCase().includes(qLower)
        );
      }
      return true;
    });

    if (resultsSummary) {
      resultsSummary.innerHTML =
        "Showing <strong>" + filtered.length + "</strong> of <strong>" + ADDITIONS.length + "</strong> mods in AnomiMIce's packs";
    }

    if (filtered.length === 0) {
      tableBody.innerHTML = "";
      if (emptyState) emptyState.style.display = "block";
      return;
    }
    if (emptyState) emptyState.style.display = "none";

    const frag = document.createDocumentFragment();
    filtered.forEach(function (item) {
      const meta = PACK_META[item.pack] || { label: item.pack, badgeClass: "" };
      const tr = document.createElement("tr");
      const verHtml = item.ver ? ' <span class="am-ver-tag">' + highlight(item.ver, q) + "</span>" : "";
      const noteHtml = item.note ? '<div class="am-mod-note">' + highlight(item.note, q) + "</div>" : "";
      const linkHtml = item.url
        ? '<a class="mod-link" href="' + escapeHtml(item.url) + '" target="_blank" rel="noopener noreferrer">' + getLinkLabel(item.url) + "</a>"
        : '<span class="no-link">Included in FOMOD</span>';

      tr.innerHTML =
        '<td class="am-col-mod">' +
          '<div class="am-mod-title">' + highlight(item.name, q) + verHtml + "</div>" +
          noteHtml +
        "</td>" +
        '<td class="am-col-pack"><span class="am-pack-badge ' + meta.badgeClass + '">' + escapeHtml(meta.label) + "</span></td>" +
        '<td class="am-col-status">' + getStatusBadge(item.status) + "</td>" +
        '<td class="col-link">' + linkHtml + "</td>";

      frag.appendChild(tr);
    });

    tableBody.innerHTML = "";
    tableBody.appendChild(frag);
  }

  packFilterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activePack = btn.getAttribute("data-pack-filter") || "all";
      syncPackButtons();
      render();
    });
  });

  packCards.forEach(function (card) {
    card.addEventListener("click", function () {
      const target = card.getAttribute("data-pack-card") || "all";
      activePack = activePack === target ? "all" : target;
      syncPackButtons();
      render();
      const dirEl = document.getElementById("additionsDirectory");
      if (dirEl) dirEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  if (searchInput) searchInput.addEventListener("input", render);
  if (clearBtn && searchInput) {
    clearBtn.addEventListener("click", function () {
      searchInput.value = "";
      searchInput.focus();
      render();
    });
  }
  if (netNewToggle) {
    netNewToggle.addEventListener("click", function () {
      netNewOnly = !netNewOnly;
      netNewToggle.classList.toggle("active", netNewOnly);
      netNewToggle.setAttribute("aria-pressed", String(netNewOnly));
      render();
    });
  }

  syncPackButtons();
  render();

  // Hidden Session Visit Tracker (synced with main Hafest-Works Google Sheet Visits tab)
  (function trackVisit() {
    if (!VISIT_API_URL) return;
    const page = location.pathname || "/anomimice.html";
    const key = "elowen_visited_" + page;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch (_) {}
    fetch(VISIT_API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "visit", page: page }),
      keepalive: true,
    }).catch(function () {});
  })();
})();
