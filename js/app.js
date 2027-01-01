const searchInput = document.getElementById('searchInput');
const clearBtn = document.getElementById('clearBtn');
const linksOnlyBtn = document.getElementById('linksOnlyBtn');
const azBar = document.getElementById('azBar');
const tableBody = document.getElementById('tableBody');
const emptyState = document.getElementById('emptyState');
const resultsSummary = document.getElementById('resultsSummary');
let activeLetter = 'ALL';
let linksOnly = false;
const letters = ['ALL', '0-9', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];

function rebuildModIndex() {
  document.getElementById('totalCount').textContent = MODS.length;
  document.getElementById('linkedCount').textContent = MODS.filter(m => m.u).length;

  const letterCounts = {};
  MODS.forEach(m => {
    const ch = (m.p[0] || '').toUpperCase();
    const key = /[A-Z]/.test(ch) ? ch : '0-9';
    letterCounts[key] = (letterCounts[key] || 0) + 1;
  });

  if (activeLetter !== 'ALL' && !letterCounts[activeLetter]) {
    activeLetter = 'ALL';
  }

  azBar.innerHTML = '';
  letters.forEach(l => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'az-btn' + (l === activeLetter ? ' active' : '');
    btn.textContent = l === 'ALL' ? 'All' : l;
    if (l !== 'ALL' && !letterCounts[l]) btn.disabled = true;
    btn.addEventListener('click', () => {
      activeLetter = l;
      azBar.querySelectorAll('.az-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      render();
    });
    azBar.appendChild(btn);
  });
}

rebuildModIndex();

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
}

function highlight(text, q) {
  const safe = escapeHtml(text);
  if (!q) return safe;
  const escapedQ = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return safe.replace(new RegExp('(' + escapedQ + ')', 'ig'), '<mark>$1</mark>');
}

function getLinkLabel(url) {
  if (!url) return '';
  if (url.includes('nexusmods.com')) return 'Nexus Mods ↗';
  if (url.includes('kaidanmod.com')) return 'Kaidanmod.com ↗';
  if (url.includes('loverslab.com')) return 'LoversLab ↗';
  if (url.includes('subscribestar.')) return 'SubscribeStar ↗';
  if (url.includes('uesp.net')) return 'UESP Wiki ↗';
  return 'Mod Page ↗';
}

function render() {
  const q = searchInput.value.trim();
  const qLower = q.toLowerCase();
  clearBtn.classList.toggle('visible', q.length > 0);

  const filtered = MODS.filter(m => {
    if (linksOnly && !m.u) return false;
    if (activeLetter !== 'ALL') {
      const ch = (m.p[0] || '').toUpperCase();
      const bucket = /[A-Z]/.test(ch) ? ch : '0-9';
      if (bucket !== activeLetter) return false;
    }
    if (qLower) {
      return (
        m.p.toLowerCase().includes(qLower) ||
        m.n.toLowerCase().includes(qLower) ||
        (m.u && m.u.toLowerCase().includes(qLower))
      );
    }
    return true;
  });

  resultsSummary.innerHTML = `Showing <strong>${filtered.length}</strong> of <strong>${MODS.length}</strong> covered plugins`;

  if (filtered.length === 0) {
    tableBody.innerHTML = '';
    emptyState.style.display = 'block';
    return;
  }
  emptyState.style.display = 'none';

  const frag = document.createDocumentFragment();
  filtered.forEach(m => {
    const tr = document.createElement('tr');
    const linkHtml = m.u
      ? `<a class="mod-link" href="${escapeHtml(m.u)}" target="_blank" rel="noopener noreferrer">${getLinkLabel(m.u)}</a>`
      : `<span class="no-link">—</span>`;

    tr.innerHTML = `
      <td class="col-plugin">
        <div class="plugin-cell">
          <code class="plugin-code">${highlight(m.p, q)}</code>
          <button type="button" class="copy-btn" data-copy="${escapeHtml(m.p)}">Copy</button>
        </div>
      </td>
      <td class="col-name"><span class="mod-name">${highlight(m.n, q)}</span></td>
      <td class="col-link">${linkHtml}</td>
    `;
    frag.appendChild(tr);
  });

  tableBody.innerHTML = '';
  tableBody.appendChild(frag);
}

tableBody.addEventListener('click', e => {
  const btn = e.target.closest('.copy-btn');
  if (!btn) return;
  const text = btn.getAttribute('data-copy');
  navigator.clipboard.writeText(text).then(() => {
    btn.textContent = 'Copied!';
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = 'Copy';
      btn.classList.remove('copied');
    }, 1400);
  });
});

searchInput.addEventListener('input', render);
clearBtn.addEventListener('click', () => {
  searchInput.value = '';
  searchInput.focus();
  render();
});
linksOnlyBtn.addEventListener('click', () => {
  linksOnly = !linksOnly;
  linksOnlyBtn.classList.toggle('active', linksOnly);
  linksOnlyBtn.setAttribute('aria-pressed', String(linksOnly));
  render();
});


// ============================================================
// ELEVENLABS CREDIT TRACKER & PAYPAL CONFIG
// ============================================================
// 1. Replace with your real PayPal Donate or PayPal.me URL:
const PAYPAL_DONATE_URL = "https://www.paypal.com/donate/?hosted_button_id=B4MXQ6BTLYYMU";

// 2. Fallback values if credits.json is not yet set up via GitHub Actions:
const FALLBACK_CREDITS = {
  remaining: 30524,
  limit: 2108065,
  cycle_used: 2077541,
  prior_cycles_used: 160000,
  lifetime_used: 2237541,
  eur_per_1k_credits: 0.075,
  lifetime_eur: 168,
  updated: "Manual estimate"
};

let nextResetUnixMs = null;

document.getElementById('paypalDonateBtn').href = PAYPAL_DONATE_URL;

function formatCompactCredits(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(2).replace(/\.00$/, '') + 'M';
  if (n >= 1000) return Math.round(n / 1000) + 'k';
  return String(n);
}

function updateCreditUI(data) {
  const remaining = Math.max(0, Number(data.remaining) || 0);
  const limit = Math.max(1, Number(data.limit) || 1);
  const used = Number.isFinite(Number(data.cycle_used))
    ? Math.max(0, Number(data.cycle_used))
    : Math.max(0, limit - remaining);
  const priorUsed = Math.max(0, Number(data.prior_cycles_used) || 0);
  const lifetimeUsed = Number.isFinite(Number(data.lifetime_used))
    ? Math.max(used, Number(data.lifetime_used))
    : (priorUsed + used);
  const eurRate = Number(data.eur_per_1k_credits) || 0.075;
  const lifetimeEur = Number.isFinite(Number(data.lifetime_eur))
    ? Math.round(Number(data.lifetime_eur))
    : Math.round((lifetimeUsed / 1000) * eurRate);

  if (Number(data.next_reset_unix) > 0) {
    nextResetUnixMs = Number(data.next_reset_unix) * 1000;
    updateResetTimer();
  }

  const pctExact = (remaining / limit) * 100;
  const pct = Math.min(100, Math.max(0, Math.round(pctExact)));
  const barWidth = remaining > 0 ? Math.max(2, Math.min(100, pctExact)) : 0;
  const estLines = Math.round(remaining / 20);

  const isEmpty = remaining <= 0;
  const isLow = !isEmpty && (remaining < 60000 || pct <= 5);

  const bigEl = document.getElementById('creditRemainingBig');
  const statusEl = document.getElementById('creditStatusPill');
  const estEl = document.getElementById('creditEstLines');
  const lifetimeEl = document.getElementById('creditLifetimeSpend');
  const poolEl = document.getElementById('creditPoolSummary');
  const fillEl = document.getElementById('creditBarFill');
  const trackEl = document.getElementById('creditBarTrack');
  const metaEl = document.getElementById('creditMeta');

  if (bigEl) {
    bigEl.textContent = remaining.toLocaleString();
    bigEl.classList.toggle('is-empty', isEmpty);
    bigEl.classList.toggle('is-low', isLow);
  } else {
    document.getElementById('creditNumbers').innerHTML =
      `<strong>${remaining.toLocaleString()}</strong> credits left (${pct}%)`;
  }

  if (statusEl) {
    statusEl.classList.toggle('is-empty', isEmpty);
    statusEl.classList.toggle('is-low', isLow);
    if (isEmpty) statusEl.textContent = 'Out of Credits';
    else if (isLow) statusEl.textContent = 'Running Low';
    else if (remaining >= 250000) statusEl.textContent = 'Well Stocked';
    else statusEl.textContent = 'Ready to Voice';
  }

  if (estEl) {
    estEl.textContent = isEmpty
      ? '0 lines left until reset'
      : `≈ ${estLines.toLocaleString()} voice lines`;
  }

  if (lifetimeEl) {
    lifetimeEl.innerHTML = `Total used: ${formatCompactCredits(lifetimeUsed)} · <strong>~€${lifetimeEur.toLocaleString()}</strong>`;
  }

  if (poolEl) {
    const pctLabel = remaining > 0 && pct === 0 ? '<1%' : `${pct}%`;
    poolEl.textContent = `${pctLabel} of ${formatCompactCredits(limit)} cycle pool`;
  }

  if (fillEl) {
    fillEl.style.width = barWidth + '%';
    fillEl.classList.toggle('is-empty', isEmpty);
    fillEl.classList.toggle('is-low', isLow);
  }
  if (trackEl) {
    trackEl.setAttribute('aria-valuenow', String(pct));
  }

  if (metaEl) {
    const usedStr = `${formatCompactCredits(used)} used this cycle`;
    metaEl.textContent = data.updated
      ? `${usedStr} · Updated: ${data.updated}`
      : `${usedStr} · Helps fund new voiced mod lines`;
  }
}

fetch('./credits.json', { cache: 'no-store' })
  .then(r => { if (!r.ok) throw new Error('No credits.json'); return r.json(); })
  .then(data => updateCreditUI(data))
  .catch(() => updateCreditUI(FALLBACK_CREDITS));


// ============================================================
// MONTHLY CREDIT RESET COUNTDOWN (1st of every month, 00:00 UTC)
// ============================================================
function updateResetTimer() {
  const now = new Date();
  const targetMs = (nextResetUnixMs && nextResetUnixMs > now.getTime())
    ? nextResetUnixMs
    : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1, 0, 0, 0)).getTime();
  const diff = Math.max(0, targetMs - now.getTime());

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  const pad = n => String(n).padStart(2, '0');
  const el = document.getElementById('resetTimerText');
  if (el) {
    el.textContent = `Resets in ${days}d ${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`;
  }
}
updateResetTimer();
setInterval(updateResetTimer, 1000);


// ============================================================
// COMMUNITY CONTRIBUTOR ADDITIONS (ANOMIMICE)
// ============================================================
const ANOMIMICE_FULFILLED_REQUESTS = [
  { n: "Become a Bard", pack: "Nexus Mods 1", d: "2026-12-30", u: "https://www.nexusmods.com/skyrimspecialedition/mods/2303", contributor: "AnomiMIce" },
  { n: "Helgen Reborn", pack: "Nexus Mods 1", d: "2026-12-30", u: "https://www.nexusmods.com/skyrimspecialedition/mods/5673", contributor: "AnomiMIce" },
  { n: "Prison Overhaul Patched (AE)", pack: "SL Mods 1", d: "2026-12-30", u: "https://www.loverslab.com/files/file/28554-prison-overhaul-patched-ae/", contributor: "AnomiMIce" },
  { n: "SexLab Romance SE", pack: "SL Mods 1", d: "2026-12-30", u: "https://www.loverslab.com/files/file/9893-sexlab-romance-se/", contributor: "AnomiMIce" },
  { n: "Troubles of Heroine (incl. DB & DG)", pack: "SL Mods 1", d: "2026-12-30", u: "https://www.loverslab.com/files/file/10454-troubles-of-heroine/", contributor: "AnomiMIce" },
  { n: "Bestial Essence SE", pack: "SL Mods 2", d: "2026-12-30", u: "https://www.loverslab.com/files/file/10036-bestial-essence-se/", contributor: "AnomiMIce" },
  { n: "Adventures with Balazar (Balazar's Bitch)", pack: "SL Mods 1", d: "2026-12-30", u: "https://www.loverslab.com/files/file/29983-adventures-with-balazar-balazars-bitch-beta/", contributor: "AnomiMIce" }
];

const ANOMIMICE_COVERED = [{"n": "Hearthfire Multiple Adoptions", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/3862"}, {"n": "Helgen Reborn", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/5673"}, {"n": "Loot and Degradation", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/21744"}, {"n": "Moon and Star", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/4301"}, {"n": "Wheels of Lull", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/748"}, {"n": "Bards Reborn", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/47994"}, {"n": "Become a Bard", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/2303"}, {"n": "The Adventurer's Guild", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/46591"}, {"n": "Tools of Kagrenac", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/14168"}, {"n": "Convenient Carriages", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/12693"}, {"n": "On a Crimson Trail", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/52647"}, {"n": "Keep it Clean", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/17846"}, {"n": "Thugs Not Assassins Extended", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/87634"}, {"n": "New Beginnings - Live Another Life Extension SSE", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/4939"}, {"n": "Blood on the Ice Redux SE", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/6126"}, {"n": "Wounds Add-Ons - Healers - Spells - Patches", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/31088"}, {"n": "Immersive Lap Sitting", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/69697"}, {"n": "Astronomer's Loft by the Key", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/38059"}, {"n": "Amulet Evangelism", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/34196"}, {"n": "Defy the Gardener", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/58079"}, {"n": "Followers Can Relax", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/4795"}, {"n": "Auto Sleep For Me Now", "pack": "Nexus Mods 1", "u": "https://www.nexusmods.com/skyrimspecialedition/mods/56850"}, {"n": "Animal Mansion Plus SE", "pack": "SL Mods 1", "u": "https://www.loverslab.com/files/file/13508-animal-mansion-plus-se/"}, {"n": "Balazar's Bitch", "pack": "SL Mods 1", "u": "https://www.loverslab.com/files/file/29983-adventures-with-balazar-balazars-bitch-beta/"}, {"n": "SexLab Demanding Trainers", "pack": "SL Mods 1", "u": "https://www.loverslab.com/files/file/12373-sexlab-demanding-trainers/"}, {"n": "SexLab Romance SE", "pack": "SL Mods 1", "u": "https://www.loverslab.com/files/file/9893-sexlab-romance-se/"}, {"n": "SLSF Fame Comments Reloaded", "pack": "SL Mods 1", "u": "https://www.loverslab.com/files/file/14089-slsf-fame-comments-reloaded/"}, {"n": "TDF Aggressive Prostitution", "pack": "SL Mods 1", "u": "https://www.loverslab.com/files/file/5827-sexlab-tdf-prostitution-and-pimping-the-former-aggressive-prostitution-2023/"}, {"n": "SexLab Pay Sex Crime", "pack": "SL Mods 1", "u": "https://www.loverslab.com/files/file/1816-sexlab-paysexcrime/"}, {"n": "SexLab Bounty", "pack": "SL Mods 1", "u": "https://www.loverslab.com/files/file/1837-sexlab-sex-bounty/"}, {"n": "Sleep for Credit SE", "pack": "SL Mods 1", "u": "https://www.loverslab.com/files/file/9894-sleep-for-credit-se/"}, {"n": "Troubles of Heroine (incl. DB & DG)", "pack": "SL Mods 1", "u": "https://www.loverslab.com/files/file/10454-troubles-of-heroine/"}, {"n": "Prison Overhaul Patched", "pack": "SL Mods 1", "u": "https://www.loverslab.com/files/file/28554-prison-overhaul-patched-ae/"}, {"n": "Bestial Essence SE", "pack": "SL Mods 2", "u": "https://www.loverslab.com/files/file/10036-bestial-essence-se/"}, {"n": "SexLab Dialogues", "pack": "SL Mods 2", "u": "https://www.loverslab.com/files/file/38860-sexlab-dialogues-se-december-2026/"}, {"n": "Sisterhood of Dibella", "pack": "SL Mods 2", "u": "https://www.loverslab.com/files/file/26037-the-sisterhood-of-dibella-se-december-2026/"}, {"n": "Cum Alchemy", "pack": "SL Mods 3", "u": "https://www.loverslab.com/files/file/20833-lese-cum-alchemy-remastered/"}, {"n": "Dibella's Love", "pack": "SL Mods 3", "u": "https://www.loverslab.com/files/file/47915-dibellas-love-vow-of-nudity-beta-leseae/"}, {"n": "Wartimes", "pack": "SL Mods 3", "u": "https://www.loverslab.com/blogs/entry/20177-wartimes-tweak/"}, {"n": "Remove Your Tats", "pack": "SL Mods 3", "u": "https://www.loverslab.com/files/file/31435-remove-your-tats-se/"}, {"n": "Reward Your Followers", "pack": "SL Mods 3", "u": "https://www.loverslab.com/files/file/1885-reward-your-followers-v9/"}, {"n": "SexLab Solutions Revisited", "pack": "SL Mods 3", "u": "https://www.loverslab.com/files/file/10742-sexlab-solutions-revisited-se/"}];

// ============================================================
// MOD REQUEST FORM & DIRECT ON-SITE VOTING SYSTEM
// ============================================================
// Optional: Paste a free Google Apps Script / Cloudflare Worker / Supabase endpoint URL
// to share requests & votes globally across all visitors directly on this page.
// Leave empty ("") for instant on-site voting saved in the visitor's browser.
const VOTES_API_URL = "https://script.google.com/macros/s/AKfycbw5jgSbFaAK15qrjShDemlfkU8MNjKdIqTOsoW3EsUZVubldThzEcn5dTsR7H4S4S6ogA/exec";

const LOCAL_STORAGE_KEY = "elowen_mod_requests_v1";
const LOCAL_VOTES_KEY = "elowen_mod_votes_v1";

const DEFAULT_DEMO_REQUESTS = [];

let modRequests = [];
let userVotes = new Set();
try {
  const savedVotes = JSON.parse(localStorage.getItem(LOCAL_VOTES_KEY) || "[]");
  if (Array.isArray(savedVotes)) userVotes = new Set(savedVotes);
} catch (e) {}

function isValidModUrl(raw) {
  try {
    const parsed = new URL(raw.trim());
    return (parsed.protocol === "https:" || parsed.protocol === "http:") && parsed.hostname.includes(".");
  } catch (e) {
    return false;
  }
}

function escapeHtmlSafe(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function saveLocalRequests() {
  try {
    if (!VOTES_API_URL) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(modRequests));
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
    localStorage.setItem(LOCAL_VOTES_KEY, JSON.stringify([...userVotes]));
  } catch (e) {}
}

function renderRequests() {
  const listEl = document.getElementById("requestsList");
  const sorted = [...modRequests].sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name));

  if (!sorted.length) {
    listEl.innerHTML = `<div class="empty-state" style="padding:28px 12px;"><h3>No mod requests yet</h3><p>Submit the first mod with its name and mod page link above.</p></div>`;
    return;
  }

  listEl.innerHTML = sorted.map(req => {
    const voted = userVotes.has(req.id);
    const voteTitle = voted ? "Remove your vote" : "Upvote this mod";

    return `
      <div class="request-card">
        <div class="req-left">
          <button type="button" class="vote-btn ${voted ? 'voted' : ''}" data-vote-id="${escapeHtmlSafe(req.id)}" title="${voteTitle}">
            <span class="vote-arrow">▲</span>
            <span class="vote-count">${req.votes}</span>
          </button>
          <div class="req-info">
            <div class="req-title">${escapeHtmlSafe(req.name)}</div>
            <span class="req-url">${escapeHtmlSafe(req.url)}</span>
          </div>
        </div>
        <div class="req-actions">
          <a class="mod-link" href="${escapeHtmlSafe(req.url)}" target="_blank" rel="noopener noreferrer">Mod Page ↗</a>
        </div>
      </div>
    `;
  }).join("");
}

function normalizeRequestItem(raw, idx) {
  if (!raw || typeof raw !== "object") return null;
  const name = String(raw.name || raw.modName || raw.title || "").trim();
  const url = String(raw.url || raw.modUrl || raw.link || "").trim();
  if (!name || !isValidModUrl(url)) return null;
  const id = String(raw.id || raw.requestId || raw.rowId || ("req-" + idx + "-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-")));
  const votes = Math.max(0, Number(raw.votes ?? raw.voteCount ?? raw.count ?? 0) || 0);
  return { id, name, url, votes };
}

function extractRequestsArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    for (const key of ["requests", "items", "data", "modRequests", "votes"]) {
      if (Array.isArray(payload[key])) return payload[key];
    }
  }
  return null;
}

function readStoredRequests() {
  try {
    const saved = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || "null");
    if (Array.isArray(saved)) {
      return saved.map(normalizeRequestItem).filter(Boolean);
    }
  } catch (e) {}
  return null;
}

let isMutatingRequest = false;

async function loadRequests() {
  const badge = document.getElementById("requestModeBadge");

  if (VOTES_API_URL) {
    // Wipe any old cached mod list from previous visits
    try { localStorage.removeItem(LOCAL_STORAGE_KEY); } catch (e) {}

    if (badge) badge.textContent = "Live Community Votes";
    try {
      const sep = VOTES_API_URL.includes("?") ? "&" : "?";
      const resp = await fetch(`${VOTES_API_URL}${sep}action=requests&_t=${Date.now()}`, { cache: "no-store" });
      if (!resp.ok) throw new Error("API error");
      const data = await resp.json();
      const rawList = extractRequestsArray(data);
      if (rawList) {
        // Always trust Google Sheets directly (even if empty)
        modRequests = rawList.map(normalizeRequestItem).filter(Boolean);
        renderRequests();
        return;
      }
    } catch (err) {
      if (badge) badge.textContent = "Direct On-Site Voting";
    }
  } else if (badge) {
    badge.textContent = "Direct On-Site Voting";
  }

  // Fallback only when VOTES_API_URL is empty or unreachable
  const localSaved = readStoredRequests();
  modRequests = (localSaved && localSaved.length > 0)
    ? localSaved
    : DEFAULT_DEMO_REQUESTS.map(r => ({ ...r }));
  renderRequests();
}

document.getElementById("requestsList").addEventListener("click", async (e) => {
  const btn = e.target.closest(".vote-btn");
  if (!btn || isMutatingRequest) return;
  const id = btn.dataset.voteId;
  const item = modRequests.find(r => r.id === id);
  if (!item) return;

  isMutatingRequest = true;
  const prevVotes = item.votes;
  const wasVoted = userVotes.has(id);
  const delta = wasVoted ? -1 : 1;

  if (delta === -1) {
    userVotes.delete(id);
    item.votes = Math.max(0, item.votes - 1);
  } else {
    userVotes.add(id);
    item.votes += 1;
  }
  saveLocalRequests();
  renderRequests();

  if (VOTES_API_URL) {
    try {
      const resp = await fetch(VOTES_API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "vote",
          id: item.id,
          name: item.name,
          url: item.url,
          delta,
          votes: item.votes
        })
      });
      if (resp.ok) {
        const result = await resp.json().catch(() => null);
        if (result && typeof result.votes === "number") {
          item.votes = Math.max(0, result.votes);
          saveLocalRequests();
          renderRequests();
        }
      }
    } catch (err) {
      // Keep local optimistic vote so on-site voting always works reliably
      item.votes = wasVoted ? Math.max(0, prevVotes - 1) : prevVotes + 1;
      saveLocalRequests();
      renderRequests();
    }
  }
  isMutatingRequest = false;
});

document.getElementById("modRequestForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (isMutatingRequest) return;

  const nameInput = document.getElementById("reqModName");
  const urlInput = document.getElementById("reqModUrl");
  const feedback = document.getElementById("requestFeedback");

  const name = nameInput.value.trim();
  const url = urlInput.value.trim();

  if (!name || name.length < 2) {
    feedback.className = "form-feedback error";
    feedback.textContent = "Please enter a valid Mod Name.";
    nameInput.focus();
    return;
  }

  if (!url || !isValidModUrl(url)) {
    feedback.className = "form-feedback error";
    feedback.textContent = "A valid mod page link (starting with https:// or http://) is required.";
    urlInput.focus();
    return;
  }

  const normalizeText = (str) => String(str || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const stripPluginExt = (str) => String(str || "").toLowerCase().replace(/\.(esp|esm|esl)$/i, "").trim();
  const extractNexusModId = (str) => {
    const m = String(str || "").match(/nexusmods\.com\/[^\/]+\/mods\/(\d+)/i);
    return m ? m[1] : null;
  };
  const normalizeUrlForCompare = (str) =>
    String(str || "")
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\/(www\.)?/, "")
      .replace(/[?#].*$/, "")
      .replace(/\/+$/, "");

  const reqNormName = normalizeText(name);
  const reqPluginStem = stripPluginExt(name);
  const reqNormUrl = normalizeUrlForCompare(url);
  const reqNexusId = extractNexusModId(url);

  const alreadyCovered = (typeof MODS !== "undefined" && Array.isArray(MODS))
    ? MODS.find((m) => {
        const modUrl = m.u ? normalizeUrlForCompare(m.u) : "";
        const modNexusId = m.u ? extractNexusModId(m.u) : null;
        if (reqNexusId && modNexusId && reqNexusId === modNexusId) return true;
        if (reqNormUrl && modUrl && reqNormUrl === modUrl) return true;

        const modNormName = normalizeText(m.n);
        if (reqNormName && modNormName && reqNormName === modNormName) return true;

        const modPluginLower = String(m.p || "").toLowerCase();
        const modPluginStem = stripPluginExt(m.p);
        if (reqPluginStem && (reqPluginStem === modPluginLower || reqPluginStem === modPluginStem)) return true;

        return false;
      })
    : null;

  if (alreadyCovered) {
    feedback.className = "form-feedback error";
    feedback.textContent = `Already covered! "${alreadyCovered.n}" (${alreadyCovered.p}) is already included in Elowen's voicepack.`;
    return;
  }

  const extractLoversLabId = (str) => {
    const m = String(str || "").match(/loverslab\.com\/files\/file\/(\d+)/i);
    return m ? m[1] : null;
  };
  const reqLLId = extractLoversLabId(url);
  const coveredByAnomi = ANOMIMICE_COVERED.find((m) => {
    const mUrl = m.u ? normalizeUrlForCompare(m.u) : "";
    const mNexusId = m.u ? extractNexusModId(m.u) : null;
    const mLLId = m.u ? extractLoversLabId(m.u) : null;
    if (reqNexusId && mNexusId && reqNexusId === mNexusId) return true;
    if (reqLLId && mLLId && reqLLId === mLLId) return true;
    if (reqNormUrl && mUrl && reqNormUrl === mUrl) return true;
    const mNormName = normalizeText(m.n);
    if (reqNormName && mNormName && reqNormName === mNormName) return true;
    return false;
  });
  if (coveredByAnomi) {
    feedback.className = "form-feedback error";
    feedback.textContent = `Already covered by AnomiMIce! "${coveredByAnomi.n}" is included in AnomiMIce's Additions (${coveredByAnomi.pack}) — check Contributors -> AnomiMIce.`;
    return;
  }

  const normalizedUrl = url.replace(/\/+$/, "").toLowerCase();
  const duplicate = modRequests.find(
    r => r.name.toLowerCase() === name.toLowerCase() || r.url.replace(/\/+$/, "").toLowerCase() === normalizedUrl
  );
  if (duplicate) {
    feedback.className = "form-feedback error";
    feedback.textContent = `"${duplicate.name}" is already in the list — upvote it below instead!`;
    return;
  }

  isMutatingRequest = true;
  const newReq = { id: "req-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6), name, url, votes: 1 };
  modRequests.unshift(newReq);
  userVotes.add(newReq.id);
  saveLocalRequests();
  renderRequests();

  feedback.className = "form-feedback success";
  feedback.textContent = `Added "${name}" to the voting list!`;
  nameInput.value = "";
  urlInput.value = "";

  if (VOTES_API_URL) {
    try {
      await fetch(VOTES_API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "add", request: newReq })
      });
    } catch (err) {}
  }
  isMutatingRequest = false;
});

function renderChangelog(recentMods) {
  const listEl = document.getElementById("changelogList");
  const badge = document.getElementById("changelogBadge");
  if (!listEl) return;

  const mainList = Array.isArray(recentMods) ? recentMods : [];
  const contribList = ANOMIMICE_FULFILLED_REQUESTS;

  if (mainList.length === 0 && contribList.length === 0) {
    if (badge) badge.textContent = "Live Sync";
    listEl.innerHTML = `<div class="empty-state" style="padding:24px 12px;"><h3>No recent additions yet</h3><p>Newly dated mods in the spreadsheet will appear here automatically.</p></div>`;
    return;
  }

  if (badge) {
    badge.textContent = mainList.length > 0
      ? `Last ${mainList.length} + ${contribList.length} Contributor`
      : `${contribList.length} Contributor`;
  }

  const mainHtml = mainList.map(m => {
    const title = escapeHtmlSafe(m.n || m.p);
    const plugin = escapeHtmlSafe(m.p || "");
    const date = escapeHtmlSafe(m.d || "");
    const linkHtml = m.u
      ? `<a class="mod-link" href="${escapeHtmlSafe(m.u)}" target="_blank" rel="noopener noreferrer">${getLinkLabel(m.u)}</a>`
      : `<span class="no-link">—</span>`;

    return `
      <div class="changelog-card">
        <div class="changelog-left">
          <span class="changelog-date">${date}</span>
          <div class="changelog-info">
            <div class="changelog-title">${title}</div>
            <code class="plugin-code changelog-plugin">${plugin}</code>
          </div>
        </div>
        <div class="req-actions">
          ${linkHtml}
        </div>
      </div>
    `;
  }).join("");

  const contribHeader = `
    <div class="changelog-subhead">
      <span>Community Contributor · Fulfilled Requests by AnomiMIce (${contribList.length})</span>
      <a class="mod-link is-contributor-link" href="anomimice.html" style="padding:4px 10px; font-size:0.72rem;">All 39 Net-New in AnomiMIce's Pack →</a>
    </div>
  `;

  const contribHtml = contribList.map(m => {
    const title = escapeHtmlSafe(m.n);
    const date = escapeHtmlSafe(m.d);
    const pack = escapeHtmlSafe(m.pack);
    const contrib = escapeHtmlSafe(m.contributor);
    const modPageLink = m.u
      ? `<a class="mod-link" href="${escapeHtmlSafe(m.u)}" target="_blank" rel="noopener noreferrer">${getLinkLabel(m.u)}</a>`
      : "";

    return `
      <div class="changelog-card is-contributor">
        <div class="changelog-left">
          <span class="changelog-date">${date}</span>
          <div class="changelog-info">
            <div class="changelog-title">${title}</div>
            <div class="changelog-meta-row">
              <span class="contributor-pill">By ${contrib}</span>
              <span class="contributor-pack-pill">${pack}</span>
            </div>
          </div>
        </div>
        <div class="req-actions" style="display:flex; gap:8px; flex-wrap:wrap;">
          <a class="mod-link is-contributor-link" href="anomimice.html">Get Pack →</a>
          ${modPageLink}
        </div>
      </div>
    `;
  }).join("");

  listEl.innerHTML = mainHtml + contribHeader + contribHtml;
}

async function loadLiveMods() {
  if (!VOTES_API_URL) {
    renderChangelog([]);
    return;
  }
  try {
    const sep = VOTES_API_URL.includes("?") ? "&" : "?";
    const resp = await fetch(`${VOTES_API_URL}${sep}action=mods`, { cache: "no-store" });
    if (!resp.ok) throw new Error("Mods API error");
    const data = await resp.json();
    const list = Array.isArray(data) ? data : (data && Array.isArray(data.mods) ? data.mods : null);

    if (data && Array.isArray(data.recent)) {
      renderChangelog(data.recent);
    } else {
      renderChangelog([]);
    }

    if (!list || list.length === 0) return;

    const normalized = list
      .map(item => ({
        p: String(item.p || "").trim(),
        n: String(item.n || "").trim(),
        l: String(item.l || "").trim(),
        u: String(item.u || "").trim()
      }))
      .filter(item => item.p);

    if (normalized.length > 0) {
      MODS = normalized;
      rebuildModIndex();
      render();
    }
  } catch (err) {
    // Keep embedded MODS fallback if live fetch fails
    renderChangelog([]);
  }
}

loadLiveMods();
loadRequests();

// ============================================================
// PRIVATE PLUGINS.TXT UPLOAD (NO PARSING, HIDDEN ON SITE)
// ============================================================
const PLUGINS_STORAGE_KEY = "elowen_private_plugins_vault_v1";

function readPrivatePluginsVault() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PLUGINS_STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function writePrivatePluginsVault(items) {
  try {
    localStorage.setItem(PLUGINS_STORAGE_KEY, JSON.stringify(items));
  } catch (e) {}
}

function sanitizePrivateFilename(uploaderName, originalFilename) {
  const cleanUser = String(uploaderName || "user")
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "") || "user";
  const baseName = String(originalFilename || "plugins.txt").trim();
  const safeBase = baseName.toLowerCase().endsWith(".txt") ? baseName : `${baseName}.txt`;
  return `${cleanUser}_${safeBase}`;
}

function formatUploadBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

(function initPluginsDropZone() {
  const dropZone = document.getElementById("pluginsFileDropZone");
  const fileInput = document.getElementById("pluginsFileInput");
  const fileLabel = document.getElementById("pluginsFileLabel");
  const fileMeta = document.getElementById("pluginsFileMeta");
  if (!dropZone || !fileInput || !fileLabel || !fileMeta) return;

  window.syncPluginsFileDisplay = function(file) {
    if (file) {
      dropZone.classList.add("has-file");
      fileLabel.textContent = file.name;
      fileMeta.textContent = `${formatUploadBytes(file.size)} · ready to upload`;
    } else {
      dropZone.classList.remove("has-file");
      fileLabel.textContent = "Choose or drag plugins.txt";
      fileMeta.textContent = "Raw .txt only · unparsed";
    }
  };

  fileInput.addEventListener("change", () => {
    window.syncPluginsFileDisplay(fileInput.files && fileInput.files[0] ? fileInput.files[0] : null);
  });

  ["dragenter", "dragover"].forEach(evtName => {
    dropZone.addEventListener(evtName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.add("dragover");
    });
  });

  ["dragleave", "drop"].forEach(evtName => {
    dropZone.addEventListener(evtName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.remove("dragover");
    });
  });

  dropZone.addEventListener("drop", (e) => {
    const dropped = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (!dropped) return;
    const dt = new DataTransfer();
    dt.items.add(dropped);
    fileInput.files = dt.files;
    window.syncPluginsFileDisplay(dropped);
  });
})();

// Helper for site owner in DevTools console to download a locally stored file when VOTES_API_URL is not used
window.downloadStoredPluginsFile = function(idOrIndex = 0) {
  const items = readPrivatePluginsVault();
  const entry = typeof idOrIndex === "number"
    ? items[idOrIndex]
    : items.find(item => item.id === idOrIndex || item.name === idOrIndex);
  if (!entry || typeof entry.content !== "string") return false;

  const blob = new Blob([entry.content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = sanitizePrivateFilename(entry.name, entry.fileName);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
};

const pluginUploadFormEl = document.getElementById("pluginUploadForm");
if (pluginUploadFormEl) pluginUploadFormEl.addEventListener("submit", async (e) => {
  e.preventDefault();
  const nameInput = document.getElementById("uploaderName");
  const fileInput = document.getElementById("pluginsFileInput");
  const feedback = document.getElementById("pluginUploadFeedback");

  const name = nameInput.value.trim();
  const file = fileInput.files && fileInput.files[0];

  if (!name || name.length < 1) {
    feedback.className = "form-feedback error";
    feedback.textContent = "Please enter your name before uploading.";
    nameInput.focus();
    return;
  }

  if (!file) {
    feedback.className = "form-feedback error";
    feedback.textContent = "Please select a plugins.txt file to upload.";
    return;
  }

  try {
    const rawContent = await file.text();
    const record = {
      id: "plug-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      name,
      fileName: file.name || "plugins.txt",
      size: file.size,
      uploadedAt: new Date().toISOString(),
      content: rawContent
    };

    if (VOTES_API_URL) {
      const resp = await fetch(VOTES_API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "upload_plugins",
          name: record.name,
          fileName: record.fileName,
          size: record.size,
          uploadedAt: record.uploadedAt,
          content: record.content
        })
      });
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }
      const result = await resp.json().catch(() => null);
      if (result && result.ok === false) {
        throw new Error(result.error || "Server rejected upload");
      }
    } else {
      const vault = readPrivatePluginsVault();
      vault.unshift({
        id: record.id,
        name: record.name,
        fileName: record.fileName,
        size: record.size,
        uploadedAt: record.uploadedAt,
        content: record.content
      });
      writePrivatePluginsVault(vault);
    }

    feedback.className = "form-feedback success";
    feedback.textContent = `Uploaded "${record.fileName}" with name "${name}". It will not be displayed on the site.`;
    nameInput.value = "";
    fileInput.value = "";
    if (typeof window.syncPluginsFileDisplay === "function") {
      window.syncPluginsFileDisplay(null);
    }
  } catch (err) {
    feedback.className = "form-feedback error";
    feedback.textContent = "Upload failed. Please try again.";
  }
});
render();

// ============================================================
// HIDDEN SNAPSHOT DOWNLOAD CLICK TRACKER
// ============================================================
document.querySelectorAll('[data-track-snapshot]').forEach((link) => {
  link.addEventListener('click', () => {
    if (!VOTES_API_URL) return;
    const key = 'elowen_dl_dbrev_snapshot';
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch (_) {}
    const body = JSON.stringify({ action: 'visit', page: '/download/dbrev-snapshot' });
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon(VOTES_API_URL, new Blob([body], { type: 'text/plain;charset=utf-8' }));
        return;
      }
    } catch (_) {}
    fetch(VOTES_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body,
      keepalive: true
    }).catch(() => {});
  });
});

// ============================================================
// HIDDEN SESSION VISIT TRACKER
// ============================================================
(function trackVisit() {
  if (!VOTES_API_URL) return;
  const page = location.pathname || '/';
  const key = 'elowen_visited_' + page;
  if (sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, '1');

  fetch(VOTES_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'visit', page }),
    keepalive: true
  }).catch(() => {});
})();
