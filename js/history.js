/**
 * Elowen Voicepack — Full Added History & Live Changelog (history.html)
 * Syncs all dated main-pack mods live from Google Sheets (?action=mods)
 * and merges AnomiMIce's 39 net-new community contributor additions.
 */
(function () {
  "use strict";

  const MODS_API_URL =
    "https://script.google.com/macros/s/AKfycbw5jgSbFaAK15qrjShDemlfkU8MNjKdIqTOsoW3EsUZVubldThzEcn5dTsR7H4S4S6ogA/exec";

  const ANOMIMICE_HISTORY = [
  {
    "n": "Hearthfire Multiple Adoptions",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/3862",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": false
  },
  {
    "n": "Helgen Reborn",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/5673",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": true
  },
  {
    "n": "Loot and Degradation",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/21744",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": false
  },
  {
    "n": "Moon and Star",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/4301",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": false
  },
  {
    "n": "Wheels of Lull (v6.0.0.7)",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/748",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": false
  },
  {
    "n": "Bards Reborn (v5.0)",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/47994",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": false
  },
  {
    "n": "Become a Bard (v6.1.2)",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/2303",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": true
  },
  {
    "n": "The Adventurer's Guild (v1.1)",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/46591",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": false
  },
  {
    "n": "Tools of Kagrenac (v1.62)",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/14168",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": false
  },
  {
    "n": "Convenient Carriages (v6.2.4)",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/12693",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": false
  },
  {
    "n": "On a Crimson Trail (v1.1)",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/52647",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": false
  },
  {
    "n": "Keep it Clean (v3.15a)",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/17846",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": false
  },
  {
    "n": "New Beginnings - Live Another Life Extension SSE",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/4939",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": false
  },
  {
    "n": "Blood on the Ice Redux SE (v2.1.1)",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/6126",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": false
  },
  {
    "n": "Immersive Lap Sitting",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/69697",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": false
  },
  {
    "n": "Astronomer's Loft by the Key",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/38059",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": false
  },
  {
    "n": "Amulet Evangelism",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/34196",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": false
  },
  {
    "n": "Defy the Gardener (v1.1)",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/58079",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": false
  },
  {
    "n": "Followers Can Relax",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/4795",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": false
  },
  {
    "n": "Auto Sleep For Me Now",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.nexusmods.com/skyrimspecialedition/mods/56850",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "Nexus Mods 1",
    "fulfilled": false
  },
  {
    "n": "Animal Mansion Plus SE (v1.1)",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/files/file/13508-animal-mansion-plus-se/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 1",
    "fulfilled": false
  },
  {
    "n": "Balazar's Bitch (v0.95)",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/files/file/29983-adventures-with-balazar-balazars-bitch-beta/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 1",
    "fulfilled": true
  },
  {
    "n": "SexLab Demanding Trainers",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/files/file/12373-sexlab-demanding-trainers/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 1",
    "fulfilled": false
  },
  {
    "n": "SexLab Romance SE (v1.06)",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/files/file/9893-sexlab-romance-se/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 1",
    "fulfilled": true
  },
  {
    "n": "SLSF Fame Comments Reloaded (v1.3)",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/files/file/14089-slsf-fame-comments-reloaded/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 1",
    "fulfilled": false
  },
  {
    "n": "TDF Aggressive Prostitution",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/files/file/5827-sexlab-tdf-prostitution-and-pimping-the-former-aggressive-prostitution-2023/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 1",
    "fulfilled": false
  },
  {
    "n": "SexLab Pay Sex Crime",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/files/file/1816-sexlab-paysexcrime/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 1",
    "fulfilled": false
  },
  {
    "n": "SexLab Bounty",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/files/file/1837-sexlab-sex-bounty/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 1",
    "fulfilled": false
  },
  {
    "n": "Sleep for Credit SE (v1)",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/files/file/9894-sleep-for-credit-se/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 1",
    "fulfilled": false
  },
  {
    "n": "Troubles of Heroine (incl. DB & DG) (v3.0.2)",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/files/file/10454-troubles-of-heroine/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 1",
    "fulfilled": true
  },
  {
    "n": "Prison Overhaul Patched",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/files/file/28554-prison-overhaul-patched-ae/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 1",
    "fulfilled": true
  },
  {
    "n": "Bestial Essence SE (v0.5)",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/files/file/10036-bestial-essence-se/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 2",
    "fulfilled": true
  },
  {
    "n": "SexLab Dialogues",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/files/file/38860-sexlab-dialogues-se-december-2026/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 2",
    "fulfilled": false
  },
  {
    "n": "Sisterhood of Dibella",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/files/file/26037-the-sisterhood-of-dibella-se-december-2026/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 2",
    "fulfilled": false
  },
  {
    "n": "Cum Alchemy",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/files/file/20833-lese-cum-alchemy-remastered/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 3",
    "fulfilled": false
  },
  {
    "n": "Dibella's Love",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/files/file/47915-dibellas-love-vow-of-nudity-beta-leseae/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 3",
    "fulfilled": false
  },
  {
    "n": "Wartimes",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/blogs/entry/20177-wartimes-tweak/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 3",
    "fulfilled": false
  },
  {
    "n": "Remove Your Tats",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/files/file/31435-remove-your-tats-se/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 3",
    "fulfilled": false
  },
  {
    "n": "Reward Your Followers",
    "p": "",
    "d": "2026-12-30",
    "u": "https://www.loverslab.com/files/file/1885-reward-your-followers-v9/",
    "source": "contributor",
    "contributor": "AnomiMIce",
    "pack": "SL Mods 3",
    "fulfilled": false
  }
];

  const searchInput = document.getElementById("histSearchInput");
  const clearBtn = document.getElementById("histClearBtn");
  const sourceBtns = document.querySelectorAll("[data-source]");
  const dateBar = document.getElementById("histDateBar");
  const timelineEl = document.getElementById("histTimeline");
  const summaryEl = document.getElementById("histSummary");
  const mainCountEl = document.getElementById("histMainCount");
  const contribCountEl = document.getElementById("histContribCount");
  const daysCountEl = document.getElementById("histDaysCount");

  let allEntries = [];
  let activeSource = "all";
  let activeDate = "all";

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
    if (url.includes("subscribestar.")) return "SubscribeStar ↗";
    if (url.includes("kaidanmod.com")) return "Kaidanmod.com ↗";
    if (url.includes("itch.io")) return "Itch.io ↗";
    if (url.includes("patreon.com")) return "Patreon ↗";
    return "Mod Page ↗";
  }

  function formatDateHeading(iso) {
    const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return iso || "Undated";
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return `${months[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}`;
  }

  function formatShortDate(iso) {
    const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return iso;
    const shortM = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${shortM[Number(m[2]) - 1]} ${Number(m[3])}`;
  }

  function buildDatePills() {
    const dates = [...new Set(allEntries.map((e) => e.d).filter(Boolean))].sort((a, b) => b.localeCompare(a));
    daysCountEl.textContent = String(dates.length);

    dateBar.innerHTML = '<span class="hist-date-label">Jump to date:</span>';
    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "hist-date-pill" + (activeDate === "all" ? " active" : "");
    allBtn.textContent = "All Dates";
    allBtn.addEventListener("click", () => {
      activeDate = "all";
      syncDateButtons();
      render();
    });
    dateBar.appendChild(allBtn);

    dates.forEach((d) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hist-date-pill" + (activeDate === d ? " active" : "");
      btn.dataset.date = d;
      btn.textContent = formatShortDate(d);
      btn.title = formatDateHeading(d);
      btn.addEventListener("click", () => {
        activeDate = activeDate === d ? "all" : d;
        syncDateButtons();
        render();
      });
      dateBar.appendChild(btn);
    });
  }

  function syncDateButtons() {
    dateBar.querySelectorAll(".hist-date-pill").forEach((btn) => {
      const bd = btn.dataset.date || "all";
      btn.classList.toggle("active", bd === activeDate);
    });
  }

  function render() {
    const q = searchInput.value.trim();
    const qLow = q.toLowerCase();
    clearBtn.classList.toggle("visible", q.length > 0);

    const filtered = allEntries.filter((e) => {
      if (activeSource !== "all" && e.source !== activeSource) return false;
      if (activeDate !== "all" && e.d !== activeDate) return false;
      if (qLow) {
        const hay = `${e.n} ${e.p} ${e.d} ${e.contributor || "hafest main"} ${e.pack || ""} ${e.u || ""}`.toLowerCase();
        return hay.includes(qLow);
      }
      return true;
    });

    summaryEl.innerHTML = `Showing <strong>${filtered.length}</strong> of <strong>${allEntries.length}</strong> dated additions`;

    if (filtered.length === 0) {
      timelineEl.innerHTML = `
        <div class="empty-state" style="padding:36px 16px;">
          <h3>No matching additions found</h3>
          <p>Try clearing the search query or switching the source/date filters above.</p>
        </div>
      `;
      return;
    }

    // Group by date descending
    const groups = new Map();
    filtered.forEach((item) => {
      const key = item.d || "Undated";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    });

    const sortedDates = [...groups.keys()].sort((a, b) => b.localeCompare(a));

    timelineEl.innerHTML = sortedDates
      .map((dateKey) => {
        const items = groups.get(dateKey);
        // Main pack first, then contributor (with fulfilled requests surfaced first within contributor)
        items.sort((a, b) => {
          if (a.source !== b.source) return a.source === "main" ? -1 : 1;
          if (a.fulfilled !== b.fulfilled) return a.fulfilled ? -1 : 1;
          return a.n.localeCompare(b.n);
        });

        const mainCnt = items.filter((i) => i.source === "main").length;
        const contribCnt = items.filter((i) => i.source === "contributor").length;
        const badges = [];
        if (mainCnt > 0) badges.push(`<span class="hist-day-count">${mainCnt} Main Pack</span>`);
        if (contribCnt > 0) badges.push(`<span class="hist-day-count is-teal">${contribCnt} By AnomiMIce</span>`);

        const cardsHtml = items
          .map((m) => {
            if (m.source === "contributor") {
              const modLink = m.u
                ? `<a class="mod-link" href="${escapeHtml(m.u)}" target="_blank" rel="noopener noreferrer">${getLinkLabel(m.u)}</a>`
                : "";
              const fulfilledBadge = m.fulfilled
                ? '<span class="fulfilled-pill">Fulfilled Request</span>'
                : "";
              return `
                <div class="changelog-card is-contributor">
                  <div class="changelog-left">
                    <span class="changelog-date">${escapeHtml(m.d)}</span>
                    <div class="changelog-info">
                      <div class="changelog-title">${highlight(m.n, q)}</div>
                      <div class="changelog-meta-row">
                        <span class="contributor-pill">By ${escapeHtml(m.contributor)}</span>
                        <span class="contributor-pack-pill">${escapeHtml(m.pack)}</span>
                        ${fulfilledBadge}
                      </div>
                    </div>
                  </div>
                  <div class="req-actions" style="display:flex; gap:8px; flex-wrap:wrap;">
                    <a class="mod-link is-contributor-link" href="anomimice.html">Get Pack →</a>
                    ${modLink}
                  </div>
                </div>
              `;
            }

            const modLink = m.u
              ? `<a class="mod-link" href="${escapeHtml(m.u)}" target="_blank" rel="noopener noreferrer">${getLinkLabel(m.u)}</a>`
              : `<span class="no-link">—</span>`;
            return `
              <div class="changelog-card">
                <div class="changelog-left">
                  <span class="changelog-date">${escapeHtml(m.d)}</span>
                  <div class="changelog-info">
                    <div class="changelog-title">${highlight(m.n || m.p, q)}</div>
                    <div class="plugin-cell">
                      <code class="plugin-code changelog-plugin">${highlight(m.p, q)}</code>
                      <button type="button" class="copy-btn" data-copy="${escapeHtml(m.p)}">Copy</button>
                    </div>
                  </div>
                </div>
                <div class="req-actions">
                  ${modLink}
                </div>
              </div>
            `;
          })
          .join("");

        return `
          <section class="hist-day-group" id="day-${escapeHtml(dateKey)}">
            <div class="hist-day-head">
              <h2 class="hist-day-title">${escapeHtml(formatDateHeading(dateKey))}</h2>
              <div class="hist-day-meta">${badges.join("")}</div>
            </div>
            <div class="changelog-list">
              ${cardsHtml}
            </div>
          </section>
        `;
      })
      .join("");
  }

  timelineEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".copy-btn");
    if (!btn) return;
    const text = btn.getAttribute("data-copy");
    navigator.clipboard.writeText(text).then(() => {
      btn.textContent = "Copied!";
      btn.classList.add("copied");
      setTimeout(() => {
        btn.textContent = "Copy";
        btn.classList.remove("copied");
      }, 1400);
    });
  });

  searchInput.addEventListener("input", render);
  clearBtn.addEventListener("click", () => {
    searchInput.value = "";
    searchInput.focus();
    render();
  });

  sourceBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeSource = btn.dataset.source || "all";
      sourceBtns.forEach((b) => b.classList.toggle("active", b === btn));
      render();
    });
  });

  async function loadHistory() {
    let mainDated = [];
    try {
      const sep = MODS_API_URL.includes("?") ? "&" : "?";
      const resp = await fetch(`${MODS_API_URL}${sep}action=mods&_t=${Date.now()}`, { cache: "no-store" });
      if (!resp.ok) throw new Error("API error");
      const data = await resp.json();
      const rawMods = Array.isArray(data) ? data : (data && Array.isArray(data.mods) ? data.mods : []);
      mainDated = rawMods
        .filter((m) => m && m.d && String(m.d).trim())
        .map((m) => ({
          p: String(m.p || "").trim(),
          n: String(m.n || m.p || "").trim(),
          d: String(m.d || "").trim(),
          u: String(m.u || "").trim(),
          source: "main",
          contributor: "Hafest",
          pack: "Main Pack",
          fulfilled: false,
        }));
    } catch (err) {
      mainDated = [];
    }

    allEntries = [...mainDated, ...ANOMIMICE_HISTORY];
    mainCountEl.textContent = String(mainDated.length);
    contribCountEl.textContent = String(ANOMIMICE_HISTORY.length);
    buildDatePills();
    render();
  }

  loadHistory();

  // Hidden Session Visit Tracker
  (function trackVisit() {
    if (!MODS_API_URL) return;
    const page = location.pathname || "/history.html";
    const key = "elowen_visited_" + page;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    fetch(MODS_API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "visit", page }),
      keepalive: true,
    }).catch(() => {});
  })();
})();
