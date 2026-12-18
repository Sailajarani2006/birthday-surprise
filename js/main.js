/**
 * ============================================================================
 * MAIN INTERACTIVE CONTROLLER
 * Hydrates all sections from BIRTHDAY_CONFIG and powers interactive features.
 * ============================================================================
 */

(function () {
  const STORAGE_KEY = "birthday_personalize_overrides_v1";

  function loadEffectiveConfig() {
    const base = structuredClone(window.BIRTHDAY_CONFIG || {});
    let saved = {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (_) {
      saved = {};
    }

    const params = new URLSearchParams(window.location.search);
    const urlName = params.get("name");

    if (saved.recipientName) base.recipientName = saved.recipientName;
    if (saved.senderName) base.senderName = saved.senderName;
    if (saved.wishes && base.celebration) base.celebration.wishes = saved.wishes;
    if (urlName && urlName.trim()) {
      base.recipientName = urlName.trim().slice(0, 40);
    }
    return base;
  }

  let config = loadEffectiveConfig();
  let lightboxItems = [];
  let lightboxIndex = 0;
  let typewriterTimer = null;
  let isGiftOpened = false;
  let candlesBlown = false;

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el && typeof value === "string") {
      el.textContent = value;
    }
  };

  /* ========================================================================
   * HYDRATE PERSONALIZED CONTENT
   * ======================================================================== */
  function hydratePage() {
    document.title = `Happy Birthday, ${config.recipientName} ❤️ | A Special Surprise`;

    // 1. Welcome
    setText("welcome-eyebrow", config.welcome.eyebrow);
    setText("welcome-headline", config.welcome.headline);
    setText("welcome-name", config.recipientName);
    setText("welcome-subtitle", config.welcome.subtitle);
    setText("welcome-btn-text", config.welcome.buttonText);

    // 2. Celebration
    setText("celebration-badge", config.celebration.badge);
    const heading = document.getElementById("celebration-heading");
    if (heading) {
      heading.innerHTML = `${config.celebration.headingPrefix} <span class="highlight-name script-font" id="celebration-name">${escapeHtml(
        config.recipientName
      )}</span>${config.celebration.headingSuffix}`;
    }
    setText("celebration-wishes", config.celebration.wishes);
    setText("make-wish-label", config.celebration.wishButtonText);
    setText("relight-label", config.celebration.relightButtonText);
    renderCandles();

    // 3. Gallery
    setText("gallery-eyebrow", config.gallery.eyebrow);
    setText("gallery-title", config.gallery.title);
    setText("gallery-subtitle", config.gallery.subtitle);
    renderGallery("all");

    // 4. Timeline
    setText("timeline-eyebrow", config.timeline.eyebrow);
    setText("timeline-title", config.timeline.title);
    setText("timeline-subtitle", config.timeline.subtitle);
    renderTimeline();

    // 5. Letter
    setText("letter-eyebrow", config.letter.eyebrow);
    setText("letter-title", config.letter.title);
    setText("letter-subtitle", config.letter.subtitle);
    setText("envelope-recipient", config.recipientName);
    setText("read-letter-label", config.letter.revealButtonText);
    setText("letter-salutation", `${config.letter.salutation} ${config.recipientName},`);
    setText("letter-closing", config.letter.closing);
    setText("letter-signature", `${config.senderName} ❤️`);

    // 6. Surprise
    setText("surprise-eyebrow", config.surprise.eyebrow);
    setText("surprise-title", config.surprise.title);
    setText("surprise-subtitle", config.surprise.subtitle);
    setText("gift-prompt", config.surprise.tapPrompt);
    setText("surprise-reveal-title", config.surprise.messageTitle);
    setText("surprise-reveal-body", config.surprise.messageBody);
    renderSurpriseContents();

    // 8. Final Wish
    setText("final-eyebrow", config.finalWish.eyebrow);
    setText("final-quote", `"${config.finalWish.quote}"`);
    setText("final-signature", `${config.finalWish.signaturePrefix} ${config.recipientName} ✨`);
    setText("footer-name", config.recipientName);

    // Refresh lightbox pool
    rebuildLightboxPool();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ========================================================================
   * CANDLES & MAKE A WISH
   * ======================================================================== */
  function renderCandles() {
    const row = document.getElementById("candles-row");
    if (!row) return;
    const count = config.celebration.candleCount || 5;
    row.innerHTML = "";
    for (let i = 0; i < count; i += 1) {
      const candle = document.createElement("div");
      candle.className = "candle";
      candle.setAttribute("role", "button");
      candle.setAttribute("tabindex", "0");
      candle.setAttribute("aria-label", `Birthday candle ${i + 1}`);
      candle.innerHTML = `
        <div class="candle-smoke"></div>
        <div class="candle-flame"></div>
        <div class="candle-wick"></div>
      `;
      candle.addEventListener("click", () => blowSingleCandle(candle));
      candle.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          blowSingleCandle(candle);
        }
      });
      row.appendChild(candle);
    }
  }

  function blowSingleCandle(candleEl) {
    if (candleEl.classList.contains("blown")) return;
    candleEl.classList.add("blown");
    window.birthdayAudio.playWishBlow();
    const allBlown = [...document.querySelectorAll(".candle")].every((c) => c.classList.contains("blown"));
    if (allBlown) {
      completeWishCelebration();
    }
  }

  function makeAWish() {
    const candles = [...document.querySelectorAll(".candle")];
    if (candlesBlown) return;

    window.birthdayAudio.playWishBlow();
    candles.forEach((candle, idx) => {
      setTimeout(() => {
        candle.classList.add("blown");
      }, idx * 110);
    });

    setTimeout(() => {
      completeWishCelebration();
    }, candles.length * 110 + 120);
  }

  function completeWishCelebration() {
    if (candlesBlown) return;
    candlesBlown = true;
    const cakeWrapper = document.getElementById("cake-wrapper");
    const statusText = document.getElementById("wish-status-text");
    const makeBtn = document.getElementById("make-wish-btn");
    const relightBtn = document.getElementById("relight-btn");

    if (cakeWrapper) cakeWrapper.classList.add("wished");
    if (statusText) {
      statusText.textContent = config.celebration.wishGrantedText;
      statusText.classList.add("granted");
    }
    if (makeBtn) makeBtn.classList.add("hidden");
    if (relightBtn) relightBtn.classList.remove("hidden");

    const rect = cakeWrapper ? cakeWrapper.getBoundingClientRect() : null;
    const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const cy = rect ? rect.top + rect.height * 0.3 : window.innerHeight * 0.45;
    window.celebrationEffects.burst({ x: cx, y: cy, count: 120, includeHearts: true, spread: 13 });
    window.celebrationEffects.shower(70);
  }

  function relightCandles() {
    candlesBlown = false;
    document.querySelectorAll(".candle").forEach((c) => c.classList.remove("blown"));
    const cakeWrapper = document.getElementById("cake-wrapper");
    const statusText = document.getElementById("wish-status-text");
    const makeBtn = document.getElementById("make-wish-btn");
    const relightBtn = document.getElementById("relight-btn");

    if (cakeWrapper) cakeWrapper.classList.remove("wished");
    if (statusText) {
      statusText.textContent =
        "The candles are glowing warmly — tap below to blow them out and make your birthday wish!";
      statusText.classList.remove("granted");
    }
    if (makeBtn) makeBtn.classList.remove("hidden");
    if (relightBtn) relightBtn.classList.add("hidden");
    window.birthdayAudio.playSparkle();
  }

  /* ========================================================================
   * GALLERY & LIGHTBOX
   * ======================================================================== */
  function renderGallery(filterTag) {
    const grid = document.getElementById("gallery-grid");
    if (!grid) return;
    grid.innerHTML = "";

    const items = config.gallery.items.filter(
      (item) => filterTag === "all" || item.tag === filterTag
    );

    items.forEach((item) => {
      const card = document.createElement("article");
      card.className = `gallery-item ${item.layout || "polaroid"}`;
      card.style.setProperty("--tilt", item.tilt || "0deg");
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `View memory: ${item.caption}`);

      card.innerHTML = `
        <div class="gallery-photo-wrap">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.caption)}" loading="lazy" />
          <span class="photo-zoom-badge">View ✨</span>
        </div>
        <div class="gallery-meta">
          <span class="gallery-date">${escapeHtml(item.date)}</span>
          <p class="gallery-caption">${escapeHtml(item.caption)}</p>
        </div>
      `;

      const openThis = () => openLightboxBySrc(item.image, item.caption, item.date);
      card.addEventListener("click", openThis);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openThis();
        }
      });

      grid.appendChild(card);
    });
  }

  function rebuildLightboxPool() {
    const galleryPool = config.gallery.items.map((g) => ({
      image: g.image,
      caption: g.caption,
      date: g.date,
    }));
    const timelinePool = config.timeline.items.map((t) => ({
      image: t.image,
      caption: t.title,
      date: t.date,
    }));
    const surprisePool = config.surprise.pictures.map((p) => ({
      image: p.image,
      caption: p.caption,
      date: "Birthday Surprise 🎁",
    }));
    lightboxItems = [...galleryPool, ...timelinePool, ...surprisePool];
  }

  function openLightboxBySrc(src, caption, date) {
    const found = lightboxItems.findIndex((i) => i.image === src && i.caption === caption);
    if (found >= 0) {
      lightboxIndex = found;
    } else {
      lightboxItems.push({ image: src, caption, date });
      lightboxIndex = lightboxItems.length - 1;
    }
    showLightboxAt(lightboxIndex);
  }

  function showLightboxAt(idx) {
    const modal = document.getElementById("lightbox");
    const img = document.getElementById("lightbox-img");
    const cap = document.getElementById("lightbox-caption");
    const dateEl = document.getElementById("lightbox-date");
    if (!modal || !img || !cap || !dateEl) return;

    const item = lightboxItems[idx];
    if (!item) return;

    img.src = item.image;
    img.alt = item.caption;
    cap.textContent = item.caption;
    dateEl.textContent = item.date || "";
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    const modal = document.getElementById("lightbox");
    if (modal) modal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  /* ========================================================================
   * TIMELINE
   * ======================================================================== */
  function renderTimeline() {
    const container = document.getElementById("timeline-items");
    if (!container) return;
    container.innerHTML = "";

    config.timeline.items.forEach((item, index) => {
      const side = index % 2 === 0 ? "left" : "right";
      const row = document.createElement("div");
      row.className = `timeline-row ${side} reveal-on-scroll`;

      row.innerHTML = `
        <div class="timeline-card glass-card">
          <div class="timeline-thumb" role="button" tabindex="0" aria-label="Enlarge ${escapeHtml(item.title)}">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />
          </div>
          <div class="timeline-content">
            <span class="timeline-date">${escapeHtml(item.icon || "❤️")} ${escapeHtml(item.date)}</span>
            <h3 class="timeline-item-title">${escapeHtml(item.title)}</h3>
            <p class="timeline-desc">${escapeHtml(item.description)}</p>
          </div>
        </div>
        <div class="timeline-heart-node" aria-hidden="true">❤</div>
      `;

      const thumb = row.querySelector(".timeline-thumb");
      const openThis = () => openLightboxBySrc(item.image, item.title, item.date);
      thumb.addEventListener("click", openThis);
      thumb.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openThis();
        }
      });

      container.appendChild(row);
    });

    observeScrollReveals();
  }

  /* ========================================================================
   * PERSONAL BIRTHDAY LETTER (TYPEWRITER)
   * ======================================================================== */
  function revealLetter() {
    const envelopeCard = document.getElementById("envelope-card");
    const letterPaper = document.getElementById("letter-paper");
    if (!envelopeCard || !letterPaper) return;

    window.birthdayAudio.playLetterOpen();
    envelopeCard.classList.add("opening");

    setTimeout(() => {
      envelopeCard.classList.add("hidden");
      letterPaper.classList.remove("hidden");
      startTypewriter();
    }, 520);
  }

  function startTypewriter() {
    if (typewriterTimer) {
      clearTimeout(typewriterTimer);
      typewriterTimer = null;
    }

    const bodyEl = document.getElementById("letter-body");
    const footerEl = document.getElementById("letter-footer");
    const skipBtn = document.getElementById("skip-typewriter-btn");
    if (!bodyEl || !footerEl) return;

    bodyEl.innerHTML = "";
    footerEl.classList.add("hidden");
    if (skipBtn) skipBtn.classList.remove("hidden");

    const paragraphs = config.letter.paragraphs || [];
    let pIdx = 0;
    let charIdx = 0;

    let currentP = document.createElement("p");
    const cursor = document.createElement("span");
    cursor.className = "typewriter-cursor";
    bodyEl.appendChild(currentP);

    function typeNext() {
      if (pIdx >= paragraphs.length) {
        cursor.remove();
        footerEl.classList.remove("hidden");
        if (skipBtn) skipBtn.classList.add("hidden");
        return;
      }

      const text = paragraphs[pIdx];
      if (charIdx < text.length) {
        currentP.textContent = text.slice(0, charIdx + 1);
        currentP.appendChild(cursor);
        charIdx += 1;
        typewriterTimer = setTimeout(typeNext, 22);
      } else {
        pIdx += 1;
        charIdx = 0;
        if (pIdx < paragraphs.length) {
          currentP = document.createElement("p");
          bodyEl.appendChild(currentP);
          typewriterTimer = setTimeout(typeNext, 220);
        } else {
          typewriterTimer = setTimeout(typeNext, 160);
        }
      }
    }

    typeNext();
  }

  function showFullLetterImmediately() {
    if (typewriterTimer) {
      clearTimeout(typewriterTimer);
      typewriterTimer = null;
    }
    const bodyEl = document.getElementById("letter-body");
    const footerEl = document.getElementById("letter-footer");
    const skipBtn = document.getElementById("skip-typewriter-btn");
    if (!bodyEl || !footerEl) return;

    bodyEl.innerHTML = "";
    (config.letter.paragraphs || []).forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      bodyEl.appendChild(p);
    });
    footerEl.classList.remove("hidden");
    if (skipBtn) skipBtn.classList.add("hidden");
  }

  /* ========================================================================
   * SURPRISE GIFT BOX
   * ======================================================================== */
  function renderSurpriseContents() {
    const photosContainer = document.getElementById("surprise-photos");
    const vouchersContainer = document.getElementById("surprise-vouchers");
    if (photosContainer) {
      photosContainer.innerHTML = "";
      (config.surprise.pictures || []).forEach((pic) => {
        const card = document.createElement("div");
        card.className = "surprise-photo-card";
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");
        card.innerHTML = `
          <img src="${escapeHtml(pic.image)}" alt="${escapeHtml(pic.caption)}" loading="lazy" />
          <p>${escapeHtml(pic.caption)}</p>
        `;
        const openThis = () => openLightboxBySrc(pic.image, pic.caption, "Birthday Surprise 🎁");
        card.addEventListener("click", openThis);
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openThis();
          }
        });
        photosContainer.appendChild(card);
      });
    }

    if (vouchersContainer) {
      vouchersContainer.innerHTML = "";
      (config.surprise.vouchers || []).forEach((voucher) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "voucher-card";
        btn.innerHTML = `
          <span class="voucher-emoji">${escapeHtml(voucher.emoji)}</span>
          <h5 class="voucher-title">${escapeHtml(voucher.title)}</h5>
          <p class="voucher-detail">${escapeHtml(voucher.detail)}</p>
          <span class="voucher-status">Tap to claim ✨</span>
        `;
        btn.addEventListener("click", () => {
          const claimed = btn.classList.toggle("claimed");
          btn.querySelector(".voucher-status").textContent = claimed
            ? "Claimed with love! 💖"
            : "Tap to claim ✨";
          if (claimed) {
            window.birthdayAudio.playSparkle();
            const r = btn.getBoundingClientRect();
            window.celebrationEffects.burst({
              x: r.left + r.width / 2,
              y: r.top + r.height / 2,
              count: 35,
              includeHearts: true,
              spread: 7,
            });
          }
        });
        vouchersContainer.appendChild(btn);
      });
    }
  }

  function openGiftBox() {
    if (isGiftOpened) return;
    isGiftOpened = true;

    const giftBox = document.getElementById("gift-box-btn");
    const giftContainer = document.getElementById("gift-container");
    const surpriseReveal = document.getElementById("surprise-reveal");
    if (!giftBox || !giftContainer || !surpriseReveal) return;

    giftBox.classList.add("opened");
    giftBox.setAttribute("aria-expanded", "true");
    window.birthdayAudio.playGiftOpen();

    const r = giftBox.getBoundingClientRect();
    window.celebrationEffects.burst({
      x: r.left + r.width / 2,
      y: r.top + r.height * 0.4,
      count: 130,
      includeHearts: true,
      spread: 14,
    });
    window.celebrationEffects.shower(95);

    setTimeout(() => {
      giftContainer.classList.add("hidden");
      surpriseReveal.classList.remove("hidden");
    }, 650);
  }

  /* ========================================================================
   * SCROLL REVEAL, NAV HIGHLIGHTING & AUDIO CONTROLS
   * ======================================================================== */
  function observeScrollReveals() {
    const els = document.querySelectorAll(".reveal-on-scroll");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    els.forEach((el) => observer.observe(el));
  }

  function setupNavigationTracking() {
    const progressBar = document.getElementById("scroll-progress");
    const navLinks = [...document.querySelectorAll(".nav-link")];
    const sections = navLinks
      .map((link) => document.getElementById(link.dataset.section))
      .filter(Boolean);

    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      if (progressBar) progressBar.style.width = `${pct}%`;

      const pivot = scrollTop + window.innerHeight * 0.38;
      let activeId = sections[0]?.id;
      for (const sec of sections) {
        if (sec.offsetTop <= pivot) {
          activeId = sec.id;
        }
      }
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.dataset.section === activeId);
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Auto-start fireworks when Final Wish section appears
    const finalSec = document.getElementById("final-wish");
    if (finalSec && "IntersectionObserver" in window) {
      const fwObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              window.fireworksShow.startAutoShow();
            }
          });
        },
        { threshold: 0.2 }
      );
      fwObserver.observe(finalSec);
    }
  }

  function setupAudioDock() {
    const musicBtn = document.getElementById("music-toggle-btn");
    const sfxBtn = document.getElementById("sfx-toggle-btn");
    const musicLabel = document.getElementById("music-status-label");
    const sfxIcon = document.getElementById("sfx-icon");

    window.birthdayAudio.onStateChange = ({ isPlaying, sfxEnabled }) => {
      if (musicBtn) {
        musicBtn.classList.toggle("playing", isPlaying);
        musicBtn.setAttribute("aria-pressed", String(isPlaying));
      }
      if (musicLabel) {
        musicLabel.textContent = isPlaying ? "Pause Music" : "Play Music";
      }
      if (sfxBtn) {
        sfxBtn.classList.toggle("muted", !sfxEnabled);
        sfxBtn.setAttribute("aria-pressed", String(sfxEnabled));
        const label = sfxBtn.querySelector(".sfx-label");
        if (label) label.textContent = sfxEnabled ? "SFX On" : "SFX Off";
      }
      if (sfxIcon) {
        sfxIcon.textContent = sfxEnabled ? "🔔" : "🔕";
      }
    };

    if (musicBtn) {
      musicBtn.addEventListener("click", () => {
        window.birthdayAudio.toggleMusic();
      });
    }

    if (sfxBtn) {
      sfxBtn.addEventListener("click", () => {
        window.birthdayAudio.toggleSfx();
      });
    }
  }

  /* ========================================================================
   * PERSONALIZER MODAL
   * ======================================================================== */
  function setupPersonalizer() {
    const modal = document.getElementById("personalize-modal");
    const openBtn = document.getElementById("open-personalize-btn");
    const closeBtn = document.getElementById("personalize-close");
    const form = document.getElementById("personalize-form");
    const resetBtn = document.getElementById("reset-personalize-btn");
    const inputName = document.getElementById("input-recipient");
    const inputSender = document.getElementById("input-sender");
    const inputWish = document.getElementById("input-wish");

    if (!modal || !openBtn || !form) return;

    const openModal = () => {
      inputName.value = config.recipientName || "";
      inputSender.value = config.senderName || "";
      inputWish.value = config.celebration.wishes || "";
      modal.classList.remove("hidden");
      document.body.style.overflow = "hidden";
    };

    const closeModal = () => {
      modal.classList.add("hidden");
      document.body.style.overflow = "";
    };

    openBtn.addEventListener("click", openModal);
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const payload = {
        recipientName: inputName.value.trim() || window.BIRTHDAY_CONFIG.recipientName,
        senderName: inputSender.value.trim() || window.BIRTHDAY_CONFIG.senderName,
        wishes: inputWish.value.trim() || window.BIRTHDAY_CONFIG.celebration.wishes,
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch (_) {}
      config = loadEffectiveConfig();
      hydratePage();
      closeModal();
      window.birthdayAudio.playSparkle();
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch (_) {}
        config = loadEffectiveConfig();
        hydratePage();
        closeModal();
      });
    }
  }

  /* ========================================================================
   * EVENT WIRING
   * ======================================================================== */
  function bindEvents() {
    // 1. Welcome "Open Your Surprise" CTA
    const openSurpriseBtn = document.getElementById("open-surprise-btn");
    if (openSurpriseBtn) {
      openSurpriseBtn.addEventListener("click", () => {
        window.birthdayAudio.startMusic();
        window.birthdayAudio.playSparkle();
        const r = openSurpriseBtn.getBoundingClientRect();
        window.celebrationEffects.burst({
          x: r.left + r.width / 2,
          y: r.top + r.height / 2,
          count: 95,
          includeHearts: true,
        });
        const nextSec = document.getElementById("celebration");
        if (nextSec) {
          nextSec.scrollIntoView({ behavior: "smooth" });
        }
      });
    }

    // 2. Cake Make a Wish & Relight
    const makeWishBtn = document.getElementById("make-wish-btn");
    const relightBtn = document.getElementById("relight-btn");
    if (makeWishBtn) makeWishBtn.addEventListener("click", makeAWish);
    if (relightBtn) relightBtn.addEventListener("click", relightCandles);

    // 3. Gallery filters
    document.querySelectorAll(".filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll(".filter-chip").forEach((c) => {
          c.classList.remove("active");
          c.setAttribute("aria-selected", "false");
        });
        chip.classList.add("active");
        chip.setAttribute("aria-selected", "true");
        renderGallery(chip.dataset.filter || "all");
      });
    });

    // Lightbox controls
    const lbModal = document.getElementById("lightbox");
    const lbClose = document.getElementById("lightbox-close");
    const lbPrev = document.getElementById("lightbox-prev");
    const lbNext = document.getElementById("lightbox-next");
    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) {
      lbPrev.addEventListener("click", () => {
        lightboxIndex = (lightboxIndex - 1 + lightboxItems.length) % lightboxItems.length;
        showLightboxAt(lightboxIndex);
      });
    }
    if (lbNext) {
      lbNext.addEventListener("click", () => {
        lightboxIndex = (lightboxIndex + 1) % lightboxItems.length;
        showLightboxAt(lightboxIndex);
      });
    }
    if (lbModal) {
      lbModal.addEventListener("click", (e) => {
        if (e.target === lbModal) closeLightbox();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (lbModal && !lbModal.classList.contains("hidden")) {
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowLeft" && lbPrev) lbPrev.click();
        if (e.key === "ArrowRight" && lbNext) lbNext.click();
      }
    });

    // 5. Personal Birthday Letter
    const readLetterBtn = document.getElementById("read-letter-btn");
    const skipBtn = document.getElementById("skip-typewriter-btn");
    const replayBtn = document.getElementById("replay-letter-btn");
    if (readLetterBtn) readLetterBtn.addEventListener("click", revealLetter);
    if (skipBtn) skipBtn.addEventListener("click", showFullLetterImmediately);
    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        window.birthdayAudio.playLetterOpen();
        startTypewriter();
      });
    }

    // 6. Surprise Gift Box
    const giftBoxBtn = document.getElementById("gift-box-btn");
    if (giftBoxBtn) giftBoxBtn.addEventListener("click", openGiftBox);

    // 8. Final Launch Fireworks
    const fwBtn = document.getElementById("launch-fireworks-btn");
    if (fwBtn) {
      fwBtn.addEventListener("click", () => {
        window.fireworksShow.startAutoShow();
        window.fireworksShow.launch();
        setTimeout(() => window.fireworksShow.launch(), 220);
        setTimeout(() => window.fireworksShow.launch(), 450);
        window.birthdayAudio.playFirework();
      });
    }
  }

  function applyRemoteCelebration(remote) {
    const mapped = structuredClone(window.BIRTHDAY_CONFIG || {});
    mapped.recipientName = remote.recipientName || mapped.recipientName;
    mapped.senderName = remote.senderName || mapped.senderName;
    mapped.welcome = {
      ...mapped.welcome,
      headline: remote.welcomeHeadline || mapped.welcome.headline,
      subtitle: remote.welcomeSubtitle || mapped.welcome.subtitle,
    };
    mapped.celebration = {
      ...mapped.celebration,
      wishes: remote.celebrationWishes || mapped.celebration.wishes,
      candleCount: remote.candleCount || mapped.celebration.candleCount,
    };
    if (Array.isArray(remote.galleryItems) && remote.galleryItems.length > 0) {
      mapped.gallery = { ...mapped.gallery, items: remote.galleryItems };
    }
    if (Array.isArray(remote.timelineItems) && remote.timelineItems.length > 0) {
      mapped.timeline = { ...mapped.timeline, items: remote.timelineItems };
    }
    mapped.letter = {
      ...mapped.letter,
      salutation: remote.letterSalutation || mapped.letter.salutation,
      paragraphs:
        Array.isArray(remote.letterParagraphs) && remote.letterParagraphs.length > 0
          ? remote.letterParagraphs
          : mapped.letter.paragraphs,
      closing: remote.letterClosing || mapped.letter.closing,
    };
    mapped.surprise = {
      ...mapped.surprise,
      messageTitle: remote.surpriseTitle || mapped.surprise.messageTitle,
      messageBody: remote.surpriseBody || mapped.surprise.messageBody,
      pictures:
        Array.isArray(remote.surprisePictures) && remote.surprisePictures.length > 0
          ? remote.surprisePictures
          : mapped.surprise.pictures,
      vouchers:
        Array.isArray(remote.vouchers) && remote.vouchers.length > 0
          ? remote.vouchers
          : mapped.surprise.vouchers,
    };
    mapped.finalWish = {
      ...mapped.finalWish,
      quote: remote.finalQuote || mapped.finalWish.quote,
    };
    if (typeof remote.customAudioUrl === "string") {
      mapped.music = { ...mapped.music, customAudioUrl: remote.customAudioUrl };
      if (window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.music) {
        window.BIRTHDAY_CONFIG.music.customAudioUrl = remote.customAudioUrl;
      }
    }
    mapped.loginGate = {
      ...(mapped.loginGate || {}),
      enabled: remote.loginEnabled !== false,
      badge: remote.loginBadge || (mapped.loginGate && mapped.loginGate.badge) || "✨ Besties Only • Secret Birthday Club ✨",
      title: remote.loginTitle || (mapped.loginGate && mapped.loginGate.title) || "Hey Bestie, Ready for Your Surprise?",
      subtitle: remote.loginSubtitle || (mapped.loginGate && mapped.loginGate.subtitle) || "Our little friendship world is waiting inside — enter our secret code to unlock your memories, letter & gifts!",
      passcode: remote.loginPasscode || (mapped.loginGate && mapped.loginGate.passcode) || "besties",
      hint: remote.loginHint || (mapped.loginGate && mapped.loginGate.hint) || 'Try typing "besties" 💕',
      friendshipQuote: remote.loginQuote || (mapped.loginGate && mapped.loginGate.friendshipQuote) || "Real girl friendship is endless hype, inside jokes, shared iced coffees, and cheering each other on forever.",
    };
    return mapped;
  }

  function getLoginSessionKey() {
    return `bestie_unlocked_${window.location.pathname || "home"}`;
  }

  function setupBestieLoginGate(forceShow = false) {
    const overlay = document.getElementById("bestie-login-screen");
    if (!overlay) return;

    const gate = config.loginGate || {};
    if (gate.enabled === false && !forceShow) {
      overlay.classList.add("hidden");
      document.body.classList.remove("login-locked");
      return;
    }

    let alreadyUnlocked = false;
    try {
      alreadyUnlocked = sessionStorage.getItem(getLoginSessionKey()) === "1";
    } catch (_) {
      alreadyUnlocked = false;
    }

    if (alreadyUnlocked && !forceShow) {
      overlay.classList.add("hidden");
      document.body.classList.remove("login-locked");
      return;
    }

    setText("login-badge", gate.badge || "✨ Besties Only • Secret Birthday Club ✨");
    setText("login-title", gate.title || "Hey Bestie, Ready for Your Surprise?");
    setText("login-recipient-name", config.recipientName);
    setText("login-subtitle", gate.subtitle || "");
    setText("login-friendship-quote", `"${gate.friendshipQuote || ""}"`);
    setText("login-hint-text", gate.hint || 'Try typing "besties" 💕');
    setText("login-btn-text", gate.buttonText || "Unlock Our Friendship World ✨");

    const nameInput = document.getElementById("login-name-input");
    const codeInput = document.getElementById("login-code-input");
    const errMsg = document.getElementById("login-error-msg");
    if (nameInput && !nameInput.value) {
      nameInput.placeholder = `e.g., ${config.recipientName}`;
    }
    if (codeInput) codeInput.value = "";
    if (errMsg) errMsg.classList.add("hidden");

    overlay.classList.remove("hidden", "unlocking");
    document.body.classList.add("login-locked");
  }

  function bindBestieLoginEvents() {
    const overlay = document.getElementById("bestie-login-screen");
    const card = overlay ? overlay.querySelector(".bestie-login-card") : null;
    const form = document.getElementById("bestie-login-form");
    const nameInput = document.getElementById("login-name-input");
    const codeInput = document.getElementById("login-code-input");
    const togglePwBtn = document.getElementById("toggle-login-code-btn");
    const hintToggleBtn = document.getElementById("login-hint-toggle");
    const hintText = document.getElementById("login-hint-text");
    const errMsg = document.getElementById("login-error-msg");
    const replayBtn = document.getElementById("replay-login-btn");

    if (togglePwBtn && codeInput) {
      togglePwBtn.addEventListener("click", () => {
        const isPw = codeInput.type === "password";
        codeInput.type = isPw ? "text" : "password";
        togglePwBtn.textContent = isPw ? "🙈" : "👁️";
      });
    }

    if (hintToggleBtn && hintText) {
      hintToggleBtn.addEventListener("click", () => {
        hintText.classList.toggle("hidden");
      });
    }

    if (form && overlay) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const enteredName = nameInput ? nameInput.value.trim() : "";
        const enteredCode = codeInput ? codeInput.value.trim().toLowerCase() : "";
        const expectedCode = ((config.loginGate && config.loginGate.passcode) || "besties")
          .trim()
          .toLowerCase();

        if (!enteredName) {
          if (errMsg) {
            errMsg.textContent = "Please enter your sweet name first 🌸";
            errMsg.classList.remove("hidden");
          }
          if (card) {
            card.classList.remove("shake");
            void card.offsetWidth;
            card.classList.add("shake");
          }
          return;
        }

        if (enteredCode !== expectedCode) {
          if (errMsg) {
            errMsg.textContent = 'Almost there bestie! Check "Need a hint?" below 💕';
            errMsg.classList.remove("hidden");
          }
          if (card) {
            card.classList.remove("shake");
            void card.offsetWidth;
            card.classList.add("shake");
          }
          return;
        }

        if (errMsg) errMsg.classList.add("hidden");
        try {
          sessionStorage.setItem(getLoginSessionKey(), "1");
        } catch (_) {}

        window.birthdayAudio.startMusic();
        window.birthdayAudio.playSparkle();
        window.celebrationEffects.burst({
          x: window.innerWidth / 2,
          y: window.innerHeight * 0.45,
          count: 110,
          includeHearts: true,
          spread: 12,
        });

        overlay.classList.add("unlocking");
        document.body.classList.remove("login-locked");
        setTimeout(() => {
          overlay.classList.add("hidden");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }, 620);
      });
    }

    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        try {
          sessionStorage.removeItem(getLoginSessionKey());
        } catch (_) {}
        window.scrollTo({ top: 0, behavior: "smooth" });
        setupBestieLoginGate(true);
      });
    }
  }

  async function loadRemoteCelebrationIfNeeded() {
    const match = window.location.pathname.match(/^\/b\/([^/]+)\/?$/);
    if (!match) return;
    const slug = decodeURIComponent(match[1]);
    try {
      const resp = await fetch(`/api/celebrations/${encodeURIComponent(slug)}`);
      if (!resp.ok) {
        const nf = document.getElementById("not-found-modal");
        if (nf) nf.classList.remove("hidden");
        return;
      }
      const data = await resp.json();
      if (data && data.celebration) {
        config = applyRemoteCelebration(data.celebration);
        hydratePage();
      }
    } catch (_) {
      const nf = document.getElementById("not-found-modal");
      if (nf) nf.classList.remove("hidden");
    }
  }

  document.addEventListener("DOMContentLoaded", async () => {
    if (window.location.protocol === "file:") {
      document.querySelectorAll(".server-only").forEach((el) => el.classList.add("hidden"));
    }
    hydratePage();
    bindEvents();
    bindBestieLoginEvents();
    setupAudioDock();
    setupNavigationTracking();
    setupPersonalizer();
    observeScrollReveals();
    setupBestieLoginGate(false);
    await loadRemoteCelebrationIfNeeded();
    setupBestieLoginGate(false);
  });
})();
