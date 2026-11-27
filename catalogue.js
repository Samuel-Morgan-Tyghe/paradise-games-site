const games = JSON.parse(document.querySelector("#development-games").textContent);
const categories = ["All games", "Platforming", "Physics", "Driving & flying", "Puzzle & adventure"];
const filters = document.querySelector("#catalogue-filters");
const search = document.querySelector("#catalogue-search");
const featured = new Map(Array.from(document.querySelectorAll("#featured-games [data-game]"),
  card => [card.id, card]));
const grid = document.querySelector("#catalogue-grid");
const count = document.querySelector("#catalogue-count");
const dialog = document.querySelector("#game-dialog");
const normal = value => value.toLowerCase().normalize("NFKD").replace(/[’']/g, "");
let category = categories[0];
let previousFocus;
let shownGame;

function create(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function artFor(game) {
  const art = create("span", "game-card__art");
  const showMark = () => {
    art.classList.add("game-card__art--text");
    art.dataset.tone = categories.indexOf(game.category);
    art.replaceChildren(create("span", "game-card__mark", game.mark));
  };
  if (game.image) {
    const image = create("img");
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", showMark, { once: true });
    art.append(image);
    image.src = game.image;
  } else {
    showMark();
  }
  art.setAttribute("aria-hidden", "true");
  return art;
}

function returnToCatalogue() {
  // Only a details entry created by this page is known to have a catalogue entry behind it.
  if (history.state?.paradiseGameDetails === shownGame) {
    history.back();
  } else {
    history.replaceState(null, "", "#games");
    showGameFromLocation();
    document.querySelector("#games").scrollIntoView();
  }
}

function showGameFromLocation() {
  const gameId = window.location.hash.slice(1);
  const card = featured.get(gameId);
  if (!card) {
    if (dialog.open) dialog.close();
    if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    previousFocus = null;
    shownGame = null;
    return;
  }
  if (dialog.open && shownGame === gameId) return;
  shownGame = gameId;
  previousFocus ??= card;
  const close = create("button", "game-dialog__close", "×");
  close.type = "button";
  close.setAttribute("aria-label", "Close game details");
  close.addEventListener("click", returnToCatalogue);

  const top = create("div", "game-dialog__media");
  const artwork = card.querySelector("img") ?? card.querySelector(".game-card__art");
  top.append(artwork.cloneNode(true), close);
  const body = create("div", "game-dialog__body");
  const cardText = selector => card.querySelector(selector).textContent;
  const title = create("h2", "game-dialog__title", cardText(".game-card__title"));
  title.id = "game-dialog-title";
  const installer = card.dataset.windowsInstallerUrl;
  const link = create("a", "button button--primary game-dialog__link",
    installer ? "Download for Windows" : "See launcher downloads");
  link.href = installer || "#downloads";
  link.addEventListener("click", event => {
    if (!installer && normalClick(event)) {
      previousFocus = null;
      dialog.close();
    }
  });
  body.append(create("p", "game-dialog__category", cardText(".game-card__category")), title,
    create("p", "game-dialog__description", cardText("#game-description-" + gameId)));
  if (card.dataset.rehearsal) body.append(create("p", "game-dialog__rehearsal", card.dataset.rehearsal));
  body.append(create("p", "game-dialog__availability", cardText(".game-card__availability")), link);
  dialog.replaceChildren(top, body);
  if (!dialog.open) dialog.showModal();
  close.focus();
}

function normalClick(event) {
  return !event.defaultPrevented && event.button === 0 && !event.altKey &&
    !event.ctrlKey && !event.metaKey && !event.shiftKey;
}

function cardFor(game) {
  const card = create("article", "game-card game-card--development");
  card.id = game.id;
  card.dataset.category = normal(game.category).replace(/ & | /g, "-");
  const body = create("span", "game-card__body");
  const title = create("span", "game-card__title", game.title);
  title.id = "game-title-" + game.id;
  const description = create("span", "game-card__description", game.description);
  description.id = "game-description-" + game.id;
  card.setAttribute("aria-labelledby", title.id);
  card.setAttribute("aria-describedby", description.id);
  body.append(create("span", "game-card__category", "In development"), title, description);
  card.append(artFor(game), body);
  return card;
}

function render() {
  const terms = normal(search?.value ?? "").trim().split(/\s+/).filter(Boolean);
  const matches = games.filter(game =>
    (category === categories[0] || category === game.category) &&
    terms.every(term => normal(game.title + " " + game.category + " " + game.description).includes(term)));
  count.textContent = matches.length === 1 ? "1 game" : matches.length + " games";
  if (matches.length) {
    grid.replaceChildren(...matches.map(cardFor));
    return;
  }

  const empty = create("div", "catalogue-empty");
  empty.append(create("h3", "catalogue-empty__title", "No games match"));
  const reset = create("button", "button catalogue-empty__reset", "Clear filters");
  reset.type = "button";
  reset.addEventListener("click", () => {
    search.value = "";
    setCategory(categories[0]);
    search.focus();
  });
  empty.append(reset);
  grid.replaceChildren(empty);
}

function setCategory(chosen) {
  category = chosen;
  for (const button of filters.children) {
    button.setAttribute("aria-pressed", String(button.textContent === chosen));
  }
  render();
}

if (filters && search && grid && count) {
  const buttons = categories.map(name => {
    const button = create("button", "catalogue-filter", name);
    button.type = "button";
    button.addEventListener("click", () => setCategory(name));
    return button;
  });
  filters.replaceChildren(...buttons);
  search.addEventListener("input", render);
  setCategory(categories[0]);
}

// Re-align direct catalogue links after the card grid has expanded.
window.addEventListener("load", () => {
  const id = window.location.hash.slice(1);
  if (id === "games" || games.some(game => game.id === id))
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "instant" }));
}, { once: true });

if (typeof dialog?.showModal === "function") {
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    returnToCatalogue();
  });

  for (const trigger of document.querySelectorAll("[data-game]")) {
    const gameId = trigger.dataset.game;
    if (featured.has(gameId)) trigger.addEventListener("click", event => {
      if (!normalClick(event)) return;
      event.preventDefault();
      previousFocus = trigger;
      history.pushState({ paradiseGameDetails: gameId }, "", trigger.hash);
      showGameFromLocation();
    });
  }
  window.addEventListener("hashchange", showGameFromLocation);
  showGameFromLocation();
}
