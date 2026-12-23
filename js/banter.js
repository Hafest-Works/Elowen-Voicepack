/**
 * Elowen & Aruin — Cousin Banter Patch Interactive Logic
 * Handles:
 * - Interactive Two-Speaker Banter Preview
 * - Copy-to-Clipboard for Console Commands
 * - Hidden Session Visit Tracker (Main Visits Sheet)
 */
(function () {
  const VISIT_API_URL = "https://script.google.com/macros/s/AKfycbw5jgSbFaAK15qrjShDemlfkU8MNjKdIqTOsoW3EsUZVubldThzEcn5dTsR7H4S4S6ogA/exec";

  // 1. Copy-to-Clipboard for Console Commands
  document.querySelectorAll(".ef-copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cmd = btn.getAttribute("data-copy");
      if (!cmd) return;
      const markCopied = () => {
        const orig = btn.textContent;
        btn.textContent = "Copied!";
        btn.classList.add("copied");
        setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove("copied");
        }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cmd).then(markCopied).catch(() => {
          const ta = document.createElement("textarea");
          ta.value = cmd;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
          markCopied();
        });
      } else {
        const ta = document.createElement("textarea");
        ta.value = cmd;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        markCopied();
      }
    });
  });

  // 2. Interactive Two-Speaker Banter Preview
  const banterData = {
    rescue: {
      meta: "Reunion Path 1 · Slaver Hideout",
      lines: [
        { speaker: "Aruin", text: "\"Elowen? Wait — is that really you?\"" },
        {
          speaker: "Elowen",
          text: "\"In the flesh. You didn't really think you could wander into Skyrim and get locked in a cage without my finding out, did you?\"",
        },
        {
          speaker: "Aruin",
          text: "\"I never expected to see a familiar face in a place like this. Thank you — both of you — for getting me out of there.\"",
        },
      ],
      note:
        "If you're already romancing Elowen, she gets special variant lines introducing you as the person she trusts most in Skyrim.",
    },
    college: {
      meta: "Reunion Path 2 · The Arcanaeum",
      lines: [
        {
          speaker: "Elowen",
          text: "\"Aruin? By the Divines, I nearly knocked over half the Arcanaeum!\"",
        },
        {
          speaker: "Aruin",
          text: "\"Hello, Elowen. It's been far too long — I'm glad I found you safe and well.\"",
        },
        {
          speaker: "Elowen",
          text: "\"Far too long indeed! You never know what you might dig up in these old tomes between adventures. Good to see Skyrim hasn't frozen you yet.\"",
        },
      ],
      note:
        "Recruit Aruin first and he'll ask you to stop by the College of Winterhold whenever you head north, adding a map marker straight to Elowen.",
    },
    tavern: {
      meta: "Location Banter · Inns & Taverns",
      lines: [
        {
          speaker: "Aruin",
          text: "\"The smell of roasted meat in this tavern is incredible.\"",
        },
        {
          speaker: "Elowen",
          text: "\"It beats chewing on dried rations by a freezing road.\"",
        },
        {
          speaker: "Aruin",
          text: "\"Grab a bench then, cousin. Let's enjoy the warmth.\"",
        },
      ],
      note:
        "Iconic cities, inns, temples, player homes, and landmarks feature full 3-line back-and-forth exchanges.",
    },
    ruins: {
      meta: "Location Banter · Ruins & Dungeons",
      lines: [
        {
          speaker: "Elowen",
          text: "\"Look at our guide striding right into another Dwarven ruin without hesitation.\"",
        },
        {
          speaker: "Aruin",
          text: "\"Let us just hope the centurions are all still asleep in their alcoves.\"",
        },
      ],
      note:
        "Covers 1,061 vanilla and DLC locations across Skyrim and Solstheim — and plays each location comment once so it never gets repetitive.",
    },
    road: {
      meta: "Road Idle · Party of Three",
      lines: [
        {
          speaker: "Aruin",
          text: "\"Keep an eye on Elowen's tail right now, because that rhythmic twitch means a detour is coming.\"",
        },
        {
          speaker: "Elowen",
          text: "\"It is not a detour. It is an unexpected treasure hunt waiting to happen.\"",
        },
        {
          speaker: "Aruin",
          text: "\"See what I mean? She already has her excuse ready.\"",
        },
      ],
      note:
        "120 unique road, night-sky, tavern, and dungeon idle conversations that cycle through without repeating.",
    },
    memories: {
      meta: "Family & Heritage · 100 Years Apart",
      lines: [
        {
          speaker: "Aruin",
          text: "\"Do you remember grandmother's honey-spiced flatbread from a century ago?\"",
        },
        {
          speaker: "Elowen",
          text: "\"I can taste it now if I close my eyes.\"",
        },
        {
          speaker: "Aruin",
          text: "\"Nothing in Skyrim compares to it.\"",
        },
      ],
      note:
        "Warm cousin moments grounded in their shared Lilmothiit-Altmer upbringing — while naturally including you as part of the trio.",
    },
  };

  const topicBtns = document.querySelectorAll(".ef-topic-btn");
  const stageMeta = document.getElementById("banterMeta");
  const stageLines = document.getElementById("banterLines");
  const stageNote = document.getElementById("banterNote");

  function renderExchange(entry) {
    if (!stageLines) return;
    stageLines.innerHTML = "";
    entry.lines.forEach((ln) => {
      const wrap = document.createElement("div");
      const isElo = ln.speaker.toLowerCase() === "elowen";
      wrap.className = "ef-duo-line " + (isElo ? "is-elowen" : "is-aruin");
      const who = document.createElement("span");
      who.className = "ef-duo-who";
      who.textContent = ln.speaker;
      const p = document.createElement("p");
      p.className = "ef-duo-text";
      p.textContent = ln.text;
      wrap.appendChild(who);
      wrap.appendChild(p);
      stageLines.appendChild(wrap);
    });
    if (stageMeta) stageMeta.textContent = entry.meta;
    if (stageNote) stageNote.textContent = entry.note;
  }

  topicBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-topic");
      const entry = banterData[key];
      if (!entry) return;
      topicBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      renderExchange(entry);
    });
  });

  // 3. Hidden Session Visit Tracker
  (function trackVisit() {
    if (!VISIT_API_URL) return;
    const page = location.pathname || "/banter.html";
    const key = "elowen_visited_" + page;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch (_) {}
    fetch(VISIT_API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "visit", page }),
      keepalive: true,
    }).catch(() => {});
  })();
})();
