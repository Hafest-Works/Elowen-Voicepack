/**
 * Hafest-Works Landing Page — 4-Tile Video Controller
 * - Automatically fades in each tile's looping video once its media loads.
 * - Falls back silently to the tile's static poster image if a video file
 *   hasn't been uploaded to videos/ yet.
 * - Respects prefers-reduced-motion and provides a Pause/Play toggle.
 */
(function () {
  const tiles = document.querySelectorAll(".hub-tile");
  const toggleBtn = document.getElementById("hubMotionToggle");
  const reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let videosPaused = reduceMotion;

  function applyPlaybackState() {
    tiles.forEach((tile) => {
      const vid = tile.querySelector("video.hub-tile-video");
      if (!vid || !tile.classList.contains("has-video")) return;
      if (videosPaused) {
        vid.pause();
      } else {
        const p = vid.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }
    });
    if (toggleBtn) {
      toggleBtn.textContent = videosPaused ? "▶ Play Tile Animations" : "⏸ Pause Tile Animations";
      toggleBtn.setAttribute("aria-pressed", String(videosPaused));
    }
  }

  tiles.forEach((tile) => {
    const vid = tile.querySelector("video.hub-tile-video");
    if (!vid) return;

    const activate = () => {
      if (vid.videoWidth > 0) {
        tile.classList.add("has-video");
        if (videosPaused) {
          vid.pause();
        } else {
          const p = vid.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        }
      }
    };

    vid.addEventListener("loadeddata", activate, { once: true });
    vid.addEventListener("canplay", activate, { once: true });

    // If all <source> elements fail (video not uploaded yet), keep poster cleanly visible
    const sources = vid.querySelectorAll("source");
    let failedCount = 0;
    sources.forEach((src) => {
      src.addEventListener("error", () => {
        failedCount++;
        if (failedCount >= sources.length) {
          tile.classList.remove("has-video");
        }
      });
    });

    if (vid.readyState >= 2) activate();
  });

  if (toggleBtn) {
    applyPlaybackState();
    toggleBtn.addEventListener("click", () => {
      videosPaused = !videosPaused;
      applyPlaybackState();
    });
  }
})();
