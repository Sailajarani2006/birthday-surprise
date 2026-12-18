/**
 * ============================================================================
 * BIRTHDAY SURPRISE STUDIO (CREATE & SHARE)
 * ============================================================================
 */

(function () {
  const state = {
    galleryItems: [
      {
        image: "/assets/images/memory-1.svg",
        caption: "Golden mornings, warm coffee & endless conversations",
        date: "Spring Morning",
        layout: "polaroid",
      },
      {
        image: "/assets/images/memory-2.svg",
        caption: "Walking along the shoreline as the sky turned pastel pink",
        date: "Summer Sunset",
        layout: "card",
      },
      {
        image: "/assets/images/memory-4.jpg",
        caption: "Sparklers glowing brighter than the city skyline",
        date: "Midnight Magic",
        layout: "polaroid",
      },
    ],
    timelineItems: [
      {
        date: "Spring",
        icon: "☕",
        title: "Our Favorite Coffee Catch-Up",
        description: "Hours felt like minutes talking and laughing together.",
        image: "/assets/images/memory-1.svg",
      },
      {
        date: "December 17",
        icon: "✨",
        title: "Celebrating You Today",
        description: "Here is to another year of unforgettable adventures and endless joy.",
        image: "/assets/images/memory-4.jpg",
      },
    ],
    surprisePictures: [
      {
        image: "/assets/images/surprise-1.jpg",
        caption: "A box full of golden wishes & timeless love",
      },
      {
        image: "/assets/images/surprise-2.jpg",
        caption: "Floating lanterns carrying every dream for your new year",
      },
    ],
    customAudioUrl: "",
    editSlug: null,
    editToken: null,
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function uploadFiles(fileList) {
    const formData = new FormData();
    Array.from(fileList).forEach((file) => formData.append("files", file));
    const resp = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    const data = await resp.json();
    if (!resp.ok) {
      throw new Error(data.error || "Upload failed");
    }
    return data.files || [];
  }

  function renderGalleryBuilder() {
    const list = document.getElementById("gallery-builder-list");
    if (!list) return;
    list.innerHTML = "";

    state.galleryItems.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = "builder-photo-item";
      card.innerHTML = `
        <div class="builder-photo-thumb">
          <img src="${escapeHtml(item.image)}" alt="Gallery preview ${idx + 1}" />
          <button type="button" class="remove-item-btn" title="Remove photo" aria-label="Remove photo">✕</button>
        </div>
        <input type="text" class="g-caption" value="${escapeHtml(item.caption)}" placeholder="Photo caption..." maxlength="140" />
        <input type="text" class="g-date" value="${escapeHtml(item.date)}" placeholder="Date or label" maxlength="40" />
        <select class="g-layout">
          <option value="polaroid" ${item.layout === "polaroid" ? "selected" : ""}>Polaroid Frame 📷</option>
          <option value="card" ${item.layout === "card" ? "selected" : ""}>Memory Card 🌸</option>
        </select>
      `;

      card.querySelector(".remove-item-btn").addEventListener("click", () => {
        state.galleryItems.splice(idx, 1);
        renderGalleryBuilder();
      });
      card.querySelector(".g-caption").addEventListener("input", (e) => {
        state.galleryItems[idx].caption = e.target.value;
      });
      card.querySelector(".g-date").addEventListener("input", (e) => {
        state.galleryItems[idx].date = e.target.value;
      });
      card.querySelector(".g-layout").addEventListener("change", (e) => {
        state.galleryItems[idx].layout = e.target.value;
      });

      list.appendChild(card);
    });
  }

  function renderTimelineBuilder() {
    const list = document.getElementById("timeline-builder-list");
    if (!list) return;
    list.innerHTML = "";

    state.timelineItems.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "timeline-builder-row";
      row.innerHTML = `
        <div class="timeline-builder-photo">
          <img src="${escapeHtml(item.image)}" alt="Timeline preview ${idx + 1}" />
          <label class="mini-pill-btn upload-trigger-btn">
            <span>Change Photo</span>
            <input type="file" accept="image/*" hidden class="t-file" />
          </label>
        </div>
        <div class="timeline-builder-fields">
          <div class="timeline-builder-top">
            <input type="text" class="t-date" value="${escapeHtml(item.date)}" placeholder="Date" maxlength="40" />
            <input type="text" class="t-icon" value="${escapeHtml(item.icon || "❤️")}" placeholder="❤️" maxlength="6" />
            <input type="text" class="t-title" value="${escapeHtml(item.title)}" placeholder="Memory title" maxlength="80" />
            <button type="button" class="mini-pill-btn t-remove">Remove</button>
          </div>
          <textarea class="t-desc" rows="2" maxlength="360" placeholder="Short emotional description...">${escapeHtml(item.description)}</textarea>
        </div>
      `;

      row.querySelector(".t-date").addEventListener("input", (e) => {
        state.timelineItems[idx].date = e.target.value;
      });
      row.querySelector(".t-icon").addEventListener("input", (e) => {
        state.timelineItems[idx].icon = e.target.value;
      });
      row.querySelector(".t-title").addEventListener("input", (e) => {
        state.timelineItems[idx].title = e.target.value;
      });
      row.querySelector(".t-desc").addEventListener("input", (e) => {
        state.timelineItems[idx].description = e.target.value;
      });
      row.querySelector(".t-remove").addEventListener("click", () => {
        state.timelineItems.splice(idx, 1);
        renderTimelineBuilder();
      });
      row.querySelector(".t-file").addEventListener("change", async (e) => {
        if (!e.target.files.length) return;
        try {
          const uploaded = await uploadFiles(e.target.files);
          if (uploaded[0]) {
            state.timelineItems[idx].image = uploaded[0].url;
            renderTimelineBuilder();
          }
        } catch (err) {
          showError(err.message);
        }
      });

      list.appendChild(row);
    });
  }

  function renderSurpriseBuilder() {
    const list = document.getElementById("surprise-builder-list");
    if (!list) return;
    list.innerHTML = "";

    state.surprisePictures.forEach((pic, idx) => {
      const card = document.createElement("div");
      card.className = "builder-photo-item";
      card.innerHTML = `
        <div class="builder-photo-thumb">
          <img src="${escapeHtml(pic.image)}" alt="Surprise photo ${idx + 1}" />
          <button type="button" class="remove-item-btn" aria-label="Remove surprise photo">✕</button>
        </div>
        <input type="text" class="s-caption" value="${escapeHtml(pic.caption)}" placeholder="Surprise caption..." maxlength="120" />
      `;
      card.querySelector(".remove-item-btn").addEventListener("click", () => {
        state.surprisePictures.splice(idx, 1);
        renderSurpriseBuilder();
      });
      card.querySelector(".s-caption").addEventListener("input", (e) => {
        state.surprisePictures[idx].caption = e.target.value;
      });
      list.appendChild(card);
    });
  }

  function showError(msg) {
    const el = document.getElementById("builder-error");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
  }

  function clearError() {
    const el = document.getElementById("builder-error");
    if (el) el.classList.add("hidden");
  }

  async function handleGalleryUpload(files) {
    if (!files || !files.length) return;
    const status = document.getElementById("upload-status-text");
    if (status) status.textContent = "Uploading photos...";
    clearError();
    try {
      const uploaded = await uploadFiles(files);
      uploaded.forEach((f, idx) => {
        state.galleryItems.push({
          image: f.url,
          caption: "A favorite memory with you ❤️",
          date: "Special Moment",
          layout: idx % 2 === 0 ? "polaroid" : "card",
        });
      });
      renderGalleryBuilder();
      if (status) status.textContent = `Uploaded ${uploaded.length} photo(s) successfully ✨`;
    } catch (err) {
      if (status) status.textContent = "Upload failed — please try again.";
      showError(err.message);
    }
  }

  async function loadEditModeIfPresent() {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("edit");
    const token = params.get("token");
    if (!slug || !token) return;

    try {
      const resp = await fetch(`/api/celebrations/${encodeURIComponent(slug)}`);
      if (!resp.ok) return;
      const { celebration } = await resp.json();
      state.editSlug = slug;
      state.editToken = token;

      document.getElementById("f-recipient").value = celebration.recipientName || "";
      document.getElementById("f-sender").value = celebration.senderName || "";
      document.getElementById("f-slug").value = slug;
      document.getElementById("f-slug").disabled = true;
      document.getElementById("f-candles").value = celebration.candleCount || 5;
      document.getElementById("f-headline").value = celebration.welcomeHeadline || "";
      document.getElementById("f-subtitle").value = celebration.welcomeSubtitle || "";
      document.getElementById("f-wishes").value = celebration.celebrationWishes || "";
      document.getElementById("f-salutation").value = celebration.letterSalutation || "Dearest";
      document.getElementById("f-closing").value = celebration.letterClosing || "";
      document.getElementById("f-letter").value = (celebration.letterParagraphs || []).join("\n\n");
      document.getElementById("f-surprise-title").value = celebration.surpriseTitle || "";
      document.getElementById("f-surprise-body").value = celebration.surpriseBody || "";
      document.getElementById("f-final-quote").value = celebration.finalQuote || "";
      document.getElementById("f-login-enabled").checked = celebration.loginEnabled !== false;
      document.getElementById("f-login-passcode").value = celebration.loginPasscode || "besties";
      document.getElementById("f-login-hint").value =
        celebration.loginHint || 'Try typing "besties" 💕';
      document.getElementById("f-login-quote").value =
        celebration.loginQuote ||
        "Real girl friendship is endless hype, inside jokes, shared iced coffees, and cheering each other on forever.";

      if (Array.isArray(celebration.galleryItems)) {
        state.galleryItems = celebration.galleryItems;
      }
      if (Array.isArray(celebration.timelineItems)) {
        state.timelineItems = celebration.timelineItems;
      }
      if (Array.isArray(celebration.surprisePictures)) {
        state.surprisePictures = celebration.surprisePictures;
      }
      state.customAudioUrl = celebration.customAudioUrl || "";
      if (state.customAudioUrl) {
        document.getElementById("music-upload-status").textContent = "Custom song attached 🎵";
        document.getElementById("clear-music-btn").classList.remove("hidden");
      }

      document.getElementById("publish-btn-text").textContent = "Save Updated Surprise ✨";
      renderGalleryBuilder();
      renderTimelineBuilder();
      renderSurpriseBuilder();
    } catch (_) {}
  }

  function bindEvents() {
    const galleryInput = document.getElementById("gallery-file-input");
    const dropzone = document.getElementById("gallery-dropzone");
    if (galleryInput) {
      galleryInput.addEventListener("change", (e) => {
        handleGalleryUpload(e.target.files);
        e.target.value = "";
      });
    }
    if (dropzone) {
      dropzone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropzone.classList.add("dragover");
      });
      dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
      dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.classList.remove("dragover");
        handleGalleryUpload(e.dataTransfer.files);
      });
    }

    const addTimelineBtn = document.getElementById("add-timeline-btn");
    if (addTimelineBtn) {
      addTimelineBtn.addEventListener("click", () => {
        const fallbackImg =
          (state.galleryItems[0] && state.galleryItems[0].image) || "/assets/images/memory-3.svg";
        state.timelineItems.push({
          date: "Special Day",
          icon: "💖",
          title: "Another Cherished Memory",
          description: "Write a short emotional story about this day.",
          image: fallbackImg,
        });
        renderTimelineBuilder();
      });
    }

    const surpriseInput = document.getElementById("surprise-file-input");
    if (surpriseInput) {
      surpriseInput.addEventListener("change", async (e) => {
        if (!e.target.files.length) return;
        clearError();
        try {
          const uploaded = await uploadFiles(e.target.files);
          uploaded.forEach((f) => {
            if (state.surprisePictures.length < 4) {
              state.surprisePictures.push({
                image: f.url,
                caption: "A special surprise just for you 🎁",
              });
            }
          });
          renderSurpriseBuilder();
        } catch (err) {
          showError(err.message);
        }
        e.target.value = "";
      });
    }

    const musicInput = document.getElementById("music-file-input");
    const clearMusicBtn = document.getElementById("clear-music-btn");
    const musicStatus = document.getElementById("music-upload-status");
    if (musicInput) {
      musicInput.addEventListener("change", async (e) => {
        if (!e.target.files.length) return;
        clearError();
        try {
          const uploaded = await uploadFiles(e.target.files);
          if (uploaded[0]) {
            state.customAudioUrl = uploaded[0].url;
            if (musicStatus) musicStatus.textContent = `Attached: ${uploaded[0].originalName} 🎵`;
            if (clearMusicBtn) clearMusicBtn.classList.remove("hidden");
          }
        } catch (err) {
          showError(err.message);
        }
        e.target.value = "";
      });
    }
    if (clearMusicBtn) {
      clearMusicBtn.addEventListener("click", () => {
        state.customAudioUrl = "";
        if (musicStatus) {
          musicStatus.textContent = "Leave empty to use the built-in dreamy Music Box melody.";
        }
        clearMusicBtn.classList.add("hidden");
      });
    }

    const form = document.getElementById("builder-form");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        clearError();

        const publishBtn = document.getElementById("publish-btn");
        publishBtn.disabled = true;

        const payload = {
          recipientName: document.getElementById("f-recipient").value.trim(),
          senderName: document.getElementById("f-sender").value.trim(),
          customSlug: document.getElementById("f-slug").value.trim(),
          candleCount: Number(document.getElementById("f-candles").value) || 5,
          welcomeHeadline: document.getElementById("f-headline").value.trim(),
          welcomeSubtitle: document.getElementById("f-subtitle").value.trim(),
          celebrationWishes: document.getElementById("f-wishes").value.trim(),
          galleryItems: state.galleryItems,
          timelineItems: state.timelineItems,
          letterSalutation: document.getElementById("f-salutation").value.trim(),
          letterClosing: document.getElementById("f-closing").value.trim(),
          letterText: document.getElementById("f-letter").value,
          surpriseTitle: document.getElementById("f-surprise-title").value.trim(),
          surpriseBody: document.getElementById("f-surprise-body").value.trim(),
          surprisePictures: state.surprisePictures,
          vouchers: [
            { emoji: "🍰", title: "Sweet Treat Date", detail: "Your favorite dessert & coffee, anytime you want" },
            { emoji: "🌙", title: "Stargazing Evening", detail: "Cozy blankets, warm tea & endless conversation" },
            { emoji: "💐", title: "Surprise Bouquet", detail: "Fresh blooms just to make you smile" },
          ],
          finalQuote: document.getElementById("f-final-quote").value.trim(),
          customAudioUrl: state.customAudioUrl,
          loginEnabled: document.getElementById("f-login-enabled").checked,
          loginPasscode: document.getElementById("f-login-passcode").value.trim() || "besties",
          loginHint: document.getElementById("f-login-hint").value.trim(),
          loginQuote: document.getElementById("f-login-quote").value.trim(),
        };

        try {
          const isEditing = Boolean(state.editSlug && state.editToken);
          const url = isEditing
            ? `/api/celebrations/${encodeURIComponent(state.editSlug)}`
            : "/api/celebrations";
          const method = isEditing ? "PUT" : "POST";
          const headers = { "Content-Type": "application/json" };
          if (isEditing) headers["x-edit-token"] = state.editToken;

          const resp = await fetch(url, {
            method,
            headers,
            body: JSON.stringify(payload),
          });
          const data = await resp.json();
          if (!resp.ok) {
            throw new Error(data.error || "Could not save celebration.");
          }

          const fullShareUrl = `${window.location.origin}${data.shareUrl}`;
          const editToken = data.editToken || state.editToken;
          const editUrl = `${window.location.origin}/create?edit=${encodeURIComponent(
            data.slug
          )}&token=${encodeURIComponent(editToken)}`;

          document.getElementById("share-recipient-name").textContent =
            data.celebration.recipientName;
          document.getElementById("share-url-input").value = fullShareUrl;
          document.getElementById("visit-share-link").href = data.shareUrl;
          document.getElementById("private-edit-link").href = editUrl;

          const resultCard = document.getElementById("share-result-card");
          resultCard.classList.remove("hidden");
          resultCard.scrollIntoView({ behavior: "smooth" });
        } catch (err) {
          showError(err.message);
        } finally {
          publishBtn.disabled = false;
        }
      });
    }

    const copyBtn = document.getElementById("copy-share-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const input = document.getElementById("share-url-input");
        if (!input) return;
        try {
          await navigator.clipboard.writeText(input.value);
          copyBtn.textContent = "Copied! ✅";
          setTimeout(() => {
            copyBtn.textContent = "Copy Link 📋";
          }, 2200);
        } catch (_) {
          input.select();
          document.execCommand("copy");
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderGalleryBuilder();
    renderTimelineBuilder();
    renderSurpriseBuilder();
    bindEvents();
    loadEditModeIfPresent();
  });
})();
