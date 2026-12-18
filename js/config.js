/**
 * ============================================================================
 * PERSONALIZATION CONFIGURATION
 * ============================================================================
 * Edit the values below to personalize this birthday website with your loved
 * one's name, your own photos, dates, captions, and heartfelt messages.
 *
 * TIP: You can also preview a different name instantly by adding ?name=Sarah
 *      to the end of the URL, or clicking "Personalize" in the page footer.
 * ============================================================================
 */

window.BIRTHDAY_CONFIG = {
  // 1. Names & Titles
  recipientName: "PRIYAAA",
  senderName: "Your Best Friend, Forever",
  pageTitle: "Happy Birthday, PRIYAAA ❤️ | A Special Surprise",

  // 2. Welcome Screen
  welcome: {
    eyebrow: "✨ A Celebration Made With Love ✨",
    headline: "A Special Day for Someone Special ❤️",
    subtitle:
      "Every laugh we've shared, every quiet moment, and every dream ahead — today is all about celebrating the wonderful light you bring into this world.",
    buttonText: "Open Your Surprise 🎁",
  },

  // 3. Birthday Celebration & Cake Section
  celebration: {
    badge: "🎂 Make a Birthday Wish",
    headingPrefix: "Happy Birthday,",
    headingSuffix: "! 🎂",
    wishes:
      "Today the universe celebrates the day you arrived and made life brighter, softer, and infinitely more magical. Close your eyes, take a deep breath, and wish for everything your heart desires.",
    wishButtonText: "Make a Wish ✨",
    wishGrantedText:
      "✨ Your wish has been carried to the stars! May every single dream find its way to you this year. ✨",
    relightButtonText: "Relight Candles 🕯️",
    candleCount: 5,
  },

  // 4. Memories Gallery (Polaroids & Memory Cards)
  // Replace image paths with your own photos in assets/images/ (e.g. "assets/images/photo1.jpg")
  gallery: {
    eyebrow: "📸 Captured Forever",
    title: "Memories Gallery",
    subtitle:
      "Little snapshots of time I hold close to my heart — click any memory to view it up close.",
    items: [
      {
        id: "mem-1",
        image: "assets/images/memory-1.svg",
        caption: "Golden mornings, warm coffee & endless conversations",
        date: "Spring Morning",
        tag: "Polaroid",
        layout: "polaroid",
        tilt: "-2.5deg",
      },
      {
        id: "mem-2",
        image: "assets/images/memory-2.svg",
        caption: "Walking along the shoreline as the sky turned pastel pink",
        date: "Summer Sunset",
        tag: "Moments",
        layout: "card",
        tilt: "0deg",
      },
      {
        id: "mem-3",
        image: "assets/images/memory-3.svg",
        caption: "Fairy lights, cherry blossoms & laughter under the twilight",
        date: "Evening Picnic",
        tag: "Polaroid",
        layout: "polaroid",
        tilt: "2.2deg",
      },
      {
        id: "mem-4",
        image: "assets/images/memory-4.jpg",
        caption: "Sparklers glowing brighter than the city skyline",
        date: "Midnight Magic",
        tag: "Moments",
        layout: "card",
        tilt: "0deg",
      },
      {
        id: "mem-5",
        image: "assets/images/memory-5.jpg",
        caption: "Quiet rainy afternoons, fresh peonies & peaceful smiles",
        date: "Cozy Afternoon",
        tag: "Polaroid",
        layout: "polaroid",
        tilt: "-1.8deg",
      },
      {
        id: "mem-6",
        image: "assets/images/memory-6.jpg",
        caption: "Counting constellations & making quiet wishes together",
        date: "Starry Night",
        tag: "Moments",
        layout: "card",
        tilt: "0deg",
      },
    ],
  },

  // 5. Our Beautiful Memories (Interactive Timeline)
  timeline: {
    eyebrow: "🕰️ Through Every Season",
    title: "Our Beautiful Memories",
    subtitle:
      "Every chapter with you becomes my favorite story. Here are a few moments I never want to forget.",
    items: [
      {
        date: "April 14",
        title: "The Coffee Shop Laughs",
        description:
          "Hours felt like minutes while we talked over warm lattes in the morning sun. That was the moment I knew every day with you would feel effortless.",
        image: "assets/images/memory-1.svg",
        icon: "☕",
      },
      {
        date: "July 22",
        title: "Chasing Pastel Sunsets",
        description:
          "Barefoot on cool sand as the ocean mirrored lavender and rose-gold clouds. Watching your smile glow in the sunset is a picture etched in my heart.",
        image: "assets/images/memory-2.svg",
        icon: "🌅",
      },
      {
        date: "October 09",
        title: "Lanterns & Blossom Breeze",
        description:
          "Wrapped in a soft blanket under twinkling garden lights, sharing quiet dreams and laughing until our cheeks hurt.",
        image: "assets/images/memory-3.svg",
        icon: "🌸",
      },
      {
        date: "December 17",
        title: "Sparklers & Starry Promises",
        description:
          "Lighting up the night sky with golden sparklers and promising ourselves a lifetime more of adventures, warmth, and unforgettable celebrations.",
        image: "assets/images/memory-4.jpg",
        icon: "✨",
      },
    ],
  },

  // 6. Personal Birthday Letter
  letter: {
    eyebrow: "💌 Written From The Heart",
    title: "A Personal Birthday Letter",
    subtitle: "Some feelings deserve to be kept in words forever.",
    revealButtonText: "Read My Special Message ❤️",
    salutation: "Dearest",
    paragraphs: [
      "Happy Birthday to the person who makes ordinary days feel like pages from a fairytale. Thinking of you brings a warmth that no words can fully capture, yet today I wanted to try.",
      "Thank you for your kindness, your gentle strength, your contagious laughter, and the quiet magic you carry into every room you enter. Being around you feels like golden hour — soft, bright, and endlessly comforting.",
      "As you step into this new chapter of your life, I hope you always see yourself the way I see you: extraordinary, deeply loved, and worthy of every beautiful miracle waiting ahead.",
      "No matter how many birthdays pass, I'll always be cheering the loudest for your dreams and cherishing every memory we create together.",
    ],
    closing: "With all my love, today and always,",
  },

  // 7. Surprise Gift Box Section
  surprise: {
    eyebrow: "🎁 Just One More Thing",
    title: "Your Birthday Surprise",
    subtitle:
      "I tucked something extra special inside this box. Tap it gently to unwrap your surprise!",
    tapPrompt: "Click the gift box to open ✨",
    messageTitle: "A Keepsake Full of Love & Wishes 💖",
    messageBody:
      "You deserve a year overflowing with spontaneous adventures, peaceful mornings, dreams coming true, and moments that leave your heart smiling. Consider this your official promise of endless love, laughter, and unforgettable dates ahead!",
    pictures: [
      {
        image: "assets/images/surprise-1.jpg",
        caption: "A box full of golden wishes & timeless love",
      },
      {
        image: "assets/images/surprise-2.jpg",
        caption: "Floating lanterns carrying every dream for your new year",
      },
    ],
    vouchers: [
      { emoji: "🍰", title: "Sweet Treat Date", detail: "Your favorite dessert & coffee, anytime you want" },
      { emoji: "🌙", title: "Stargazing Evening", detail: "Cozy blankets, warm tea & endless conversation" },
      { emoji: "💐", title: "Surprise Bouquet", detail: "Fresh blooms just to make you smile" },
    ],
  },

  // 8. Final Birthday Wish
  finalWish: {
    eyebrow: "🌟 Forever & Always",
    quote:
      "May your life always be filled with happiness, love, success and endless beautiful memories. You deserve all the happiness in the world. Happy Birthday! ❤️",
    signaturePrefix: "Made with endless love for",
  },

  // 9. Music & Sound Effects Settings
  music: {
    // Leave customAudioUrl empty ("") to use the built-in dreamy Web Audio music box synthesizer,
    // OR set it to your own MP3 file path such as "assets/music/birthday-song.mp3".
    customAudioUrl: "",
    defaultVolume: 0.45,
    trackLabel: "Dreamy Music Box — Happy Birthday",
  },

  // 10. Girl-Friendships Secret Login Page
  loginGate: {
    enabled: true,
    badge: "✨ Besties Only • Secret Birthday Club ✨",
    title: "Hey Bestie, Ready for Your Surprise?",
    subtitle:
      "Our little friendship world is waiting inside — enter our secret code to unlock your memories, letter & gifts!",
    passcode: "besties",
    hint: 'Try typing "besties" 💕',
    friendshipQuote:
      "Real girl friendship is endless hype, inside jokes, shared iced coffees, and cheering each other on forever.",
    buttonText: "Unlock Our Friendship World ✨",
    stickers: ["Soul Sisters 💕", "Forever Besties 🌸", "Partners in Crime ✨"],
    illustration: "assets/images/besties-login.jpg",
  },
};
