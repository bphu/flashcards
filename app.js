(() => {
  "use strict";
  const topics = globalThis.FLASHCARD_TOPICS;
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
    document.getElementById("front-language").textContent = first === "vi" ? "Vietnamese" : "English";
    document.getElementById("back-language").textContent = second === "vi" ? "Vietnamese" : "English";
    document.getElementById("topic-name").textContent = current.topic;
    document.getElementById("position").textContent = `${index + 1} / ${deck.length}`;
    progress.max = deck.length;
    progress.value = index + 1;
  }

  function move(delta) {
    index = (index + delta + deck.length) % deck.length;
    render();
  }

  card.addEventListener("click", () => setFlipped(!flipped));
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
    requestAnimationFrame(() => { announcement.textContent = `${deck.length} cards shuffled.`; });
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
  render();
})();
