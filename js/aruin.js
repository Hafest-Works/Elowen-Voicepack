/**
 * Aruin the Lilmothiit — Follower Page Interactive Logic
 * Handles:
 * - Interactive Talk Hub Preview
 * - Filterable 22-Quest Coverage (Main Quest + Civil War)
 * - Copy-to-Clipboard for Console Commands
 * - Live Download Tracker, Community Comments, Player Name Requests & Hidden Visit Tracker (Google Apps Script)
 */
(function () {
  const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbw5jgSbFaAK15qrjShDemlfkU8MNjKdIqTOsoW3EsUZVubldThzEcn5dTsR7H4S4S6ogA/exec";
  const BOARD_KEY = "aruin";
  const COOLDOWN_MS = 30000;
  const DOWNLOAD_STORAGE_KEY = "aruin_dl_tracked";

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

  // 2. Interactive Talk Hub Preview
  const talkData = {
    rescue: {
      meta: "Backstory · The Rescue",
      quote:
        "\"Those children didn't deserve to end up in iron chains. Holding the slavers off long enough for them to slip away was the only choice worth making—even if it landed me in that cage until you showed up.\"",
      note:
        "Available right after you free Aruin from the slaver hideout near Windhelm and invite him along.",
    },
    checkin: {
      meta: "Friendship · Caring Check-In",
      quote:
        "\"I'm holding up just fine—it's you I'm keeping an eye on. You've been pushing hard since sunrise, so say the word if we should find a warm hearth for the night.\"",
      note:
        "Grows warmer and more personal as your friendship rises—and shifts into deeply caring romance lines if you choose to court or marry him.",
    },
    campfire: {
      meta: "Friend Tier · Roots & Memories",
      quote:
        "\"Our grandmother used to bake honey-spiced flatbread over an open hearth back in the old enclave. Even two centuries later, a crackling fire still makes me think of home.\"",
      note:
        "Unlocks naturally as your friendship deepens, sharing stories about his Lilmothiit heritage and life before Skyrim.",
    },
    family: {
      meta: "Confidant Tier · Family Custom",
      quote:
        "\"Our families learned to hide their tails generations ago just to stay safe. I followed the custom out of respect for them—no bitterness, just caution. Still, I've always admired anyone brave enough to live openly.\"",
      note:
        "A personal confidant conversation explaining why Aruin has no tail while keeping his gentle, grounded outlook.",
    },
    skyrim: {
      meta: "Newcomer · First Impressions of Skyrim",
      quote:
        "\"Everything up here is carved out of cold stone and stubborn pride—freezing mountain passes one hour, roaring tavern hearths the next. I'm still getting used to it, honestly.\"",
      note:
        "Unlike Elowen, Aruin is brand-new to Skyrim and reacts to its cities, inns, and ruins with genuine newcomer curiosity.",
    },
    quest: {
      meta: "Quest Commentary · Main Quest & Civil War",
      quote:
        "\"Dragons overhead and armies marching along the roads—Skyrim certainly doesn't believe in quiet seasons. Wherever you decide to stand, I'll be right beside you.\"",
      note:
        "Reacts naturally across all 22 covered Main Quest and Civil War milestones, with follow-up dialogue whenever he makes a remark.",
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

  // 3. Filterable Quest Coverage (22 Quests)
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

  // 4. Live Download Tracker & Community Comments (Google Apps Script)
  const downloadCountEls = document.querySelectorAll("[data-download-count]");
  const downloadLinks = document.querySelectorAll("[data-track-download]");
  const commentsListEl = document.getElementById("efCommentsList");
  const commentsCountEl = document.getElementById("efCommentsCount");
  const commentForm = document.getElementById("efCommentForm");
  const commentFeedback = document.getElementById("efCommentFeedback");
  const commentSubmitBtn = document.getElementById("efCommentSubmit");

  let currentDownloads = null;

  function updateDownloadDisplay(count) {
    currentDownloads = Number(count);
    downloadCountEls.forEach((el) => {
      el.textContent =
        typeof currentDownloads === "number" && !Number.isNaN(currentDownloads)
          ? currentDownloads.toLocaleString("en-US")
          : "--";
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
    const len = Array.isArray(comments) ? comments.length : 0;
    if (commentsCountEl) {
      commentsCountEl.textContent = len + (len === 1 ? " Comment" : " Comments");
    }
    if (len === 0) {
      const empty = document.createElement("div");
      empty.className = "ef-comments-empty";
      empty.textContent = "No comments yet. Be the first to share feedback on Aruin!";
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
      if (item.timestamp) {
        const d = new Date(item.timestamp);
        dateEl.textContent = Number.isNaN(d.getTime())
          ? String(item.timestamp)
          : d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
      }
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
    if (!APPS_SCRIPT_URL) return;
    try {
      const sep = APPS_SCRIPT_URL.includes("?") ? "&" : "?";
      const res = await fetch(
        `${APPS_SCRIPT_URL}${sep}action=comments&board=${BOARD_KEY}&_t=${Date.now()}`,
        { method: "GET", cache: "no-store" }
      );
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Failed to load data.");
      updateDownloadDisplay(data.downloads);
      renderComments(data.comments || []);
    } catch (_) {
      if (commentsListEl) {
        commentsListEl.innerHTML =
          '<div class="ef-comments-empty">Could not load comments right now. Please try refreshing the page.</div>';
      }
    }
  }

  downloadLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (!APPS_SCRIPT_URL) return;
      try {
        if (sessionStorage.getItem(DOWNLOAD_STORAGE_KEY) === "1") return;
        sessionStorage.setItem(DOWNLOAD_STORAGE_KEY, "1");
      } catch (_) {}
      if (typeof currentDownloads === "number") updateDownloadDisplay(currentDownloads + 1);
      fetch(APPS_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "download", board: BOARD_KEY }),
        keepalive: true,
      })
        .then((r) => r.json())
        .then((data) => {
          if (data && data.ok && typeof data.downloads === "number") {
            updateDownloadDisplay(data.downloads);
          }
        })
        .catch(() => {});
    });
  });

  if (commentForm) {
    commentForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!APPS_SCRIPT_URL) {
        setFeedback("Comments endpoint is not configured.", "error");
        return;
      }
      const lastPost = Number(localStorage.getItem("aruin_last_comment_ts") || 0);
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
            board: BOARD_KEY,
            name,
            tag,
            comment,
            website,
          }),
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || "Could not post comment.");
        try {
          localStorage.setItem("aruin_last_comment_ts", String(Date.now()));
        } catch (_) {}
        commentForm.reset();
        setFeedback(
          data.approved
            ? "Thanks! Your comment has been posted."
            : "Thanks! Your comment was submitted and is awaiting approval.",
          "success"
        );
        if (data.approved) await loadLiveData();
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

  // 5. Hidden Session Visit Tracker (Main Visits Sheet)
  (function trackVisit() {
    if (!APPS_SCRIPT_URL) return;
    const page = location.pathname || "/aruin.html";
    const key = "elowen_visited_" + page;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch (_) {}
    fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "visit", page }),
      keepalive: true,
    }).catch(() => {});
  })();

  // 6. Upcoming Patch: Player Name Request Form (Google Apps Script)
  const nameReqForm = document.getElementById("efNameRequestForm");
  const nameReqInput = document.getElementById("efNameRequestInput");
  const nameReqType = document.getElementById("efNameRequestType");
  const nameReqPronounce = document.getElementById("efNameRequestPronounce");
  const nameReqWebsite = document.getElementById("efNameRequestWebsite");
  const nameReqSubmit = document.getElementById("efNameRequestSubmit");
  const nameReqFeedback = document.getElementById("efNameRequestFeedback");
  const nameReqCountEl = document.getElementById("efNameRequestCount");
  const nameReqPopularEl = document.getElementById("efNameRequestPopular");

  const NAME_REQ_COOLDOWN_MS = 10000;
  const NAME_REQ_VOTED_KEY = "aruin_requested_names_v1";

  function setNameReqFeedback(msg, type) {
    if (!nameReqFeedback) return;
    nameReqFeedback.textContent = msg;
    nameReqFeedback.className = "ef-feedback" + (type ? " ef-feedback-" + type : "");
  }

  function getVotedNameKeys() {
    try {
      const raw = localStorage.getItem(NAME_REQ_VOTED_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveVotedNameKey(key) {
    try {
      const list = getVotedNameKeys();
      if (!list.includes(key)) {
        list.push(key);
        localStorage.setItem(NAME_REQ_VOTED_KEY, JSON.stringify(list.slice(-100)));
      }
    } catch (_) {}
  }

  function renderNameRequestsSummary(data) {
    const names = Array.isArray(data && data.names) ? data.names : [];
    const count = names.length;

    if (nameReqCountEl) {
      if (count === 0) {
        nameReqCountEl.textContent = "Open";
      } else {
        nameReqCountEl.textContent = count + (count === 1 ? " Name" : " Names");
      }
    }

    if (nameReqPopularEl) {
      if (count === 0) {
        nameReqPopularEl.style.display = "none";
        nameReqPopularEl.textContent = "";
      } else {
        const top = names.slice(0, 10).map((item) => {
          const votes = Number(item.votes) || 1;
          return votes > 1 ? `${item.name} (${votes})` : item.name;
        });
        nameReqPopularEl.textContent = "Most requested so far: " + top.join(", ") + (count > 10 ? " ..." : "");
        nameReqPopularEl.style.display = "";
      }
    }
  }

  async function loadNameRequests() {
    if (!APPS_SCRIPT_URL || !nameReqForm) return;
    try {
      const sep = APPS_SCRIPT_URL.includes("?") ? "&" : "?";
      const res = await fetch(
        `${APPS_SCRIPT_URL}${sep}action=name_requests&_t=${Date.now()}`,
        { method: "GET", cache: "no-store" }
      );
      const data = await res.json();
      if (data && data.ok) {
        renderNameRequestsSummary(data);
      }
    } catch (_) {
      // Non-blocking: form stays usable even if initial summary fetch fails
    }
  }

  if (nameReqForm) {
    nameReqForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!APPS_SCRIPT_URL) {
        setNameReqFeedback("Name request endpoint is not configured.", "error");
        return;
      }

      const lastReq = Number(localStorage.getItem("aruin_last_name_req_ts") || 0);
      if (Date.now() - lastReq < NAME_REQ_COOLDOWN_MS) {
        setNameReqFeedback("Please wait a few seconds before submitting another name.", "error");
        return;
      }

      const requestedName = (nameReqInput ? nameReqInput.value : "").trim().replace(/\s+/g, " ");
      const nameType = (nameReqType ? nameReqType.value : "Character Name").trim();
      const pronunciation = (nameReqPronounce ? nameReqPronounce.value : "").trim().replace(/\s+/g, " ");
      const website = (nameReqWebsite ? nameReqWebsite.value : "").trim();

      if (requestedName.length < 2) {
        setNameReqFeedback("Please enter a name (at least 2 characters).", "error");
        return;
      }
      if (requestedName.length > 40) {
        setNameReqFeedback("Please keep the requested name under 40 characters.", "error");
        return;
      }

      const voteKey = requestedName.toLowerCase() + "|" + nameType.toLowerCase();
      if (getVotedNameKeys().includes(voteKey)) {
        setNameReqFeedback(`You already requested "${requestedName}" — feel free to suggest another name!`, "error");
        return;
      }

      if (nameReqSubmit) {
        nameReqSubmit.disabled = true;
        nameReqSubmit.textContent = "Sending...";
      }
      setNameReqFeedback("", "");

      try {
        const res = await fetch(APPS_SCRIPT_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            action: "name_request",
            requestedName,
            nameType,
            pronunciation,
            website,
          }),
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || "Could not submit name request.");

        try {
          localStorage.setItem("aruin_last_name_req_ts", String(Date.now()));
        } catch (_) {}
        saveVotedNameKey(voteKey);

        nameReqForm.reset();
        const displayName = data.name || requestedName;
        if (data.duplicate) {
          setNameReqFeedback(
            `Thanks! Added your vote for "${displayName}" (now at ${data.votes} requests).`,
            "success"
          );
        } else {
          setNameReqFeedback(
            `Thanks! "${displayName}" has been added to the request list.`,
            "success"
          );
        }
        await loadNameRequests();
      } catch (err) {
        setNameReqFeedback(err.message || "Error submitting request. Please try again.", "error");
      } finally {
        if (nameReqSubmit) {
          nameReqSubmit.disabled = false;
          nameReqSubmit.textContent = "Request Name";
        }
      }
    });

    loadNameRequests();
  }
})();
