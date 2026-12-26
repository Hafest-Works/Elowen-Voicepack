/**
 * Hafest-Works Community Project & Modder Resources
 * Handles:
 *  - Modder Reference Tabs, Hash Deep-Links & Copy-to-Clipboard
 *  - Community Translations CSV Pre-Flight Validator, Base64 Upload-Back & Approved List
 *  - Hidden Session Visit Tracker
 */
(function () {
  const TRANSLATIONS_API_URL = "https://script.google.com/macros/s/AKfycbwDRXu1YZTzQmDWjsng00FAi4AQq4VHwZC_4_NdVUinFOIRyI_47g7HedK5ri4NDN9uFw/exec";
  const VISIT_API_URL = "https://script.google.com/macros/s/AKfycbw5jgSbFaAK15qrjShDemlfkU8MNjKdIqTOsoW3EsUZVubldThzEcn5dTsR7H4S4S6ogA/exec";
  const MAX_CSV_BYTES = 5 * 1024 * 1024; // 5 MB safety cap
  const UPLOAD_COOLDOWN_MS = 30000;

  // =========================================================================
  // 1. Modder Reference Tabs & Hash Deep-Links
  // =========================================================================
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

  const hashMap = {
    "#res-elowen": "elowen",
    "#res-aruin": "aruin",
    "#res-banter": "banter",
    "#res-shared": "shared",
  };
  if (window.location.hash && hashMap[window.location.hash]) {
    setTab(hashMap[window.location.hash]);
  }

  // =========================================================================
  // 2. Copy-to-Clipboard
  // =========================================================================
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

  // =========================================================================
  // 3. Community Translations — Client-Side CSV Inspector & Upload-Back Hub
  // =========================================================================
  const form = document.getElementById("translationUploadForm");
  if (form) {
    const pluginSelect = document.getElementById("trPlugin");
    const langSelect = document.getElementById("trLanguage");
    const customLangWrap = document.getElementById("trCustomLangWrap");
    const customLangInput = document.getElementById("trCustomLang");
    const creditInput = document.getElementById("trCreditName");
    const urlInput = document.getElementById("trCreditUrl");
    const prefSelect = document.getElementById("trDistPref");
    const notesInput = document.getElementById("trNotes");
    const hpInput = document.getElementById("trWebsite");
    const fileInput = document.getElementById("trCsvFile");
    const dropzone = document.getElementById("trDropzone");
    const dropTitle = document.getElementById("trDropTitle");
    const dropHint = document.getElementById("trDropHint");
    const previewBox = document.getElementById("trPreviewBox");
    const submitBtn = document.getElementById("trSubmitBtn");
    const feedbackEl = document.getElementById("trFeedback");

    let selectedFile = null;
    let parsedFileState = null; // { base64, filename, sizeBytes, valid, stats }
    let lastUploadTime = 0;

    function showFeedback(msg, kind) {
      if (!feedbackEl) return;
      feedbackEl.textContent = msg;
      feedbackEl.classList.remove("is-ok", "is-err");
      if (kind === "ok") feedbackEl.classList.add("is-ok");
      if (kind === "err") feedbackEl.classList.add("is-err");
    }

    function showPreview(htmlText, kind) {
      if (!previewBox) return;
      previewBox.hidden = false;
      previewBox.textContent = htmlText;
      previewBox.classList.remove("is-warn", "is-err");
      if (kind === "warn") previewBox.classList.add("is-warn");
      if (kind === "err") previewBox.classList.add("is-err");
    }

    if (langSelect && customLangWrap) {
      langSelect.addEventListener("change", () => {
        const isOther = langSelect.value === "OTHER";
        customLangWrap.hidden = !isOther;
        if (customLangInput) customLangInput.required = isOther;
      });
    }

    // Minimal RFC-4180 CSV parser supporting quoted multi-line cells (for Books/Letters)
    function parseCsvRows(text, delim) {
      const rows = [];
      let row = [];
      let field = "";
      let inQuotes = false;
      let i = 0;
      const len = text.length;

      while (i < len) {
        const ch = text[i];
        if (inQuotes) {
          if (ch === '"') {
            if (i + 1 < len && text[i + 1] === '"') {
              field += '"';
              i += 2;
              continue;
            }
            inQuotes = false;
            i += 1;
            continue;
          }
          field += ch;
          i += 1;
        } else {
          if (ch === '"' && field.length === 0) {
            inQuotes = true;
            i += 1;
          } else if (ch === delim) {
            row.push(field);
            field = "";
            i += 1;
          } else if (ch === "\r" || ch === "\n") {
            row.push(field);
            field = "";
            if (row.length > 1 || row[0].trim() !== "") {
              rows.push(row);
            }
            row = [];
            if (ch === "\r" && i + 1 < len && text[i + 1] === "\n") {
              i += 2;
            } else {
              i += 1;
            }
          } else {
            field += ch;
            i += 1;
          }
        }
      }
      if (field.length > 0 || row.length > 0) {
        row.push(field);
        if (row.length > 1 || row[0].trim() !== "") rows.push(row);
      }
      return rows;
    }

    function arrayBufferToBase64(buf) {
      const bytes = new Uint8Array(buf);
      const chunkSize = 0x8000;
      const parts = [];
      for (let i = 0; i < bytes.length; i += chunkSize) {
        parts.push(String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize)));
      }
      return btoa(parts.join(""));
    }

    function decodeCsvForPreview(buf) {
      const bytes = new Uint8Array(buf);
      // Detect UTF-16 BOM (Excel "Unicode Text") vs UTF-8
      if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
        try {
          return new TextDecoder("utf-16le").decode(bytes);
        } catch (_) {}
      }
      if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
        try {
          return new TextDecoder("utf-16be").decode(bytes);
        } catch (_) {}
      }
      return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    }

    function detectPluginFromCsv(rows, colMap, filename) {
      const lower = (filename || "").toLowerCase();
      if (lower.includes("banter")) return "AruinElowenBanter";
      if (lower.includes("aruin")) return "AruinFollower";
      if (lower.includes("elowen")) return "ElowenFollower";
      const qtIdx = colMap["quest_topic"];
      if (qtIdx !== undefined) {
        for (let r = 1; r < Math.min(rows.length, 40); r++) {
          const qt = (rows[r][qtIdx] || "").toLowerCase();
          if (qt.includes("aebanter")) return "AruinElowenBanter";
          if (qt.includes("aruin")) return "AruinFollower";
          if (qt.includes("elowen")) return "ElowenFollower";
        }
      }
      return "";
    }

    function inspectSelectedFile(file) {
      selectedFile = null;
      parsedFileState = null;
      showFeedback("", "");

      if (!file) {
        if (previewBox) previewBox.hidden = true;
        return;
      }

      const nameLower = file.name.toLowerCase();
      if (!nameLower.endsWith(".csv") && !nameLower.endsWith(".tsv") && !nameLower.endsWith(".txt")) {
        showPreview("Please select a .csv file downloaded from the templates above.", "err");
        return;
      }
      if (file.size === 0) {
        showPreview("That file is empty (0 bytes).", "err");
        return;
      }
      if (file.size > MAX_CSV_BYTES) {
        showPreview("File is larger than the 5 MB limit (" + (file.size / 1048576).toFixed(2) + " MB). Make sure you saved as CSV (not .xlsx).", "err");
        return;
      }

      if (dropTitle) dropTitle.textContent = file.name;
      if (dropHint) dropHint.textContent = (file.size / 1024).toFixed(1) + " KB · Checking columns & translation coverage...";

      const reader = new FileReader();
      reader.onload = () => {
        try {
          const buf = reader.result;
          const text = decodeCsvForPreview(buf).replace(/^\uFEFF/, "");
          const firstLine = (text.split(/\r?\n/)[0] || "");
          let delim = ",";
          if (firstLine.includes("\t") && (firstLine.match(/\t/g) || []).length >= 4) delim = "\t";
          else if (firstLine.includes(";") && !firstLine.includes(",") && (firstLine.match(/;/g) || []).length >= 4) delim = ";";

          const rows = parseCsvRows(text, delim);
          if (rows.length < 2) {
            showPreview("Could not read rows from this CSV. Make sure it has a header row and translation rows.", "err");
            return;
          }

          const colMap = {};
          rows[0].forEach((h, idx) => {
            colMap[h.trim().toLowerCase()] = idx;
          });

          const keyIdx = colMap["key"];
          const transIdx = colMap["translation"];
          const srcIdx = colMap["english_source"];
          const catIdx = colMap["category"];

          if (keyIdx === undefined || transIdx === undefined) {
            showPreview(
              "Missing required 'Key' or 'Translation' column. Please use one of the official template CSVs above without renaming the header columns.",
              "err"
            );
            return;
          }

          let totalCore = 0;
          let translatedCore = 0;
          let totalOpt = 0;
          let translatedOpt = 0;
          let validKeyRows = 0;

          for (let r = 1; r < rows.length; r++) {
            const cols = rows[r];
            const k = (cols[keyIdx] || "").trim();
            if (!k) continue;
            if (k.startsWith("ESP|") || k.startsWith("MCM|")) validKeyRows++;
            const cat = catIdx !== undefined ? (cols[catIdx] || "").trim() : "";
            const src = srcIdx !== undefined ? (cols[srcIdx] || "").trim() : "";
            const trn = (cols[transIdx] || "").trim();
            const isOpt = cat === "Custom Name Bank (Optional)";
            if (isOpt) totalOpt++;
            else totalCore++;

            if (trn && (trn !== src || k.startsWith("MCM|"))) {
              if (isOpt) translatedOpt++;
              else translatedCore++;
            }
          }

          if (validKeyRows === 0) {
            showPreview("No valid ESP| or MCM| Keys found in column A. Please keep the original Key column intact.", "err");
            return;
          }

          const totalTranslated = translatedCore + translatedOpt;
          const corePct = totalCore > 0 ? Math.round((translatedCore / totalCore) * 1000) / 10 : 0;
          const detectedPlugin = detectPluginFromCsv(rows, colMap, file.name);
          if (detectedPlugin && pluginSelect && !pluginSelect.dataset.userTouched) {
            pluginSelect.value = detectedPlugin;
          }

          const b64 = arrayBufferToBase64(buf);
          selectedFile = file;
          parsedFileState = {
            base64: b64,
            filename: file.name,
            sizeBytes: file.size,
            valid: totalTranslated > 0,
            stats: {
              totalRows: totalCore + totalOpt,
              totalCore,
              translatedCore,
              totalOpt,
              translatedOpt,
              corePct,
              detectedPlugin,
            },
          };

          if (dropHint) {
            dropHint.textContent = (file.size / 1024).toFixed(1) + " KB · Ready to upload";
          }

          if (totalTranslated === 0) {
            showPreview(
              "Template verified (" + totalCore.toLocaleString() + " core rows), but the 'Translation' column is currently empty. Fill in your translations before uploading!",
              "warn"
            );
          } else {
            let msg =
              "CSV Verified! Core coverage: " +
              translatedCore.toLocaleString() +
              " / " +
              totalCore.toLocaleString() +
              " (" +
              corePct +
              "%)";
            if (totalOpt > 0) {
              msg += " · Optional Name Bank: " + translatedOpt + " / " + totalOpt;
            }
            if (detectedPlugin && pluginSelect && pluginSelect.value !== detectedPlugin) {
              msg += " — Note: CSV looks like " + detectedPlugin + " (check Plugin selector above).";
              showPreview(msg, "warn");
            } else {
              showPreview(msg, "ok");
            }
          }
        } catch (err) {
          showPreview("Error reading CSV file: " + (err && err.message ? err.message : String(err)), "err");
        }
      };
      reader.onerror = () => {
        showPreview("Could not read that file from disk. Please try selecting it again.", "err");
      };
      reader.readAsArrayBuffer(file);
    }

    if (pluginSelect) {
      pluginSelect.addEventListener("change", () => {
        pluginSelect.dataset.userTouched = "1";
      });
    }

    if (fileInput) {
      fileInput.addEventListener("change", () => {
        inspectSelectedFile(fileInput.files && fileInput.files[0] ? fileInput.files[0] : null);
      });
    }

    if (dropzone && fileInput) {
      ["dragenter", "dragover"].forEach((ev) => {
        dropzone.addEventListener(ev, (e) => {
          e.preventDefault();
          dropzone.classList.add("is-dragover");
        });
      });
      ["dragleave", "drop"].forEach((ev) => {
        dropzone.addEventListener(ev, (e) => {
          e.preventDefault();
          dropzone.classList.remove("is-dragover");
        });
      });
      dropzone.addEventListener("drop", (e) => {
        const dt = e.dataTransfer;
        if (dt && dt.files && dt.files[0]) {
          inspectSelectedFile(dt.files[0]);
        }
      });
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      showFeedback("", "");

      if (hpInput && hpInput.value.trim() !== "") {
        showFeedback("Thanks! Submission received.", "ok");
        return;
      }

      const now = Date.now();
      if (now - lastUploadTime < UPLOAD_COOLDOWN_MS) {
        showFeedback("Please wait a few seconds before uploading another file.", "err");
        return;
      }

      const creditName = creditInput ? creditInput.value.trim() : "";
      if (!creditName) {
        showFeedback("Please enter the translator name or Nexus handle you'd like credited.", "err");
        if (creditInput) creditInput.focus();
        return;
      }

      const langVal = langSelect ? langSelect.value : "";
      let langCode = langVal;
      let langLabel = langSelect ? langSelect.options[langSelect.selectedIndex].text : "";
      if (langVal === "OTHER") {
        const custom = customLangInput ? customLangInput.value.trim() : "";
        if (!custom) {
          showFeedback("Please specify your language name / code.", "err");
          if (customLangInput) customLangInput.focus();
          return;
        }
        langLabel = custom;
        langCode = custom.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 8).toUpperCase() || "CUSTOM";
      }

      if (!selectedFile || !parsedFileState) {
        showFeedback("Please choose your translated .csv file first.", "err");
        return;
      }
      if (!parsedFileState.valid) {
        showFeedback("Your CSV doesn't have any filled rows in the 'Translation' column yet.", "err");
        return;
      }

      const payload = {
        action: "upload_translation",
        plugin: pluginSelect ? pluginSelect.value : "ElowenFollower",
        langCode,
        language: langLabel,
        creditName,
        creditUrl: urlInput ? urlInput.value.trim() : "",
        distributionPref: prefSelect ? prefSelect.value : "Bundle into Official FOMOD (with Credit)",
        notes: notesInput ? notesInput.value.trim() : "",
        filename: parsedFileState.filename,
        csvBase64: parsedFileState.base64,
        clientStats: parsedFileState.stats,
        website: hpInput ? hpInput.value : "",
      };

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Uploading CSV...";
      }
      showFeedback("Uploading your translation CSV to Google Drive...", "");

      try {
        const res = await fetch(TRANSLATIONS_API_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.ok === false || data.error) {
          throw new Error(data.error || "Upload failed (HTTP " + res.status + ").");
        }
        lastUploadTime = Date.now();
        showFeedback(
          data.message ||
            "Thank you! Your translation CSV was uploaded cleanly. Hafest will audit, compile the ESL + MCM, and include it with full credit!",
          "ok"
        );
        form.reset();
        selectedFile = null;
        parsedFileState = null;
        if (customLangWrap) customLangWrap.hidden = true;
        if (dropTitle) dropTitle.textContent = "Choose or drag your completed .csv file here";
        if (dropHint) dropHint.textContent = "UTF-8 CSV (or Excel/Sheets CSV) · Max 5 MB · Instant column check";
        if (previewBox) previewBox.hidden = true;
      } catch (err) {
        showFeedback(
          "Upload hiccup: " +
            (err && err.message ? err.message : "Network error") +
            " — please try again, or send the CSV via Nexus Mods DM!",
          "err"
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Upload Translation CSV";
        }
      }
    });

    // Optional: load newly approved community translations from Google Sheets
    const dynamicList = document.getElementById("trDynamicTranslations");
    if (dynamicList && TRANSLATIONS_API_URL) {
      fetch(TRANSLATIONS_API_URL + "?action=translations")
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!data || !Array.isArray(data.items) || data.items.length === 0) return;
          data.items.forEach((item) => {
            const card = document.createElement("div");
            card.className = "tr-lang-item";

            const top = document.createElement("div");
            top.className = "tr-lang-top";

            const title = document.createElement("span");
            title.className = "tr-lang-title";
            title.textContent = (item.language || item.langCode || "Community") + " — " + (item.plugin || "");

            const badge = document.createElement("span");
            badge.className = "tr-lang-badge" + (item.status === "In FOMOD" ? " is-official" : "");
            badge.textContent = item.status || "Community";

            top.appendChild(title);
            top.appendChild(badge);
            card.appendChild(top);

            const desc = document.createElement("p");
            desc.className = "tr-lang-desc";
            desc.textContent =
              "Translated by " +
              (item.creditName || "Community Translator") +
              (item.coverage ? " (" + item.coverage + ")" : "") +
              ".";
            card.appendChild(desc);

            if (item.creditUrl && /^https?:\/\//i.test(item.creditUrl)) {
              const links = document.createElement("div");
              links.className = "tr-lang-links";
              const a = document.createElement("a");
              a.className = "tr-lang-link";
              a.href = item.creditUrl;
              a.target = "_blank";
              a.rel = "noopener noreferrer";
              a.textContent = "Translator / Mod Page ↗";
              links.appendChild(a);
              card.appendChild(links);
            }

            dynamicList.appendChild(card);
          });
        })
        .catch(() => {});
    }
  }

  // =========================================================================
  // 4. Hidden Session Visit Tracker
  // =========================================================================
  (function trackVisit() {
    if (!VISIT_API_URL) return;
    const page = location.pathname || "/community.html";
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
