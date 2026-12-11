const VOTES_API_URL = "https://script.google.com/macros/s/AKfycbw5jgSbFaAK15qrjShDemlfkU8MNjKdIqTOsoW3EsUZVubldThzEcn5dTsR7H4S4S6ogA/exec";
const PASSCODE_STORAGE_KEY = "elowen_creator_passcode_v1";

const feedEl = document.getElementById('updatesFeed');
const postCountEl = document.getElementById('postCount');
const filterBar = document.getElementById('updatesFilterBar');
const lightboxModal = document.getElementById('lightboxModal');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');

// Composer elements
const toggleComposerBtn = document.getElementById('toggleComposerBtn');
const closeComposerBtn = document.getElementById('closeComposerBtn');
const composerSection = document.getElementById('composerSection');
const composerForm = document.getElementById('updateComposerForm');
const composerPasscode = document.getElementById('composerPasscode');
const composerTag = document.getElementById('composerTag');
const composerText = document.getElementById('composerText');
const composerImages = document.getElementById('composerImages');
const composerImageDrop = document.getElementById('composerImageDrop');
const composerImageLabel = document.getElementById('composerImageLabel');
const composerImageMeta = document.getElementById('composerImageMeta');
const composerPreviews = document.getElementById('composerPreviews');
const composerVideo = document.getElementById('composerVideo');
const composerPinned = document.getElementById('composerPinned');
const composerRemember = document.getElementById('composerRemember');
const composerSubmitBtn = document.getElementById('composerSubmitBtn');
const composerFeedback = document.getElementById('composerFeedback');

let activeFilter = 'all';
let livePosts = Array.isArray(typeof ELOWEN_UPDATES !== 'undefined' ? ELOWEN_UPDATES : null)
  ? [...ELOWEN_UPDATES]
  : [];
let selectedFiles = [];

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, s => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[s]));
}

function linkifyText(raw) {
  const safe = escapeHtml(raw);
  return safe
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/\n/g, '<br>');
}

function extractYouTubeId(url) {
  if (!url) return null;
  const m = String(url).match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

function extractDriveFileId(url) {
  if (!url) return null;
  const m = String(url).match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([a-zA-Z0-9_-]+)/);
  return m ? m[1] : null;
}

function renderVideo(videoUrl) {
  if (!videoUrl) return '';

  const ytId = extractYouTubeId(videoUrl);
  if (ytId) {
    return `
      <div class="post-video-embed">
        <iframe
          src="https://www.youtube-nocookie.com/embed/${ytId}"
          title="Elowen update video"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
          loading="lazy"></iframe>
      </div>
    `;
  }

  const driveId = extractDriveFileId(videoUrl);
  if (driveId) {
    return `
      <div class="post-video-embed">
        <iframe
          src="https://drive.google.com/file/d/${driveId}/preview"
          title="Elowen update video"
          allow="autoplay; fullscreen"
          allowfullscreen
          loading="lazy"></iframe>
      </div>
    `;
  }

  return `
    <div class="post-video-native">
      <video controls preload="metadata" playsinline>
        <source src="${escapeHtml(videoUrl)}" />
        Your browser does not support embedded video.
      </video>
    </div>
  `;
}

function renderImages(images) {
  if (!Array.isArray(images) || images.length === 0) return '';
  const countClass = images.length === 1 ? 'grid-1' : (images.length === 2 ? 'grid-2' : 'grid-multi');
  const items = images.map(src => `
    <button type="button" class="post-img-btn" data-full-img="${escapeHtml(src)}" aria-label="View full image">
      <img src="${escapeHtml(src)}" alt="Update attachment" loading="lazy" />
    </button>
  `).join('');
  return `<div class="post-images ${countClass}">${items}</div>`;
}

function formatTagLabel(tag) {
  const map = {
    release: 'Release',
    devlog: 'Devlog',
    preview: 'Preview',
    announcement: 'Announcement'
  };
  return map[String(tag || '').toLowerCase()] || (tag ? String(tag) : '');
}

function isCreatorModeOpen() {
  return composerSection && !composerSection.hidden;
}

function renderFeed() {
  const posts = [...livePosts];
  if (postCountEl) postCountEl.textContent = posts.length;

  posts.sort((a, b) => {
    if (Boolean(b.pinned) !== Boolean(a.pinned)) return b.pinned ? 1 : -1;
    return String(b.date || '').localeCompare(String(a.date || ''));
  });

  const filtered = posts.filter(p => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'video') return Boolean(p.video);
    if (activeFilter === 'image') return Array.isArray(p.images) && p.images.length > 0;
    return String(p.tag || '').toLowerCase() === activeFilter;
  });

  if (filtered.length === 0) {
    feedEl.innerHTML = `
      <div class="post-card empty-state" style="padding:36px 20px;">
        <h3>No matching updates yet</h3>
        <p>Try switching the filter above or check back soon for new posts.</p>
      </div>
    `;
    return;
  }

  const showDelete = isCreatorModeOpen();

  feedEl.innerHTML = filtered.map(post => {
    const tagLabel = formatTagLabel(post.tag);
    const pinnedHtml = post.pinned ? `<span class="post-badge post-badge-pinned">📌 Pinned</span>` : '';
    const tagHtml = tagLabel ? `<span class="post-badge">${escapeHtml(tagLabel)}</span>` : '';
    const deleteHtml = (showDelete && post.id)
      ? `<button type="button" class="post-delete-btn" data-delete-id="${escapeHtml(post.id)}" title="Delete this post">Delete</button>`
      : '';

    return `
      <article class="post-card" id="post-${escapeHtml(post.id || '')}">
        <div class="post-header">
          <div class="post-author">
            <img class="post-avatar" src="images/art/elowen-portrait.jpg" alt="Elowen" />
            <div>
              <div class="post-author-row">
                <span class="post-author-name">Elowen Voicepack</span>
                <span class="post-handle">@ElowenDBReV</span>
              </div>
              <time class="post-date">${escapeHtml(post.date || '')}</time>
            </div>
          </div>
          <div class="post-badges">
            ${pinnedHtml}
            ${tagHtml}
            ${deleteHtml}
          </div>
        </div>
        <div class="post-body">${linkifyText(post.text || '')}</div>
        ${renderImages(post.images)}
        ${renderVideo(post.video)}
      </article>
    `;
  }).join('');
}

async function loadLiveUpdates() {
  if (!VOTES_API_URL) {
    renderFeed();
    return;
  }
  try {
    const sep = VOTES_API_URL.includes('?') ? '&' : '?';
    const resp = await fetch(`${VOTES_API_URL}${sep}action=updates&_t=${Date.now()}`, { cache: 'no-store' });
    if (!resp.ok) throw new Error('Updates API error');
    const data = await resp.json();
    if (data && data.ok && Array.isArray(data.updates) && data.updates.length > 0) {
      livePosts = data.updates;
    }
  } catch (err) {
    // Fallback to static ELOWEN_UPDATES if offline
  }
  renderFeed();
}

// ============================================================
// CREATOR COMPOSER & IMAGE UPLOAD
// ============================================================
function openComposer() {
  if (!composerSection) return;
  composerSection.hidden = false;
  try {
    const saved = localStorage.getItem(PASSCODE_STORAGE_KEY);
    if (saved && composerPasscode && !composerPasscode.value) {
      composerPasscode.value = saved;
    }
  } catch (e) {}
  renderFeed();
}

function closeComposer() {
  if (!composerSection) return;
  composerSection.hidden = true;
  renderFeed();
}

if (toggleComposerBtn) {
  toggleComposerBtn.addEventListener('click', () => {
    if (isCreatorModeOpen()) closeComposer();
    else openComposer();
  });
}
if (closeComposerBtn) {
  closeComposerBtn.addEventListener('click', closeComposer);
}

// Auto-open if ?post=1 is in the URL
if (new URLSearchParams(location.search).get('post') === '1') {
  openComposer();
}

function updateSelectedFilesUI() {
  if (!composerPreviews) return;
  if (selectedFiles.length === 0) {
    composerImageDrop.classList.remove('has-file');
    composerImageLabel.textContent = 'Choose or drag images';
    composerImageMeta.textContent = 'Auto-optimized · uploaded to Drive';
    composerPreviews.innerHTML = '';
    return;
  }
  composerImageDrop.classList.add('has-file');
  composerImageLabel.textContent = `${selectedFiles.length} image${selectedFiles.length > 1 ? 's' : ''} selected`;
  composerImageMeta.textContent = 'Ready to upload with post';
  composerPreviews.innerHTML = selectedFiles.map((file, idx) => {
    const url = URL.createObjectURL(file);
    return `
      <div class="composer-thumb">
        <img src="${url}" alt="${escapeHtml(file.name)}" />
        <button type="button" class="composer-thumb-remove" data-remove-img="${idx}" aria-label="Remove image">✕</button>
      </div>
    `;
  }).join('');
}

if (composerImages) {
  composerImages.addEventListener('change', () => {
    const files = Array.from(composerImages.files || []).filter(f => f.type.startsWith('image/'));
    selectedFiles = [...selectedFiles, ...files].slice(0, 4);
    composerImages.value = '';
    updateSelectedFilesUI();
  });
}

if (composerImageDrop) {
  ['dragenter', 'dragover'].forEach(evt => {
    composerImageDrop.addEventListener(evt, e => {
      e.preventDefault();
      composerImageDrop.classList.add('dragover');
    });
  });
  ['dragleave', 'drop'].forEach(evt => {
    composerImageDrop.addEventListener(evt, e => {
      e.preventDefault();
      composerImageDrop.classList.remove('dragover');
    });
  });
  composerImageDrop.addEventListener('drop', e => {
    const files = Array.from((e.dataTransfer && e.dataTransfer.files) || []).filter(f => f.type.startsWith('image/'));
    selectedFiles = [...selectedFiles, ...files].slice(0, 4);
    updateSelectedFilesUI();
  });
}

if (composerPreviews) {
  composerPreviews.addEventListener('click', e => {
    const btn = e.target.closest('.composer-thumb-remove');
    if (!btn) return;
    const idx = Number(btn.dataset.removeImg);
    if (!isNaN(idx)) {
      selectedFiles.splice(idx, 1);
      updateSelectedFilesUI();
    }
  });
}

// Resize & compress image client-side (max 1600px) so Drive uploads are fast
function compressImageToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        const maxDim = 1600;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const mimeType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType, 0.85);
        const base64 = dataUrl.split(',')[1];
        resolve({
          name: file.name || 'image.jpg',
          mimeType,
          base64
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

if (composerForm) {
  composerForm.addEventListener('submit', async e => {
    e.preventDefault();
    const passcode = composerPasscode.value.trim();
    const text = composerText.value.trim();
    const tag = composerTag.value;
    const video = composerVideo.value.trim();
    const pinned = composerPinned.checked;

    if (!passcode) {
      composerFeedback.className = 'form-feedback error';
      composerFeedback.textContent = 'Please enter your creator passphrase.';
      composerPasscode.focus();
      return;
    }
    if (!text) {
      composerFeedback.className = 'form-feedback error';
      composerFeedback.textContent = 'Please write an update message.';
      composerText.focus();
      return;
    }

    try {
      if (composerRemember.checked) localStorage.setItem(PASSCODE_STORAGE_KEY, passcode);
      else localStorage.removeItem(PASSCODE_STORAGE_KEY);
    } catch (e) {}

    composerSubmitBtn.disabled = true;
    composerSubmitBtn.textContent = selectedFiles.length ? 'Uploading & Publishing...' : 'Publishing...';
    composerFeedback.className = 'form-feedback';
    composerFeedback.textContent = '';

    try {
      const imageFiles = [];
      for (const file of selectedFiles) {
        imageFiles.push(await compressImageToBase64(file));
      }

      const resp = await fetch(VOTES_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'add_update',
          passcode,
          tag,
          pinned,
          text,
          video,
          imageFiles
        })
      });

      const result = await resp.json();
      if (!resp.ok || !result || !result.ok) {
        throw new Error((result && result.error) || 'Failed to publish update.');
      }

      if (result.post) {
        livePosts.unshift(result.post);
        renderFeed();
      } else {
        await loadLiveUpdates();
      }

      composerText.value = '';
      composerVideo.value = '';
      composerPinned.checked = false;
      selectedFiles = [];
      updateSelectedFilesUI();

      composerFeedback.className = 'form-feedback success';
      composerFeedback.textContent = 'Update published live!';
    } catch (err) {
      composerFeedback.className = 'form-feedback error';
      composerFeedback.textContent = err.message || 'Could not publish update.';
    } finally {
      composerSubmitBtn.disabled = false;
      composerSubmitBtn.textContent = 'Publish Update';
    }
  });
}

// Delete post (in creator mode)
if (feedEl) {
  feedEl.addEventListener('click', async e => {
    const delBtn = e.target.closest('.post-delete-btn');
    if (!delBtn) return;
    const id = delBtn.dataset.deleteId;
    const passcode = composerPasscode ? composerPasscode.value.trim() : '';
    if (!passcode) {
      composerFeedback.className = 'form-feedback error';
      composerFeedback.textContent = 'Enter your creator passphrase above to delete a post.';
      return;
    }
    if (!confirm('Delete this update permanently?')) return;

    delBtn.disabled = true;
    delBtn.textContent = 'Deleting...';
    try {
      const resp = await fetch(VOTES_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'delete_update', passcode, id })
      });
      const result = await resp.json();
      if (!resp.ok || !result || !result.ok) {
        throw new Error((result && result.error) || 'Delete failed.');
      }
      livePosts = livePosts.filter(p => p.id !== id);
      renderFeed();
    } catch (err) {
      alert(err.message || 'Could not delete post.');
      delBtn.disabled = false;
      delBtn.textContent = 'Delete';
    }
  });
}

if (filterBar) {
  filterBar.addEventListener('click', e => {
    const btn = e.target.closest('.filter-chip');
    if (!btn) return;
    activeFilter = btn.dataset.filter || 'all';
    filterBar.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderFeed();
  });
}

// Lightbox for clicking images
if (feedEl && lightboxModal && lightboxImg) {
  feedEl.addEventListener('click', e => {
    const btn = e.target.closest('.post-img-btn');
    if (!btn) return;
    lightboxImg.src = btn.dataset.fullImg;
    lightboxModal.hidden = false;
  });

  const closeLightbox = () => {
    lightboxModal.hidden = true;
    lightboxImg.src = '';
  };

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  lightboxModal.addEventListener('click', e => {
    if (e.target === lightboxModal) closeLightbox();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !lightboxModal.hidden) closeLightbox();
  });
}

loadLiveUpdates();

// ============================================================
// HIDDEN SESSION VISIT TRACKER
// ============================================================
(function trackVisit() {
  if (!VOTES_API_URL) return;
  const page = location.pathname || '/updates.html';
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
