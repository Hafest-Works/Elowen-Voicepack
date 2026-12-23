/**
 * Elowen the Lilmothiit — Follower Page Interactive Logic
 * Handles:
 * - Talk Hub Preview
 * - Filterable 22-Quest Coverage
 * - Live Download Tracker (Google Apps Script)
 * - Community Comments (Google Apps Script + Google Sheets)
 * - Hidden Session Visit Tracker (Main Visits Sheet)
 */
(function () {
  // Elowen's existing comments & downloads Web App URL (kept untouched so all prior comments stay intact)
  const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbx9zPlNKlg3xngV-NPO1KSazy4cJ02x7n1LsVbbrnkavoIyLpHuWrGl8d8naZWLJDeveQ/exec";
  // Main Hub Apps Script URL (for unified site-wide Visits tab)
  const VISIT_API_URL = "https://script.google.com/macros/s/AKfycbw5jgSbFaAK15qrjShDemlfkU8MNjKdIqTOsoW3EsUZVubldThzEcn5dTsR7H4S4S6ogA/exec";

  const COOLDOWN_MS = 30000; // 30s client-side cooldown between comments
  const DOWNLOAD_STORAGE_KEY = "elowen_v14_dl_tracked";

  // -------------------------------------------------------------------------
  // 1. Interactive Talk Hub Preview
  // -------------------------------------------------------------------------
  const talkData = {
    quest: {
      meta: "Quest Awareness · Dynamic Context",
      quote:
        "\"Honestly? Half the time I can't tell if we're saving Skyrim or poking an ancient hornets' nest with a very shiny stick. Still—whatever's waiting at the end of this quest, I've got your back.\"",
      note:
        "Checks your active & recently completed quests across all 22 covered Main Quest and College of Winterhold stages, delivering context-aware reactions plus fallback lines between quests.",
    },
    backstory: {
      meta: "Backstory · Personal Lore",
      quote:
        "\"I didn't exactly take the scenic route to Skyrim. Let's just say when you're a Lilmothiit wandering north of Black Marsh, you learn to travel light, trust your instincts, and keep good company.\"",
      note:
        "Unlocks multi-part personal lore conversations about Elowen's origins and journey across Tamriel.",
    },
    tail: {
      meta: "Lilmothiit · Fox-Tail Banter",
      quote:
        "\"Yes, it's real. Yes, it's ridiculously fluffy. And no, you don't get to brush it unless we've survived at least one dragon attack together first.\"",
      note:
        "Playful custom lines referencing her HDT-SMP fox tail and Lilmothiit heritage.",
    },
    checkin: {
      meta: "Affinity System · Companion Check-In",
      quote:
        "\"Better now that we're actually moving. Sitting around taverns makes my ears twitch—though I wouldn't say no to a warm fire once we're done clearing out whatever ruins you've picked next.\"",
      note:
        "Reflects Elowen's evolving Affinity level as you adventure, fight, and talk together.",
    },
    skyrim: {
      meta: "Skyrim · World Commentary",
      quote:
        "\"Freezing winds, ancient stone ruins every hundred paces, and Nords who treat frostbite like a mild inconvenience. Honestly? It's starting to grow on me.\"",
      note:
        "Elowen shares her thoughts on Skyrim's holds, weather, politics, and local quirks.",
    },
    banter: {
      meta: "Banter · Lighthearted Dialogue",
      quote:
        "\"Wait—let me guess. You saw a suspiciously quiet cave on the horizon and thought, 'Surely there's nothing trying to eat us in there.' Lead the way, fearless leader.\"",
      note:
        "Randomized companion banter lines to keep long stretches on the road lively.",
    },
  };

  const topicBtns = document.querySelectorAll(".ef-topic-btn");
  const talkMeta = document.getElementById("talkMeta");
  const talkQuote = document.getElementById("talkQuote");
  const talkNote = document.getElementById("talkNote");

  topicBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-topic");
      const entry = talkData[key];
      if (!entry) return;
      topicBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      if (talkMeta) talkMeta.textContent = entry.meta;
      if (talkQuote) talkQuote.textContent = entry.quote;
      if (talkNote) talkNote.textContent = entry.note;
    });
  });

  // -------------------------------------------------------------------------
  // 2. Filterable Quest Coverage (22 Quests)
  // -------------------------------------------------------------------------
  const filterBtns = document.querySelectorAll(".ef-filter-btn");
  const questItems = document.querySelectorAll(".ef-quest-item");
  const countPill = document.getElementById("questVisibleCount");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      let visible = 0;
      questItems.forEach((item) => {
        const match = filter === "all" || item.getAttribute("data-cat") === filter;
        item.style.display = match ? "" : "none";
        if (match) visible++;
      });
      if (countPill) {
        countPill.textContent = visible + (visible === 1 ? " Quest" : " Quests");
      }
    });
  });

  // -------------------------------------------------------------------------
  // 3. Download Tracker + Community Comments (Google Apps Script)
  // -------------------------------------------------------------------------
  const downloadCountEls = document.querySelectorAll("[data-download-count]");
  const downloadLinks = document.querySelectorAll("[data-track-download]");
  const commentsListEl = document.getElementById("efCommentsList");
  const commentsCountEl = document.getElementById("efCommentsCount");
  const commentForm = document.getElementById("efCommentForm");
  const commentFeedback = document.getElementById("efCommentFeedback");
  const commentSubmitBtn = document.getElementById("efCommentSubmit");

  let currentDownloads = null;

  function formatNumber(n) {
    return typeof n === "number" && !Number.isNaN(n)
      ? n.toLocaleString("en-US")
      : "--";
  }

  function updateDownloadDisplay(count) {
    currentDownloads = Number(count);
    downloadCountEls.forEach((el) => {
      el.textContent = formatNumber(currentDownloads);
    });
  }

  function formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function setFeedback(msg, type) {
    if (!commentFeedback) return;
    commentFeedback.textContent = msg;
    commentFeedback.className = "ef-feedback" + (type ? " ef-feedback-" + type : "");
  }

  function renderComments(comments) {
    if (!commentsListEl) return;
    commentsListEl.innerHTML = "";

    if (commentsCountEl) {
      const len = Array.isArray(comments) ? comments.length : 0;
      commentsCountEl.textContent = len + (len === 1 ? " Comment" : " Comments");
    }

    if (!Array.isArray(comments) || comments.length === 0) {
      const empty = document.createElement("div");
      empty.className = "ef-comments-empty";
      empty.textContent = "No comments yet. Be the first to share feedback on Elowen!";
      commentsListEl.appendChild(empty);
      return;
    }

    comments.forEach((item) => {
      const card = document.createElement("article");
      card.className = "ef-comment-card";

      const head = document.createElement("div");
      head.className = "ef-comment-head";

      const authorWrap = document.createElement("div");
      authorWrap.className = "ef-comment-author-wrap";

      const author = document.createElement("span");
      author.className = "ef-comment-author";
      author.textContent = item.name || "Anonymous";

      const tag = document.createElement("span");
      tag.className = "ef-comment-tag";
      tag.textContent = item.tag || "General Feedback";

      authorWrap.appendChild(author);
      authorWrap.appendChild(tag);

      const dateEl = document.createElement("time");
      dateEl.className = "ef-comment-date";
      dateEl.textContent = formatDate(item.timestamp);

      head.appendChild(authorWrap);
      head.appendChild(dateEl);

      const body = document.createElement("p");
      body.className = "ef-comment-body";
      body.textContent = item.comment || "";

      card.appendChild(head);
      card.appendChild(body);
      commentsListEl.appendChild(card);
    });
  }

  async function loadLiveData() {
    if (!APPS_SCRIPT_URL) {
      downloadCountEls.forEach((el) => (el.textContent = "Setup"));
      if (commentsListEl) {
        commentsListEl.innerHTML =
          '<div class="ef-comments-empty">Connect your Google Apps Script URL in <code>js/follower.js</code> to enable live comments &amp; download tracking.</div>';
      }
      if (commentsCountEl) commentsCountEl.textContent = "Not Connected";
      return;
    }

    try {
      const res = await fetch(APPS_SCRIPT_URL, { method: "GET", cache: "no-store" });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Failed to load data.");
      updateDownloadDisplay(data.downloads);
      renderComments(data.comments || []);
    } catch (err) {
      if (commentsListEl) {
        commentsListEl.innerHTML =
          '<div class="ef-comments-empty">Could not load comments right now. Please try refreshing the page.</div>';
      }
    }
  }

  function trackDownloadClick() {
    if (!APPS_SCRIPT_URL) return;

    try {
      if (sessionStorage.getItem(DOWNLOAD_STORAGE_KEY) === "1") return;
      sessionStorage.setItem(DOWNLOAD_STORAGE_KEY, "1");
    } catch (_) {}

    if (typeof currentDownloads === "number") {
      updateDownloadDisplay(currentDownloads + 1);
    }

    const body = JSON.stringify({ action: "download" });
    fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: body,
      keepalive: true,
    })
      .then((r) => r.json())
      .then((data) => {
        if (data && data.ok && typeof data.downloads === "number") {
          updateDownloadDisplay(data.downloads);
        }
      })
      .catch(() => {});
  }

  downloadLinks.forEach((link) => {
    link.addEventListener("click", trackDownloadClick);
  });

  if (commentForm) {
    commentForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (!APPS_SCRIPT_URL) {
        setFeedback("Apps Script URL is not configured yet in js/follower.js.", "error");
        return;
      }

      const lastPost = Number(localStorage.getItem("elowen_last_comment_ts") || 0);
      if (Date.now() - lastPost < COOLDOWN_MS) {
        setFeedback("Please wait a few seconds before posting another comment.", "error");
        return;
      }

      const name = (document.getElementById("efCommentName")?.value || "").trim();
      const tag = (document.getElementById("efCommentTag")?.value || "General Feedback").trim();
      const comment = (document.getElementById("efCommentText")?.value || "").trim();
      const website = (document.getElementById("efCommentWebsite")?.value || "").trim();

      if (name.length < 2) {
        setFeedback("Please enter your name (at least 2 characters).", "error");
        return;
      }
      if (comment.length < 3) {
        setFeedback("Please write a comment before submitting.", "error");
        return;
      }

      if (commentSubmitBtn) {
        commentSubmitBtn.disabled = true;
        commentSubmitBtn.textContent = "Posting...";
      }
      setFeedback("", "");

      try {
        const res = await fetch(APPS_SCRIPT_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            action: "comment",
            name: name,
            tag: tag,
            comment: comment,
            website: website,
          }),
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || "Could not post comment.");

        try {
          localStorage.setItem("elowen_last_comment_ts", String(Date.now()));
        } catch (_) {}

        commentForm.reset();
        if (data.approved) {
          setFeedback("Thanks! Your comment has been posted.", "success");
          await loadLiveData();
        } else {
          setFeedback("Thanks! Your comment was submitted and is awaiting approval.", "success");
        }
      } catch (err) {
        setFeedback(err.message || "Error posting comment. Please try again.", "error");
      } finally {
        if (commentSubmitBtn) {
          commentSubmitBtn.disabled = false;
          commentSubmitBtn.textContent = "Post Comment";
        }
      }
    });
  }

  loadLiveData();

  // -------------------------------------------------------------------------
  // 4. Hidden Session Visit Tracker (Main Visits Sheet)
  // -------------------------------------------------------------------------
  (function trackVisit() {
    if (!VISIT_API_URL) return;
    const page = location.pathname || "/follower.html";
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
