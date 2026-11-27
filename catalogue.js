const games = [
  {"id": "dont-touch-the-carpet", "title": "Don’t Touch the Carpet", "category": "Platforming", "description": "Leap between sets in a retro TV studio. Touch the carpet and the hoovers wake up.", "mark": "▧", "image": "./art/carpet-gameplay.jpg", "ready": true},
  {"id": "skybreak", "title": "Skybreak", "category": "Platforming", "description": "Climb a mountain of real footholds and rehearse gift effects on any of 50 routes.", "mark": "▲", "image": "./art/skybreak-gameplay.jpg", "ready": true},
  {"id": "catch-the-float", "title": "Catch the Float", "category": "Driving & flying", "description": "Board a runaway parade float and duck under the railway bridge.", "mark": "↝", "image": "./art/catch-the-float.webp"},
  {"id": "wrong-floor", "title": "Wrong Floor", "category": "Platforming", "description": "Race a moving lift to deliver parcels and catch a rail if you miss.", "mark": "↕", "image": "./art/wrong-floor.webp"},
  {"id": "orbit-janitor", "title": "Orbit Janitor", "category": "Physics", "description": "Use suit thrusters and tethers to clear orbital stations.", "mark": "◉", "image": "./art/orbit-janitor.webp"},
  {"id": "house-move-from-hell", "title": "House Move from Hell", "category": "Physics", "description": "Carry furniture through tight rooms, stairwells and balconies.", "mark": "◧", "image": "./art/house-move-from-hell.webp"},
  {"id": "flood-shift", "title": "Flood Shift", "category": "Puzzle & adventure", "description": "Swim, climb and control the water in a 3D pumping station.", "mark": "≈", "image": "./art/flood-shift.webp"},
  {"id": "goose-in-the-engine-room", "title": "Goose in the Engine Room", "category": "Physics", "description": "Drag hoses through a tilting engine room as a very busy goose.", "mark": "↬", "image": "./art/goose-in-the-engine-room.webp"},
  {"id": "the-star-before-dawn", "title": "The Star Before Dawn", "category": "Platforming", "description": "Race across presents, swing into the Christmas tree and reach the star before dawn.", "mark": "✦", "image": "./art/the-star-before-dawn.webp"},
  {"id": "high-voltage", "title": "High Voltage", "category": "Platforming", "description": "Clip in, swing across pylons, and repair a collapsing span.", "mark": "↗", "image": "./art/high-voltage.webp"},
  {"id": "air-freight", "title": "Air Freight", "category": "Driving & flying", "description": "Fly a cargo helicopter and winch loads onto 50 delivery pads.", "mark": "↑", "image": "./art/air-freight.webp"},
  {"id": "the-floor-is-soup", "title": "The Floor Is Soup", "category": "Platforming", "description": "Climb above rising soup and reach the giant crouton.", "mark": "≈", "image": ""},
  {"id": "loose-moose", "title": "Loose Moose", "category": "Driving & flying", "description": "Steer a moose through a hotel before it destroys the buffet.", "mark": "↪", "image": ""},
  {"id": "the-last-gondola", "title": "The Last Gondola", "category": "Physics", "description": "Balance a swinging cabin and catch the station ring before it passes.", "mark": "◇", "image": ""},
  {"id": "marble-works", "title": "Marble Works", "category": "Physics", "description": "Race a marble through a giant machine and reach the last diverter.", "mark": "●", "image": "./art/marble-works.webp"},
  {"id": "the-fridge-has-legs", "title": "The Fridge Has Legs", "category": "Physics", "description": "Hang onto a walking fridge and reach the handle before the door kicks shut.", "mark": "▤", "image": "./art/the-fridge-has-legs.webp"},
  {"id": "twenty-pigeons", "title": "Twenty Pigeons in a Trench Coat", "category": "Physics", "description": "Keep a stack of pigeons upright while sneaking through a restaurant.", "mark": "≋", "image": "./art/twenty-pigeons.webp"},
  {"id": "moon-tow", "title": "Moon Tow", "category": "Driving & flying", "description": "Drive a tow truck with the moon on its winch.", "mark": "☾", "image": "./art/moon-tow.webp"},
  {"id": "sneeze-courier", "title": "Sneeze Courier", "category": "Platforming", "description": "Sneeze across the city and deliver fragile parcels intact.", "mark": "↝", "image": "./art/sneeze-courier.webp"},
  {"id": "outrun-your-own-shadow", "title": "Outrun Your Own Shadow", "category": "Puzzle & adventure", "description": "Move streetlamps to escape your pursuing shadow across the rooftops.", "mark": "◐", "image": "./art/outrun-your-own-shadow.webp"},
  {"id": "laundromat-black-hole", "title": "Laundromat Black Hole", "category": "Physics", "description": "Cross furniture orbiting inside a washing machine to recover a sock.", "mark": "◎", "image": "./art/laundromat-black-hole.webp"},
  {"id": "your-boss-is-a-balloon", "title": "Your Boss Is a Balloon", "category": "Physics", "description": "Escort an inflatable boss through awkward corridors and high winds.", "mark": "○", "image": "./art/your-boss-is-a-balloon.webp"},
  {"id": "frog-court", "title": "Frog Court", "category": "Puzzle & adventure", "description": "Swing and catch drifting evidence in a flooded courtroom.", "mark": "◇", "image": "./art/frog-court.webp"},
];

const categories = ["All games", "Platforming", "Physics", "Driving & flying", "Puzzle & adventure"];
const rehearsalNotes = {
  "dont-touch-the-carpet": "Map a gift to start the reset countdown, save a run or hide the vintage hoover.",
  "catch-the-float": "The Gift lab lets you rehearse effects at the moment they matter, from boarding the float to riding it under an arch.",
  skybreak: "Jump straight to a route from the Gift lab and rehearse an interaction before you go LIVE.",
  "wrong-floor": "Select a delivery and test its mapped effects in a separate gift drill before the real run.",
  "orbit-janitor": "Rehearse an effect on its own mission or send a simulated gift receipt to check your mapping.",
  "house-move-from-hell": "The Gift lab lets you search effects across all jobs and jump to the right move to test one.",
  "flood-shift": "Rehearse an effect in the pumping station it belongs to and simulate a receipt without connecting to LIVE.",
  "goose-in-the-engine-room": "Rehearse a recipe in a separate run. Some effects arm when the goose enters a specific section.",
  "the-star-before-dawn": "Try effects in a separate run, then return to your campaign where you left off.",
};
const filters = document.querySelector("#catalogue-filters");
const search = document.querySelector("#catalogue-search");
const featured = document.querySelector("#featured-games");
const grid = document.querySelector("#catalogue-grid");
const count = document.querySelector("#catalogue-count");
const dialog = document.querySelector("#game-dialog");
const normal = value => value.toLowerCase().normalize("NFKD").replace(/[’']/g, "");
let category = categories[0];
let previousFocus;

function create(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function artFor(game, className) {
  const art = create("span", className);
  const showMark = () => {
    art.classList.add("game-card__art--text");
    art.dataset.tone = categories.indexOf(game.category);
    art.replaceChildren(create("span", "game-card__mark", game.mark));
  };
  if (game.image) {
    const image = create("img");
    image.alt = "";
    image.loading = className === "game-card__art" ? "lazy" : "eager";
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

function showGame(game, trigger) {
  if (!game.ready || !dialog || dialog.open) return;
  previousFocus = trigger;
  const close = create("button", "game-dialog__close", "×");
  close.type = "button";
  close.setAttribute("aria-label", "Close game details");
  close.addEventListener("click", () => dialog.close());

  const top = create("div", "game-dialog__media");
  top.append(artFor(game, "game-dialog__art"), close);
  const body = create("div", "game-dialog__body");
  const title = create("h2", "game-dialog__title", game.title);
  title.id = "game-dialog-title";
  const link = create("a", "button button--primary game-dialog__link", "See launcher downloads");
  link.href = "#downloads";
  link.addEventListener("click", () => {
    previousFocus = null;
    dialog.close();
  });
  body.append(create("p", "game-dialog__category", game.category), title,
    create("p", "game-dialog__description", game.description),
    create("p", "game-dialog__rehearsal", rehearsalNotes[game.id] ??
      "In the launcher, use this game’s gift controls to choose audience actions and rehearse them before streaming."), link);
  dialog.replaceChildren(top, body);
  dialog.showModal();
  close.focus();
}

function cardFor(game) {
  const card = game.ready
    ? create("button", "game-card game-card--ready")
    : create("article", "game-card game-card--development");
  card.dataset.category = normal(game.category).replace(/ & | /g, "-");
  const body = create("span", "game-card__body");
  const title = create("span", "game-card__title", game.title);
  title.id = "game-title-" + game.id;
  const description = create("span", "game-card__description", game.description);
  description.id = "game-description-" + game.id;
  card.setAttribute("aria-labelledby", title.id);
  card.setAttribute("aria-describedby", description.id);
  body.append(create("span", "game-card__category", game.ready ? game.category : "In development"), title, description);
  card.append(artFor(game, "game-card__art"), body);
  if (game.ready) {
    card.type = "button";
    const arrow = create("span", "game-card__arrow", "↗");
    arrow.setAttribute("aria-hidden", "true");
    body.append(arrow);
    card.addEventListener("click", () => showGame(game, card));
  }
  return card;
}

function render() {
  const terms = normal(search?.value ?? "").trim().split(/\s+/).filter(Boolean);
  const matches = games.filter(game =>
    !game.ready && (category === categories[0] || category === game.category) &&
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

if (featured) featured.replaceChildren(...games.filter(game => game.ready).map(cardFor));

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
  if (window.location.hash === "#games")
    requestAnimationFrame(() => document.getElementById("games")?.scrollIntoView({ behavior: "instant" }));
}, { once: true });

if (dialog) {
  dialog.addEventListener("close", () => {
    if (previousFocus?.isConnected) previousFocus.focus();
    previousFocus = null;
  });

  for (const trigger of document.querySelectorAll("[data-game]")) {
    const game = games.find(item => item.id === trigger.dataset.game);
    if (game) trigger.addEventListener("click", event => {
      event.preventDefault();
      showGame(game, trigger);
    });
  }
}
