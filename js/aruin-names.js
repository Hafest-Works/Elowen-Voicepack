/**
 * Aruin Covered Names Search (v1.3.2 — 325 Voiced Names & Pet Names)
 * Lets players check if their name is already voiced before requesting it.
 */
(function () {
  const PET_NAMES = ["Love", "My Love", "Darling", "Sweetheart", "Dearest", "My Heart", "My Light", "My Home", "Little Star", "Starlight", "Moonlight", "Sunshine", "Treasure", "Beautiful", "Handsome", "My Lady", "My Lord", "Thane", "Dragonborn", "Champion"];
  const CHAR_NAMES = ["Aeliana", "Aelin", "Aera", "Aeric", "Aether", "Aiven", "Alara", "Alaric", "Alder", "Alex", "Alice", "Alistair", "Altair", "Althea", "Alva", "Amara", "Amelia", "Anna", "Ansel", "Anya", "Aradia", "Arden", "Aria", "Ariadne", "Ariel", "Arin", "Arthur", "Arwen", "Ash", "Ashen", "Aspen", "Astrid", "Aurelia", "Aurora", "Avalon", "Avery", "BasChan", "Bastian", "Benjamin", "Bjorn", "Blake", "Bramble", "Briar", "Brynja", "Caelen", "Caelis", "Caelum", "Cairn", "Calista", "Calliope", "Calypso", "Cameron", "Casey", "Caspian", "Cassia", "Cedric", "Celeste", "Celestia", "Celine", "Charlotte", "Chloe", "Cinder", "Cinderfall", "Ciri", "Clara", "Cleo", "Coraline", "Corbin", "Corvus", "Dael", "Dahlia", "Dakota", "Daniel", "Dante", "Daria", "Darian", "David", "Delilah", "Devon", "Diana", "Dorian", "Draven", "Drew", "Dusk", "Echo", "Eden", "Eira", "Elara", "Elden", "Elena", "Elenya", "Elira", "Elizabeth", "Elliot", "Elodie", "Elora", "Elysia", "Ember", "Emberlyn", "Emily", "Emma", "Enid", "Eris", "Esme", "Estelle", "Evander", "Evangeline", "Fable", "Fael", "Faelina", "Faye", "Fenn", "Fenris", "Finley", "Fiora", "Flint", "Freya", "Frost", "Gabriel", "Galadriel", "Gale", "Garrick", "Genevieve", "Gideon", "Grace", "Gwendolyn", "Gwyn", "Gwyneth", "Hadrian", "Halia", "Hallow", "Halvar", "Hannah", "Harper", "Haven", "Hawke", "Hazel", "Helga", "Henry", "Hestia", "Hollow", "Idalia", "Iliana", "Imogen", "Inara", "Indigo", "Ione", "Iris", "Isabella", "Isadora", "Isolde", "Ivara", "Ivor", "Jae", "Jaina", "James", "Jamie", "Jareth", "Jasmin", "Jordan", "Jory", "Judith", "Jules", "Julia", "Kae", "Kael", "Kaelen", "Kaelia", "Kai", "Kaia", "Kalina", "Kara", "Katarina", "Kestrel", "Kestrelin", "Kieran", "Kira", "Kit", "Lark", "Laura", "Lavinia", "Leander", "Leila", "Liam", "Lilith", "Lily", "Linden", "Lirael", "Lorelei", "Lucas", "Lucian", "Lumi", "Lyra", "Maeve", "Magnus", "Mairead", "Malik", "Marceline", "Marcus", "Maren", "Marigold", "Marlow", "Maya", "Melina", "Mia", "Mica", "Mio", "Mireille", "Moira", "Morgan", "Morrigan", "Moss", "Nadia", "Nalia", "Natalie", "Nerissa", "Nessa", "Niamh", "Nikolai", "Nora", "Nyx", "Nyxia", "Octavia", "Olivia", "Onyx", "Ophelia", "Oriana", "Orin", "Orion", "Orson", "Parker", "Perrin", "Petra", "Phoenix", "Quill", "Quinn", "Rachel", "Ragnar", "Rain", "Raven", "Reinhardt", "Ren", "Rhea", "Rhiannon", "Riley", "Riven", "River", "Robin", "Ronan", "Rook", "Rory", "Rosalind", "Rose", "Rovina", "Rowan", "Rune", "Sabine", "Sable", "Saffron", "Sage", "Sam", "Samira", "Sarah", "Scarlett", "Selene", "Sera", "Seraphina", "Shade", "Shay", "Shen Danran", "Sigrid", "Silver", "Sky", "Sol", "Solveig", "Sophia", "Sophie", "Soraya", "Soren", "Sorrel", "Stellan", "Storm", "Sylvan", "Sylvi", "Sylvia", "Talia", "Talis", "Taylor", "Thalia", "Thea", "Theron", "Thorn", "Torin", "Tristan", "Vale", "Valen", "Valeria", "Valkyrie", "Vesper", "Vespera", "Victoria", "Wren", "Yennefer", "Zara", "Zoe"];

  function getBucket(name) {
    const ch = (name || "").trim().charAt(0).toUpperCase();
    if (ch >= "A" && ch <= "C") return "A-C";
    if (ch >= "D" && ch <= "G") return "D-G";
    if (ch >= "H" && ch <= "L") return "H-L";
    if (ch >= "M" && ch <= "R") return "M-R";
    return "S-Z";
  }

  const ALL_ITEMS = [
    ...PET_NAMES.map((name) => ({ name, type: "pet", bucket: "Pet Names" })),
    ...CHAR_NAMES.map((name) => ({ name, type: "char", bucket: getBucket(name) })),
  ];

  const searchInput = document.getElementById("aruinNameSearch");
  const clearBtn = document.getElementById("aruinNameClear");
  const filterBtns = document.querySelectorAll(".an-filter-btn");
  const statusEl = document.getElementById("aruinNameStatus");
  const gridEl = document.getElementById("aruinNameGrid");
  const emptyEl = document.getElementById("aruinNameEmpty");
  const emptyQueryEl = document.getElementById("aruinNameEmptyQuery");
  const prefillBtn = document.getElementById("aruinNamePrefillBtn");
  const requestInput = document.getElementById("efNameRequestInput");

  if (!searchInput || !gridEl) return;

  let activeFilter = "all";

  function render() {
    const rawQ = (searchInput.value || "").trim();
    const q = rawQ.toLowerCase();
    if (clearBtn) clearBtn.style.display = rawQ ? "inline-flex" : "none";

    const matches = ALL_ITEMS.filter((item) => {
      if (activeFilter !== "all" && item.type !== activeFilter) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q);
    });

    gridEl.innerHTML = "";

    if (matches.length === 0) {
      gridEl.hidden = true;
      if (emptyEl) emptyEl.hidden = false;
      if (emptyQueryEl) emptyQueryEl.textContent = rawQ;
      if (statusEl) {
        statusEl.textContent = 'No matches for "' + rawQ + '" in Aruin\'s 325 voiced names.';
      }
      return;
    }

    gridEl.hidden = false;
    if (emptyEl) emptyEl.hidden = true;

    const exactHit = q
      ? matches.find((m) => m.name.toLowerCase() === q)
      : null;

    if (statusEl) {
      if (exactHit) {
        statusEl.innerHTML =
          '<strong>Yes!</strong> Aruin already voices <strong>' +
          exactHit.name +
          '</strong> (MCM: <code>' +
          exactHit.bucket +
          '</code> · auto-detected on load).';
      } else if (q) {
        statusEl.textContent =
          "Showing " + matches.length + ' match' + (matches.length === 1 ? "" : "es") + ' for "' + rawQ + '".';
      } else {
        statusEl.textContent =
          "Showing all " + matches.length + " covered entries (20 Pet Names & Titles + 305 Character Names).";
      }
    }

    const frag = document.createDocumentFragment();
    matches.forEach((item) => {
      const pill = document.createElement("span");
      pill.className = "an-chip" + (item.type === "pet" ? " is-pet" : "");
      pill.title = "MCM dropdown: " + item.bucket;
      pill.textContent = item.name;
      frag.appendChild(pill);
    });
    gridEl.appendChild(frag);
  }

  searchInput.addEventListener("input", render);

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchInput.focus();
      render();
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.getAttribute("data-an-filter") || "all";
      filterBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      render();
    });
  });

  if (prefillBtn && requestInput) {
    prefillBtn.addEventListener("click", () => {
      const rawQ = (searchInput.value || "").trim();
      if (rawQ) requestInput.value = rawQ;
      requestInput.focus();
      requestInput.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  render();
})();
