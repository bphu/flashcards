(() => {
  "use strict";
  const messages = {
    en: {
      title: "Little by little | {target} flashcards",
      headerNote: "A little practice. A whole new language.",
      eyebrow: "{target} & {en}",
      headingFirst: "Small cards.",
      headingSecond: "Big conversations.",
      subtitle: "Make room for a few new words. Tap a card to discover the other side.",
      collection: "1,000 words & everyday phrases · 20 topics",
      studyLabel: "Flashcard practice",
      studyLanguageLabel: "LANGUAGE",
      topicLabel: "TOPIC",
      allTopics: "All topics",
      directionLabel: "SHOW FIRST",
      shuffle: "Shuffle",
      reveal: "Tap to reveal",
      flipBack: "Tap to flip back",
      previous: "Previous",
      next: "Next card",
      navigationNote: "One word at a time.",
      progressLabel: "Position in deck",
      tapHelp: "Click or tap to flip",
      spaceHelp: "Space to flip",
      arrowHelp: "← → to browse",
      footer: "Learn at your own pace. No scores, no pressure.",
      translationNote: "Translations use common everyday meanings; context and regional usage can vary.",
      switchLabel: "Switch page language to {target}",
      shuffled: "{count} cards shuffled.",
      listen: "Listen",
      stopSpeech: "Stop audio",
      accentNote: "Uses your device's Vietnamese voice. A Southern accent is not guaranteed.",
      voiceNote: "Uses your device's {language} voice.",
      cloudAccentNote: "Uses a Google Cloud Vietnamese voice. A Southern accent is not guaranteed.",
      cloudNote: "Uses a Google Cloud {language} voice.",
      speechUnsupported: "Speech playback is not supported in this browser.",
      missingVoice: "No {language} voice is available. Enable a {language} speech voice in your device settings, or try another browser.",
      speechError: "Audio could not be played. Try again or check your device's speech settings.",
      cloudError: "Audio could not be played. Check your connection and try again.",
      names: { vi: "Vietnamese", tl: "Tagalog", en: "English" },
      inlineNames: { vi: "Vietnamese", tl: "Tagalog", en: "English" }
    },
    vi: {
      title: "Little by little | Thẻ học {target} – {en}",
      headerNote: "Luyện tập mỗi ngày. Khám phá một ngôn ngữ mới.",
      eyebrow: "{target} & {en}",
      headingFirst: "Thẻ học nhỏ.",
      headingSecond: "Kết nối lớn.",
      subtitle: "Học thêm vài từ mới mỗi ngày. Chạm vào thẻ để xem mặt còn lại.",
      collection: "1.000 từ & cụm từ thông dụng · 20 chủ đề",
      studyLabel: "Luyện tập với thẻ học",
      studyLanguageLabel: "NGÔN NGỮ",
      topicLabel: "CHỦ ĐỀ",
      allTopics: "Tất cả chủ đề",
      directionLabel: "HIỂN THỊ TRƯỚC",
      shuffle: "Xáo trộn",
      reveal: "Chạm để xem bản dịch",
      flipBack: "Chạm để lật lại",
      previous: "Thẻ trước",
      next: "Thẻ tiếp theo",
      navigationNote: "Học từng từ một.",
      progressLabel: "Vị trí trong bộ thẻ",
      tapHelp: "Nhấp hoặc chạm để lật",
      spaceHelp: "Phím cách để lật",
      arrowHelp: "← → để chuyển thẻ",
      footer: "Học theo nhịp độ của bạn. Không điểm số, không áp lực.",
      translationNote: "Bản dịch dùng nghĩa thông dụng; cách dùng có thể thay đổi theo ngữ cảnh và vùng miền.",
      switchLabel: "Chuyển ngôn ngữ giao diện sang tiếng Anh",
      shuffled: "Đã xáo trộn {count} thẻ.",
      listen: "Nghe",
      stopSpeech: "Dừng phát",
      accentNote: "Dùng giọng tiếng Việt của thiết bị. Không bảo đảm là giọng miền Nam.",
      voiceNote: "Dùng giọng {language} của thiết bị.",
      cloudAccentNote: "Dùng giọng tiếng Việt của Google Cloud. Không bảo đảm là giọng miền Nam.",
      cloudNote: "Dùng giọng {language} của Google Cloud.",
      speechUnsupported: "Trình duyệt này không hỗ trợ phát giọng nói.",
      missingVoice: "Không có giọng {language}. Hãy bật giọng đọc {language} trong cài đặt thiết bị hoặc thử trình duyệt khác.",
      speechError: "Không thể phát âm thanh. Hãy thử lại hoặc kiểm tra cài đặt giọng nói của thiết bị.",
      cloudError: "Không thể phát âm thanh. Hãy kiểm tra kết nối mạng và thử lại.",
      names: { vi: "Tiếng Việt", tl: "Tiếng Tagalog", en: "Tiếng Anh" },
      inlineNames: { vi: "tiếng Việt", tl: "tiếng Tagalog", en: "tiếng Anh" }
    },
    tl: {
      title: "Little by little | Mga flashcard sa {target}",
      headerNote: "Kaunting pagsasanay. Isang buong bagong wika.",
      eyebrow: "{target} at {en}",
      headingFirst: "Maliliit na card.",
      headingSecond: "Malalaking usapan.",
      subtitle: "Maglaan ng puwang para sa ilang bagong salita. Pindutin ang card para makita ang kabilang panig.",
      collection: "1,000 salita at pang-araw-araw na parirala · 20 paksa",
      studyLabel: "Pagsasanay gamit ang flashcard",
      studyLanguageLabel: "WIKA",
      topicLabel: "PAKSA",
      allTopics: "Lahat ng paksa",
      directionLabel: "UNANG IPAKITA",
      shuffle: "Paghaluin",
      reveal: "Pindutin para makita",
      flipBack: "Pindutin para ibalik",
      previous: "Nakaraan",
      next: "Susunod na card",
      navigationNote: "Isang salita sa bawat pagkakataon.",
      progressLabel: "Posisyon sa deck",
      tapHelp: "I-click o pindutin para baligtarin",
      spaceHelp: "Space para baligtarin",
      arrowHelp: "← → para mag-browse",
      footer: "Matuto sa sarili mong bilis. Walang iskor, walang pressure.",
      translationNote: "Karaniwang kahulugan ang ginamit sa mga salin; maaaring mag-iba ayon sa konteksto at rehiyon.",
      switchLabel: "Ilipat sa Ingles ang wika ng pahina",
      shuffled: "Napaghalo ang {count} card.",
      listen: "Pakinggan",
      stopSpeech: "Itigil ang audio",
      accentNote: "Gumagamit ng boses na Vietnamese ng iyong device. Hindi garantisado ang punto ng Timog.",
      voiceNote: "Gumagamit ng boses na {language} ng iyong device.",
      cloudAccentNote: "Gumagamit ng boses na Vietnamese ng Google Cloud. Hindi garantisado ang punto ng Timog.",
      cloudNote: "Gumagamit ng boses na {language} ng Google Cloud.",
      speechUnsupported: "Hindi sinusuportahan ng browser na ito ang pagbigkas.",
      missingVoice: "Walang available na boses na {language}. Mag-enable ng boses na {language} sa settings ng device, o sumubok ng ibang browser.",
      speechError: "Hindi ma-play ang audio. Subukang muli o tingnan ang speech settings ng device.",
      cloudError: "Hindi ma-play ang audio. Tingnan ang iyong koneksyon at subukang muli.",
      names: { vi: "Vietnamese", tl: "Tagalog", en: "Ingles" },
      inlineNames: { vi: "Vietnamese", tl: "Tagalog", en: "Ingles" }
    }
  };
  const translatedTopicNames = {
    vi: {
      "Greetings & essentials": "Chào hỏi & giao tiếp cơ bản",
      "People & family": "Con người & gia đình",
      "Numbers & quantities": "Số đếm & số lượng",
      "Time & calendar": "Thời gian & lịch",
      "Food & cooking": "Thức ăn & nấu nướng",
      "Fruit, drinks & dining": "Trái cây, đồ uống & ăn uống",
      "Home & everyday objects": "Nhà cửa & đồ dùng hằng ngày",
      "Clothes & belongings": "Quần áo & vật dụng cá nhân",
      "Body & feelings": "Cơ thể & cảm xúc",
      "Health & safety": "Sức khỏe & an toàn",
      "Travel & transport": "Du lịch & phương tiện đi lại",
      "Places & directions": "Địa điểm & phương hướng",
      "Shopping & money": "Mua sắm & tiền bạc",
      "Work & technology": "Công việc & công nghệ",
      "Learning & leisure": "Học tập & giải trí",
      "Nature & weather": "Thiên nhiên & thời tiết",
      "Animals": "Động vật",
      "Everyday actions": "Hoạt động hằng ngày",
      "Descriptions & colors": "Miêu tả & màu sắc",
      "Useful conversations": "Hội thoại hữu ích"
    },
    tl: {
      "Greetings & essentials": "Pagbati at mahahalagang salita",
      "People & family": "Mga tao at pamilya",
      "Numbers & quantities": "Mga numero at dami",
      "Time & calendar": "Oras at kalendaryo",
      "Food & cooking": "Pagkain at pagluluto",
      "Fruit, drinks & dining": "Prutas, inumin at kainan",
      "Home & everyday objects": "Bahay at pang-araw-araw na gamit",
      "Clothes & belongings": "Damit at mga gamit",
      "Body & feelings": "Katawan at damdamin",
      "Health & safety": "Kalusugan at kaligtasan",
      "Travel & transport": "Paglalakbay at transportasyon",
      "Places & directions": "Mga lugar at direksyon",
      "Shopping & money": "Pamimili at pera",
      "Work & technology": "Trabaho at teknolohiya",
      "Learning & leisure": "Pag-aaral at libangan",
      "Nature & weather": "Kalikasan at panahon",
      "Animals": "Mga hayop",
      "Everyday actions": "Pang-araw-araw na gawain",
      "Descriptions & colors": "Paglalarawan at mga kulay",
      "Useful conversations": "Mga kapaki-pakinabang na usapan"
    }
  };
  const endonyms = { vi: "Tiếng Việt", tl: "Tagalog" };
  const voicePreferences = {
    vi: { exact: "vi-vn", prefixes: ["vi"] },
    tl: { exact: "fil-ph", prefixes: ["fil", "tl"] },
    en: { exact: "en-us", prefixes: ["en"] }
  };
  const decks = globalThis.FLASHCARD_DECKS;
  const languageToggle = document.getElementById("ui-language");
  const studyLanguageSelect = document.getElementById("study-language");
  const topicSelect = document.getElementById("topic");
  const direction = document.getElementById("direction");
  const card = document.getElementById("card");
  const front = document.getElementById("front");
  const back = document.getElementById("back");
  const frontText = document.getElementById("front-text");
  const backText = document.getElementById("back-text");
  const progress = document.getElementById("progress");
  const announcement = document.getElementById("announcement");
  const listen = document.getElementById("listen");
  const speechNote = document.getElementById("speech-note");
  const synthesis = globalThis.speechSynthesis;
  const speechSupported = Boolean(synthesis && globalThis.SpeechSynthesisUtterance);
  let studyLanguage = decks[studyLanguageSelect.value] ? studyLanguageSelect.value : "vi";
  let locale = "en";
  let playback = null;
  let speechFailed = false;
  let cloudSpeech = false;
  let topics = [];
  let allCards = [];
  let deck = [];
  let index = 0;
  let flipped = false;

  function text(key, values = {}) {
    return messages[locale][key].replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
  }

  function languageCode(side) {
    return side === "en" ? "en" : studyLanguage;
  }

  function otherSide(side) {
    return side === "en" ? "target" : "en";
  }

  function topicName(name) {
    return translatedTopicNames[locale]?.[name] ?? name;
  }

  function filterDeck() {
    deck = topicSelect.value === "all"
      ? [...allCards]
      : allCards.filter(item => item.topic === topics[Number(topicSelect.value)].name);
    index = 0;
  }

  function loadDeck() {
    topics = decks[studyLanguage];
    allCards = topics.flatMap(topic =>
      topic.cards.map(([target, en]) => ({ target, en, topic: topic.name }))
    );
    const selectedTopic = topicSelect.value;
    while (topicSelect.options.length > 1) topicSelect.remove(1);
    topics.forEach((topic, topicIndex) => {
      topicSelect.add(new Option(`${topicName(topic.name)} (${topic.cards.length})`, String(topicIndex)));
    });
    topicSelect.value = topics[Number(selectedTopic)] ? selectedTopic : "all";
    filterDeck();
  }

  function updateCardLabels() {
    const names = messages[locale].names;
    const first = direction.value;
    document.getElementById("front-language").textContent = names[languageCode(first)];
    document.getElementById("back-language").textContent = names[languageCode(otherSide(first))];
    document.getElementById("topic-name").textContent = topicName(deck[index].topic);
  }

  function applyLocale() {
    const names = messages[locale].names;
    const inlineNames = messages[locale].inlineNames;
    document.documentElement.lang = locale;
    document.title = text("title", { target: inlineNames[studyLanguage], en: inlineNames.en });
    document.querySelectorAll("[data-i18n]").forEach(element => {
      element.textContent = messages[locale][element.dataset.i18n];
    });
    document.querySelectorAll("[data-i18n-aria-label]").forEach(element => {
      element.setAttribute("aria-label", messages[locale][element.dataset.i18nAriaLabel]);
    });
    document.getElementById("eyebrow").textContent = text("eyebrow", { target: names[studyLanguage], en: names.en });
    document.getElementById("direction-target").textContent = names[studyLanguage];
    document.getElementById("direction-en").textContent = names.en;
    topics.forEach((topic, topicIndex) => {
      topicSelect.options[topicIndex + 1].textContent = `${topicName(topic.name)} (${topic.cards.length})`;
    });
    languageToggle.textContent = locale === "en" ? endonyms[studyLanguage] : "English";
    languageToggle.lang = locale === "en" ? studyLanguage : "en";
    languageToggle.setAttribute("aria-label", text("switchLabel", { target: names[studyLanguage] }));
    announcement.textContent = "";
    updateCardLabels();
    updateSpeechControls();
  }

  function visibleSide() {
    return flipped ? otherSide(direction.value) : direction.value;
  }

  function speechVoice() {
    if (!speechSupported) return null;
    const { exact, prefixes } = voicePreferences[languageCode(visibleSide())];
    const voices = synthesis.getVoices();
    const normalized = voice => voice.lang.toLowerCase().replaceAll("_", "-");
    return voices.find(voice => normalized(voice) === exact)
      || voices.find(voice => prefixes.includes(normalized(voice).split("-")[0]));
  }

  function updateSpeechControls() {
    const language = languageCode(visibleSide());
    const inlineName = messages[locale].inlineNames[language];
    listen.textContent = text(playback ? "stopSpeech" : "listen");
    listen.setAttribute("aria-label", `${listen.textContent} (${messages[locale].names[language]})`);
    listen.disabled = !playback && !cloudSpeech && !speechVoice();
    let note;
    if (cloudSpeech) note = speechFailed ? text("cloudError") : language === "vi"
      ? text("cloudAccentNote") : text("cloudNote", { language: inlineName });
    else if (!speechSupported) note = text("speechUnsupported");
    else if (!speechVoice()) note = text("missingVoice", { language: inlineName });
    else if (speechFailed) note = text("speechError");
    else if (language === "vi") note = text("accentNote");
    else note = text("voiceNote", { language: inlineName });
    speechNote.textContent = note;
  }

  function stopSpeech() {
    if (playback) {
      const current = playback;
      playback = null;
      current.stop();
    }
    speechFailed = false;
  }

  function finishPlayback(current, failed) {
    if (playback !== current) return;
    playback = null;
    speechFailed = failed;
    updateSpeechControls();
  }

  function startPlayback(current) {
    speechFailed = false;
    playback = current;
    updateSpeechControls();
  }

  function playDeviceVoice(phrase, voice) {
    const current = { stop: () => synthesis.cancel() };
    const spoken = new SpeechSynthesisUtterance(phrase);
    spoken.voice = voice;
    spoken.lang = voice.lang;
    spoken.onend = () => finishPlayback(current, false);
    spoken.onerror = () => finishPlayback(current, true);
    startPlayback(current);
    synthesis.speak(spoken);
  }

  function playCloudVoice(phrase, language) {
    const audio = new Audio(`api/tts?${new URLSearchParams({ lang: language, text: phrase })}`);
    const current = { stop: () => audio.pause() };
    audio.onended = () => finishPlayback(current, false);
    audio.onerror = () => finishPlayback(current, true);
    startPlayback(current);
    audio.play().catch(() => finishPlayback(current, true));
  }

  // When served by server.js, use its cached Google Cloud voices instead of device voices.
  function detectCloudSpeech() {
    if (typeof globalThis.fetch !== "function" || typeof globalThis.Audio !== "function" ||
        !/^https?:$/.test(globalThis.location?.protocol ?? "")) return;
    fetch("api/tts/status", { cache: "no-store" })
      .then(response => response.ok ? response.json() : null)
      .then(status => {
        cloudSpeech = Boolean(status?.enabled);
        updateSpeechControls();
      })
      .catch(() => {});
  }

  listen.addEventListener("click", () => {
    if (playback) {
      stopSpeech();
      updateSpeechControls();
      return;
    }
    const phrase = deck[index][visibleSide()];
    if (cloudSpeech) {
      playCloudVoice(phrase, languageCode(visibleSide()));
      return;
    }
    const voice = speechVoice();
    if (!voice) {
      updateSpeechControls();
      return;
    }
    playDeviceVoice(phrase, voice);
  });
  if (speechSupported) synthesis.addEventListener("voiceschanged", updateSpeechControls);
  globalThis.addEventListener("pagehide", () => {
    stopSpeech();
    updateSpeechControls();
  });

  function setFlipped(value) {
    stopSpeech();
    flipped = value;
    card.classList.toggle("is-flipped", flipped);
    card.setAttribute("aria-pressed", String(flipped));
    front.setAttribute("aria-hidden", String(flipped));
    back.setAttribute("aria-hidden", String(!flipped));
    front.inert = flipped;
    back.inert = !flipped;
    updateSpeechControls();
  }

  function render() {
    const current = deck[index];
    const first = direction.value;
    const second = otherSide(first);
    setFlipped(false);
    frontText.textContent = current[first];
    backText.textContent = current[second];
    frontText.lang = languageCode(first);
    backText.lang = languageCode(second);
    updateCardLabels();
    document.getElementById("position").textContent = `${index + 1} / ${deck.length}`;
    progress.max = deck.length;
    progress.value = index + 1;
  }

  function move(delta) {
    index = (index + delta + deck.length) % deck.length;
    render();
  }

  card.addEventListener("click", () => setFlipped(!flipped));
  languageToggle.addEventListener("click", () => {
    locale = locale === "en" ? studyLanguage : "en";
    applyLocale();
  });
  studyLanguageSelect.addEventListener("change", () => {
    studyLanguage = studyLanguageSelect.value;
    if (locale !== "en") locale = studyLanguage;
    stopSpeech();
    loadDeck();
    applyLocale();
    render();
  });
  document.getElementById("previous").addEventListener("click", () => move(-1));
  document.getElementById("next").addEventListener("click", () => move(1));
  direction.addEventListener("change", render);
  topicSelect.addEventListener("change", () => {
    filterDeck();
    render();
  });
  document.getElementById("shuffle").addEventListener("click", () => {
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    index = 0;
    render();
    announcement.textContent = "";
    requestAnimationFrame(() => {
      announcement.textContent = text("shuffled", { count: deck.length });
    });
  });
  document.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey ||
        event.target.closest("select, input, textarea, [contenteditable]")) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      move(event.key === "ArrowRight" ? 1 : -1);
    } else if (event.code === "Space" && (event.target === document.body || event.target === document.documentElement)) {
      event.preventDefault();
      setFlipped(!flipped);
    }
  });
  loadDeck();
  applyLocale();
  render();
  detectCloudSpeech();
})();
