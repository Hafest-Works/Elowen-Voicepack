/**
 * Hafest-Works Modder Resources — Tabs, Hash Deep-Links & Copy-to-Clipboard
 */
(function () {
  const tabBtns = document.querySelectorAll(".mr-tab-btn");
  const panels = document.querySelectorAll(".mr-panel");

  function setTab(target) {
    tabBtns.forEach((b) => {
      const active = b.getAttribute("data-tab") === target;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    panels.forEach((p) => {
      const mod = p.getAttribute("data-mod");
      const show = target === "all" || mod === target;
      p.hidden = !show;
    });
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      setTab(btn.getAttribute("data-tab") || "all");
    });
  });

  // Support deep links like community.html#res-aruin
  const hashMap = {
    "#res-elowen": "elowen",
    "#res-aruin": "aruin",
    "#res-banter": "banter",
    "#res-shared": "shared",
  };
  if (window.location.hash && hashMap[window.location.hash]) {
    setTab(hashMap[window.location.hash]);
  }

  // Copy text from data-copy or from a target <pre> element (data-copy-target)
  function copyText(text, btn) {
    const done = () => {
      const orig = btn.textContent;
      btn.textContent = "Copied!";
      btn.classList.add("copied");
      setTimeout(() => {
        btn.textContent = orig;
        btn.classList.remove("copied");
      }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        done();
      });
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      done();
    }
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const text = btn.getAttribute("data-copy");
      if (text) copyText(text, btn);
    });
  });

  document.querySelectorAll("[data-copy-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-copy-target");
      const el = id ? document.getElementById(id) : null;
      if (el) copyText(el.textContent || "", btn);
    });
  });
})();
