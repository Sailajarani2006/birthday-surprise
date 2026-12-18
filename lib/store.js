const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const DATA_DIR = path.join(__dirname, "..", "data");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const STORE_FILE = path.join(DATA_DIR, "celebrations.json");

function ensureStorageDirs() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  if (!fs.existsSync(STORE_FILE)) {
    fs.writeFileSync(STORE_FILE, JSON.stringify({}, null, 2), "utf8");
  }
}

function readStore() {
  ensureStorageDirs();
  try {
    const raw = fs.readFileSync(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (_) {
    return {};
  }
}

function writeStore(data) {
  ensureStorageDirs();
  const tempFile = `${STORE_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tempFile, STORE_FILE);
}

function clampText(val, maxLen, fallback = "") {
  if (typeof val !== "string") return fallback;
  const trimmed = val.trim();
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

function sanitizeMediaUrl(url, fallback = "") {
  if (typeof url !== "string") return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (
    trimmed.startsWith("/uploads/") ||
    trimmed.startsWith("/assets/") ||
    trimmed.startsWith("assets/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://")
  ) {
    return trimmed.slice(0, 300);
  }
  return fallback;
}

function sanitizeCelebrationPayload(input = {}) {
  const recipientName = clampText(input.recipientName, 50, "Special Friend");
  const senderName = clampText(input.senderName, 50, "With Love");

  const galleryItems = Array.isArray(input.galleryItems)
    ? input.galleryItems
        .slice(0, 18)
        .map((item, idx) => {
          const image = sanitizeMediaUrl(item && item.image);
          if (!image) return null;
          const layout = item.layout === "card" ? "card" : "polaroid";
          return {
            id: `mem-${idx + 1}`,
            image,
            caption: clampText(item.caption, 140, "A special memory together"),
            date: clampText(item.date, 40, "Cherished Moment"),
            tag: layout === "polaroid" ? "Polaroid" : "Moments",
            layout,
            tilt: layout === "polaroid" ? `${idx % 2 === 0 ? "-" : ""}${1.5 + (idx % 3) * 0.6}deg` : "0deg",
          };
        })
        .filter(Boolean)
    : [];

  const timelineItems = Array.isArray(input.timelineItems)
    ? input.timelineItems
        .slice(0, 12)
        .map((item) => {
          const title = clampText(item && item.title, 80);
          const description = clampText(item && item.description, 360);
          if (!title && !description) return null;
          return {
            date: clampText(item.date, 40, "Special Day"),
            title: title || "Unforgettable Moment",
            description: description || "A memory I will always treasure.",
            image: sanitizeMediaUrl(item.image, "/assets/images/memory-1.svg"),
            icon: clampText(item.icon, 6, "❤️"),
          };
        })
        .filter(Boolean)
    : [];

  const rawParagraphs = Array.isArray(input.letterParagraphs)
    ? input.letterParagraphs
    : typeof input.letterText === "string"
      ? input.letterText.split(/\n\s*\n/)
      : [];

  const letterParagraphs = rawParagraphs
    .map((p) => clampText(p, 700))
    .filter(Boolean)
    .slice(0, 10);

  const surprisePictures = Array.isArray(input.surprisePictures)
    ? input.surprisePictures
        .slice(0, 4)
        .map((pic) => {
          const image = sanitizeMediaUrl(pic && pic.image);
          if (!image) return null;
          return {
            image,
            caption: clampText(pic.caption, 120, "Made with love for you"),
          };
        })
        .filter(Boolean)
    : [];

  const vouchers = Array.isArray(input.vouchers)
    ? input.vouchers
        .slice(0, 6)
        .map((v) => ({
          emoji: clampText(v && v.emoji, 6, "🎁"),
          title: clampText(v && v.title, 60, "Birthday Treat"),
          detail: clampText(v && v.detail, 140, "Redeemable anytime you smile"),
        }))
        .filter((v) => v.title)
    : [];

  return {
    recipientName,
    senderName,
    welcomeHeadline: clampText(
      input.welcomeHeadline,
      120,
      "A Special Day for Someone Special ❤️"
    ),
    welcomeSubtitle: clampText(
      input.welcomeSubtitle,
      360,
      "Every laugh we've shared, every quiet moment, and every dream ahead — today is all about celebrating the wonderful light you bring into this world."
    ),
    celebrationWishes: clampText(
      input.celebrationWishes,
      380,
      "Today the universe celebrates the day you arrived and made life brighter, softer, and infinitely more magical. Close your eyes and make your biggest wish!"
    ),
    candleCount: Math.min(9, Math.max(1, Number(input.candleCount) || 5)),
    galleryItems,
    timelineItems,
    letterSalutation: clampText(input.letterSalutation, 40, "Dearest"),
    letterParagraphs:
      letterParagraphs.length > 0
        ? letterParagraphs
        : [
            "Happy Birthday! Wishing you a year overflowing with laughter, gentle mornings, bold dreams, and unforgettable moments.",
          ],
    letterClosing: clampText(input.letterClosing, 80, "With all my love, today and always,"),
    surpriseTitle: clampText(input.surpriseTitle, 90, "A Keepsake Full of Love & Wishes 💖"),
    surpriseBody: clampText(
      input.surpriseBody,
      450,
      "You deserve a year full of spontaneous adventures, warm memories, and everything that makes your heart happiest."
    ),
    surprisePictures,
    vouchers,
    finalQuote: clampText(
      input.finalQuote,
      380,
      "May your life always be filled with happiness, love, success and endless beautiful memories. You deserve all the happiness in the world. Happy Birthday! ❤️"
    ),
    customAudioUrl: sanitizeMediaUrl(input.customAudioUrl, ""),
    loginEnabled: input.loginEnabled !== false,
    loginBadge: clampText(input.loginBadge, 80, "✨ Besties Only • Secret Birthday Club ✨"),
    loginTitle: clampText(input.loginTitle, 110, "Hey Bestie, Ready for Your Surprise?"),
    loginSubtitle: clampText(
      input.loginSubtitle,
      260,
      "Our little friendship world is waiting inside — enter our secret code to unlock your memories, letter & gifts!"
    ),
    loginPasscode: clampText(input.loginPasscode, 40, "besties"),
    loginHint: clampText(input.loginHint, 120, 'Try typing "besties" 💕'),
    loginQuote: clampText(
      input.loginQuote,
      240,
      "Real girl friendship is endless hype, inside jokes, shared iced coffees, and cheering each other on forever."
    ),
  };
}

function slugify(text) {
  return String(text || "birthday")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 28) || "birthday";
}

function generateUniqueSlug(baseText, store, requestedSlug) {
  if (requestedSlug) {
    const clean = slugify(requestedSlug);
    if (clean && !store[clean]) {
      return clean;
    }
  }
  const base = slugify(baseText);
  let candidate = `${base}-${crypto.randomBytes(2).toString("hex")}`;
  while (store[candidate]) {
    candidate = `${base}-${crypto.randomBytes(3).toString("hex")}`;
  }
  return candidate;
}

function toPublicRecord(record) {
  if (!record) return null;
  const { editToken, ...publicFields } = record;
  return publicFields;
}

function getBySlug(slug) {
  const cleanSlug = slugify(slug);
  const store = readStore();
  return toPublicRecord(store[cleanSlug] || null);
}

function createCelebration(rawPayload) {
  const store = readStore();
  const sanitized = sanitizeCelebrationPayload(rawPayload);
  const slug = generateUniqueSlug(sanitized.recipientName, store, rawPayload.customSlug);
  const editToken = crypto.randomBytes(12).toString("hex");
  const now = new Date().toISOString();

  const record = {
    slug,
    editToken,
    createdAt: now,
    updatedAt: now,
    ...sanitized,
  };

  store[slug] = record;
  writeStore(store);

  return {
    slug,
    editToken,
    celebration: toPublicRecord(record),
  };
}

function updateCelebration(slug, editToken, rawPayload) {
  const cleanSlug = slugify(slug);
  const store = readStore();
  const existing = store[cleanSlug];
  if (!existing) {
    return { error: "not_found" };
  }
  if (!editToken || existing.editToken !== editToken) {
    return { error: "unauthorized" };
  }

  const sanitized = sanitizeCelebrationPayload(rawPayload);
  const updated = {
    ...existing,
    ...sanitized,
    slug: cleanSlug,
    editToken: existing.editToken,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  store[cleanSlug] = updated;
  writeStore(store);

  return {
    slug: cleanSlug,
    celebration: toPublicRecord(updated),
  };
}

module.exports = {
  DATA_DIR,
  UPLOADS_DIR,
  ensureStorageDirs,
  getBySlug,
  createCelebration,
  updateCelebration,
};
