(() => {
  "use strict";
  const messages = {
    en: {
      title: "Little by little | Vietnamese flashcards",
      headerNote: "A little practice. A whole new language.",
      eyebrow: "VIETNAMESE & ENGLISH",
      headingFirst: "Small cards.",
      headingSecond: "Big conversations.",
      subtitle: "Make room for a few new words. Tap a card to discover the other side.",
      collection: "1,000 words & everyday phrases · 20 topics",
      studyLabel: "Flashcard practice",
      topicLabel: "TOPIC",
      allTopics: "All topics",
      directionLabel: "SHOW FIRST",
      vi: "Vietnamese",
      en: "English",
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
      switchLabel: "Switch page language to Vietnamese",
      shuffled: "{count} cards shuffled."
    },
    vi: {
      title: "Little by little | Thẻ học tiếng Việt – tiếng Anh",
      headerNote: "Luyện tập mỗi ngày. Khám phá một ngôn ngữ mới.",
      eyebrow: "TIẾNG VIỆT & TIẾNG ANH",
      headingFirst: "Thẻ học nhỏ.",
      headingSecond: "Kết nối lớn.",
      subtitle: "Học thêm vài từ mới mỗi ngày. Chạm vào thẻ để xem mặt còn lại.",
      collection: "1.000 từ & cụm từ thông dụng · 20 chủ đề",
      studyLabel: "Luyện tập với thẻ học",
      topicLabel: "CHỦ ĐỀ",
      allTopics: "Tất cả chủ đề",
      directionLabel: "HIỂN THỊ TRƯỚC",
      vi: "Tiếng Việt",
      en: "Tiếng Anh",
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
      shuffled: "Đã xáo trộn {count} thẻ."
    }
  };
  const vietnameseTopicNames = {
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
  };
  let locale = "en";
  const topics = globalThis.FLASHCARD_TOPICS;
  const languageToggle = document.getElementById("ui-language");
  const topicSelect = document.getElementById("topic");
  const direction = document.getElementById("direction");
  const card = document.getElementById("card");
  const front = document.getElementById("front");
  const back = document.getElementById("back");
  const frontText = document.getElementById("front-text");
  const backText = document.getElementById("back-text");
  const progress = document.getElementById("progress");
  const announcement = document.getElementById("announcement");
  const allCards = topics.flatMap(topic =>
    topic.cards.map(([vi, en]) => ({ vi, en, topic: topic.name }))
  );
  let deck = [...allCards];
  let index = 0;
  let flipped = false;

  topics.forEach((topic, topicIndex) => {
    topicSelect.add(new Option(`${topic.name} (${topic.cards.length})`, String(topicIndex)));
  });

  function topicName(name) {
    return locale === "vi" ? vietnameseTopicNames[name] : name;
  }

  function updateCardLabels() {
    const first = direction.value;
    document.getElementById("front-language").textContent = messages[locale][first];
    document.getElementById("back-language").textContent = messages[locale][first === "vi" ? "en" : "vi"];
    document.getElementById("topic-name").textContent = topicName(deck[index].topic);
  }

  function applyLocale() {
    document.documentElement.lang = locale;
    document.title = messages[locale].title;
    document.querySelectorAll("[data-i18n]").forEach(element => {
      element.textContent = messages[locale][element.dataset.i18n];
    });
    document.querySelectorAll("[data-i18n-aria-label]").forEach(element => {
      element.setAttribute("aria-label", messages[locale][element.dataset.i18nAriaLabel]);
    });
    topics.forEach((topic, topicIndex) => {
      topicSelect.options[topicIndex + 1].textContent = `${topicName(topic.name)} (${topic.cards.length})`;
    });
    languageToggle.textContent = locale === "en" ? "Tiếng Việt" : "English";
    languageToggle.lang = locale === "en" ? "vi" : "en";
    languageToggle.setAttribute("aria-label", messages[locale].switchLabel);
    announcement.textContent = "";
    updateCardLabels();
  }

  function setFlipped(value) {
    flipped = value;
    card.classList.toggle("is-flipped", flipped);
    card.setAttribute("aria-pressed", String(flipped));
    front.setAttribute("aria-hidden", String(flipped));
    back.setAttribute("aria-hidden", String(!flipped));
    front.inert = flipped;
    back.inert = !flipped;
  }

  function render() {
    const current = deck[index];
    const first = direction.value;
    const second = first === "vi" ? "en" : "vi";
    setFlipped(false);
    frontText.textContent = current[first];
    backText.textContent = current[second];
    frontText.lang = first;
    backText.lang = second;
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
    locale = locale === "en" ? "vi" : "en";
    applyLocale();
  });
  document.getElementById("previous").addEventListener("click", () => move(-1));
  document.getElementById("next").addEventListener("click", () => move(1));
  direction.addEventListener("change", render);
  topicSelect.addEventListener("change", () => {
    deck = topicSelect.value === "all"
      ? [...allCards]
      : allCards.filter(item => item.topic === topics[Number(topicSelect.value)].name);
    index = 0;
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
      announcement.textContent = messages[locale].shuffled.replace("{count}", deck.length);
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
  applyLocale();
  render();
})();
