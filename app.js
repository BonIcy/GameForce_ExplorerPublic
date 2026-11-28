const RAWG_API = "https://api.rawg.io/api";
const PAGE_SIZE = 12;
const STORAGE_KEY = "gameforce.savedGames";
const SAVED_DATA_KEY = "gameforce.savedGameData";
const API_KEY_STORAGE = "gameforce.rawgKey";

const demoGames = [
  { id: "minecraft", name: "Minecraft", released: "2011-11-18", rating: 4.4, genres: ["Sandbox", "Aventura"], background_image: "img/Minecraftcarrusel.webp", description: "Explora mundos infinitos y construye todo lo que puedas imaginar, desde una sencilla casa hasta un enorme castillo." },
  { id: "valorant", name: "VALORANT", released: "2020-06-02", rating: 4.3, genres: ["Acción", "Disparos"], background_image: "img/valorantCarrusel.png", description: "Un shooter táctico en el que personajes con habilidades únicas se enfrentan ronda tras ronda." },
  { id: "roblox", name: "Roblox", released: "2006-09-01", rating: 4.1, genres: ["Aventura", "Multijugador"], background_image: "img/robloxCarrusel.png", description: "Una plataforma llena de experiencias creadas por jugadores: juega, explora y crea tus propios mundos." },
  { id: "isaac", name: "The Binding of Isaac: Rebirth", released: "2014-11-04", rating: 4.4, genres: ["Acción", "Roguelike"], background_image: "img/IsaacCarrusel.jpg", description: "Un roguelike de acción con habitaciones, objetos y desafíos que cambian en cada partida." },
  { id: "terraria", name: "Terraria", released: "2011-05-16", rating: 4.5, genres: ["Aventura", "Sandbox"], background_image: "img/TerrariaCarrusel.jpg", description: "Excava, combate, explora y construye en un mundo 2D lleno de secretos." },
  { id: "league", name: "League of Legends", released: "2009-10-27", rating: 4.0, genres: ["Estrategia", "Multijugador"], background_image: "img/lol.jpg", description: "Forma equipo, domina a tu campeón y busca la victoria en un campo de batalla competitivo." },
  { id: "sims", name: "The Sims 4", released: "2014-09-02", rating: 3.9, genres: ["Simulación", "Casual"], background_image: "img/sims4.webp", description: "Crea personajes, construye hogares y cuenta historias a tu manera." },
  { id: "fall-guys", name: "Fall Guys", released: "2020-08-04", rating: 3.8, genres: ["Casual", "Multijugador"], background_image: "img/fallguys.jpg", description: "Compite en rondas caóticas llenas de obstáculos hasta ser el último en pie." },
  { id: "left-4-dead-2", name: "Left 4 Dead 2", released: "2009-11-17", rating: 4.1, genres: ["Acción", "Cooperativo"], background_image: "img/lfdead2.jpeg", description: "Sobrevive a una campaña cooperativa de acción en un mundo invadido por infectados." },
  { id: "apex", name: "Apex Legends", released: "2019-02-04", rating: 4.2, genres: ["Acción", "Disparos"], background_image: "img/apex.webp", description: "Elige una leyenda, forma un escuadrón y compite en un battle royale de ritmo rápido." },
  { id: "hogwarts", name: "Hogwarts Legacy", released: "2023-02-10", rating: 4.3, genres: ["RPG", "Aventura"], background_image: "img/hogwarts.jpeg", description: "Explora un mundo mágico ambientado en el universo de Hogwarts y descubre tu propio camino." },
  { id: "rocket-league", name: "Rocket League", released: "2015-07-07", rating: 4.0, genres: ["Deportes", "Multijugador"], background_image: "img/rocket.jpeg", description: "Fútbol arcade, coches propulsados y goles imposibles en partidos llenos de energía." },
  { id: "ark", name: "ARK: Survival Evolved", released: "2017-08-29", rating: 3.8, genres: ["Aventura", "Supervivencia"], background_image: "img/Ark.jpg", description: "Sobrevive en una isla misteriosa, reúne recursos y encuentra criaturas prehistóricas." },
  { id: "call-of-duty", name: "Call of Duty", released: "2003-10-29", rating: 3.9, genres: ["Acción", "Disparos"], background_image: "img/callofDuty.jpg", description: "Una serie de acción y combate que incluye campañas y modos competitivos." },
  { id: "gta-v", name: "Grand Theft Auto V", released: "2013-09-17", rating: 4.5, genres: ["Acción", "Aventura"], background_image: "img/gtaV.jpg", description: "Explora una ciudad abierta y sigue las historias entrelazadas de tres protagonistas." },
  { id: "among-us", name: "Among Us", released: "2018-06-15", rating: 3.7, genres: ["Casual", "Multijugador"], background_image: "img/amogus.jpeg", description: "Completa tareas en equipo, pero presta atención: alguien podría estar saboteando la misión." }
];

const state = {
  apiKey: sessionStorage.getItem(API_KEY_STORAGE) || "",
  games: [],
  genres: [],
  page: 1,
  hasNext: false,
  query: "",
  genre: "",
  ordering: "-rating",
  showSaved: false,
  savedIds: loadSavedIds(),
  savedGames: loadSavedGames(),
  loading: false,
  requestController: null
};

const elements = {
  grid: document.querySelector("#game-grid"),
  resultsLabel: document.querySelector("#results-label"),
  resultsCount: document.querySelector("#results-count"),
  notice: document.querySelector("#api-notice"),
  empty: document.querySelector("#empty-state"),
  error: document.querySelector("#error-state"),
  errorMessage: document.querySelector("#error-message"),
  retry: document.querySelector("#retry-button"),
  loadMore: document.querySelector("#load-more"),
  pageLabel: document.querySelector("#page-label"),
  search: document.querySelector("#search-input"),
  genre: document.querySelector("#genre-select"),
  sort: document.querySelector("#sort-select"),
  apiDialog: document.querySelector("#api-dialog"),
  apiForm: document.querySelector("#api-form"),
  apiKey: document.querySelector("#api-key-input"),
  apiError: document.querySelector("#api-dialog-error"),
  connectButtonText: document.querySelector("#connect-button-text"),
  disconnectButton: document.querySelector("#disconnect-api"),
  apiButtonLabel: document.querySelector("#api-button-label"),
  apiStatusDot: document.querySelector("#api-status-dot"),
  savedCount: document.querySelector("#saved-count"),
  detailDialog: document.querySelector("#detail-dialog"),
  detailContent: document.querySelector("#detail-content")
};

function loadSavedIds() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function loadSavedGames() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED_DATA_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter((game) => game && typeof game === "object") : [];
  } catch {
    return [];
  }
}

function saveSavedIds() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.savedIds));
  localStorage.setItem(SAVED_DATA_KEY, JSON.stringify(state.savedGames));
  elements.savedCount.textContent = String(state.savedIds.length);
}

function formatDate(date) {
  if (!date) return "Fecha por confirmar";
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "Fecha por confirmar";
  return new Intl.DateTimeFormat("es", { year: "numeric", month: "short" }).format(parsed);
}

function safeText(value, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function gameGenres(game) {
  if (!Array.isArray(game.genres)) return [];
  return game.genres.map((genre) => typeof genre === "string" ? genre : genre.name).filter(Boolean).slice(0, 3);
}

function gameHasGenre(game, selectedGenre) {
  if (!selectedGenre) return true;
  return Array.isArray(game.genres) && game.genres.some((genre) => {
    if (typeof genre === "string") return genre.toLocaleLowerCase("es") === selectedGenre.toLocaleLowerCase("es");
    return genre.slug === selectedGenre || genre.name?.toLocaleLowerCase("es") === selectedGenre.toLocaleLowerCase("es");
  });
}

function localGenreOptions() {
  return [...new Set(demoGames.flatMap((game) => game.genres))].sort((a, b) => a.localeCompare(b, "es"));
}

function populateGenres(genres) {
  const currentValue = elements.genre.value;
  elements.genre.replaceChildren(new Option("Todos", ""));
  genres.forEach((genre) => elements.genre.add(new Option(genre.name, genre.slug || genre.name)));
  if ([...elements.genre.options].some((option) => option.value === currentValue)) elements.genre.value = currentValue;
}

async function requestRawg(path, params = {}, apiKey = state.apiKey, signal) {
  const url = new URL(`${RAWG_API}/${path}`);
  url.search = new URLSearchParams({ key: apiKey, ...params }).toString();
  const response = await fetch(url, { signal });
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) throw new Error("RAWG rechazó la clave. Verifica que sea correcta y que tu cuenta pueda usar la API.");
    if (response.status === 429) throw new Error("RAWG recibió demasiadas solicitudes. Espera un momento y vuelve a intentarlo.");
    throw new Error(`RAWG respondió con un error (${response.status}). Intenta de nuevo más tarde.`);
  }
  return response.json();
}

function filterDemoGames() {
  const normalizedQuery = state.query.trim().toLocaleLowerCase("es");
  let games = demoGames.filter((game) => {
    const matchesText = !normalizedQuery || game.name.toLocaleLowerCase("es").includes(normalizedQuery);
    const matchesGenre = gameHasGenre(game, state.genre);
    const matchesSaved = !state.showSaved || state.savedIds.includes(String(game.id));
    return matchesText && matchesGenre && matchesSaved;
  });
  if (state.ordering === "name") games = games.sort((a, b) => a.name.localeCompare(b.name, "es"));
  if (state.ordering === "-released") games = games.sort((a, b) => new Date(b.released) - new Date(a.released));
  if (state.ordering === "-rating") games = games.sort((a, b) => b.rating - a.rating);
  return games;
}

async function loadGames({ append = false } = {}) {
  if (state.requestController) state.requestController.abort();
  const controller = new AbortController();
  state.requestController = controller;
  state.loading = true;
  elements.error.hidden = true;
  elements.empty.hidden = true;
  elements.loadMore.hidden = true;
  if (!append) showSkeletons();
  else elements.loadMore.textContent = "Cargando...";

  try {
    if (state.showSaved) {
      const normalizedQuery = state.query.trim().toLocaleLowerCase("es");
      state.games = state.savedGames.filter((game) => {
        const matchesText = !normalizedQuery || safeText(game.name).toLocaleLowerCase("es").includes(normalizedQuery);
        const matchesGenre = gameHasGenre(game, state.genre);
        return matchesText && matchesGenre;
      });
      if (state.ordering === "name") state.games.sort((a, b) => a.name.localeCompare(b.name, "es"));
      if (state.ordering === "-released") state.games.sort((a, b) => new Date(b.released) - new Date(a.released));
      if (state.ordering === "-rating") state.games.sort((a, b) => b.rating - a.rating);
      state.hasNext = false;
      elements.resultsLabel.childNodes[0].textContent = "Tus juegos guardados ";
      elements.pageLabel.textContent = "Tu colección personal";
      elements.notice.hidden = Boolean(state.apiKey);
    } else if (state.apiKey) {
      const params = { page_size: String(PAGE_SIZE), page: String(state.page), ordering: state.ordering };
      if (state.query.trim()) params.search = state.query.trim();
      if (state.genre) params.genres = state.genre;
      const result = await requestRawg("games", params, state.apiKey, controller.signal);
      if (controller.signal.aborted) return;
      const receivedGames = Array.isArray(result.results) ? result.results : [];
      state.games = append ? [...state.games, ...receivedGames] : receivedGames;
      state.hasNext = Boolean(result.next);
      elements.resultsLabel.childNodes[0].textContent = state.showSaved ? "Tus juegos guardados " : "Explora RAWG ";
      elements.pageLabel.textContent = state.showSaved ? "Tu colección personal" : `Página ${state.page} del catálogo`;
      elements.notice.hidden = true;
    } else {
      const filtered = filterDemoGames();
      const endIndex = state.page * PAGE_SIZE;
      state.games = filtered.slice(0, endIndex);
      state.hasNext = filtered.length > endIndex;
      elements.resultsLabel.childNodes[0].textContent = state.showSaved ? "Tus juegos guardados " : "Selección GameForce ";
      elements.pageLabel.textContent = state.showSaved ? "Tu colección personal" : "Una selección para empezar";
      elements.notice.hidden = false;
    }
    renderGames();
  } catch (error) {
    if (error.name === "AbortError") return;
    elements.grid.replaceChildren();
    elements.errorMessage.textContent = error.message || "No pudimos cargar los juegos. Revisa tu conexión e inténtalo otra vez.";
    elements.error.hidden = false;
    elements.pageLabel.textContent = "No se pudo completar la solicitud";
  } finally {
    if (!controller.signal.aborted) {
      state.loading = false;
      elements.loadMore.hidden = !state.hasNext || state.showSaved;
      elements.loadMore.innerHTML = 'Cargar más <span aria-hidden="true">&#8595;</span>';
    }
  }
}

function showSkeletons() {
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < 8; index += 1) {
    const card = document.createElement("div");
    card.className = "skeleton-card";
    card.setAttribute("aria-hidden", "true");
    card.innerHTML = '<div class="skeleton skeleton-art"></div><div class="skeleton skeleton-line short"></div><div class="skeleton skeleton-line"></div>';
    fragment.append(card);
  }
  elements.grid.replaceChildren(fragment);
}

function makeTag(label) {
  const tag = document.createElement("span");
  tag.className = "genre-tag";
  tag.textContent = label;
  return tag;
}

function createGameCard(game, index) {
  const card = document.createElement("article");
  const gameId = String(game.id);
  card.className = "game-card";
  const art = document.createElement("div");
  art.className = "game-art";
  const image = document.createElement("img");
  image.src = game.background_image || "img/logo.png";
  image.alt = `Portada de ${safeText(game.name, "videojuego")}`;
  image.loading = "lazy";
  image.onerror = () => {
    image.src = "img/logo.png";
  };
  const number = document.createElement("span");
  number.className = "game-number";
  number.textContent = String(index + 1).padStart(2, "0");
  const favorite = document.createElement("button");
  favorite.className = `favorite-button${state.savedIds.includes(gameId) ? " is-saved" : ""}`;
  favorite.type = "button";
  favorite.setAttribute("aria-label", state.savedIds.includes(gameId) ? `Quitar ${game.name} de guardados` : `Guardar ${game.name}`);
  favorite.setAttribute("aria-pressed", String(state.savedIds.includes(gameId)));
  favorite.innerHTML = "&#9825;";
  favorite.addEventListener("click", () => toggleSaved(game));
  art.append(image, number, favorite);

  const body = document.createElement("div");
  body.className = "card-body";
  const meta = document.createElement("div");
  meta.className = "card-meta";
  const platformNames = Array.isArray(game.platforms) ? game.platforms.slice(0, 2).map((entry) => entry.platform?.name).filter(Boolean).join(" / ") : "";
  const platformLabel = document.createElement("span");
  platformLabel.textContent = platformNames || "VIDEOJUEGO";
  const rating = document.createElement("span");
  rating.className = "card-rating";
  rating.textContent = `★ ${Number(game.rating || 0).toFixed(1)}`;
  meta.append(platformLabel, rating);
  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = safeText(game.name, "Juego sin título");
  const genres = document.createElement("div");
  genres.className = "card-genres";
  gameGenres(game).forEach((genre) => genres.append(makeTag(genre)));
  const actions = document.createElement("div");
  actions.className = "card-actions";
  const date = document.createElement("span");
  date.className = "card-date";
  date.textContent = formatDate(game.released);
  const details = document.createElement("button");
  details.className = "details-button";
  details.type = "button";
  details.textContent = "Ver ficha →";
  details.addEventListener("click", () => openGameDetails(game));
  actions.append(date, details);
  body.append(meta, title, genres, actions);
  card.append(art, body);
  return card;
}

function renderGames() {
  const fragment = document.createDocumentFragment();
  state.games.forEach((game, index) => fragment.append(createGameCard(game, index)));
  elements.grid.replaceChildren(fragment);
  elements.resultsCount.textContent = `${state.games.length} ${state.games.length === 1 ? "juego" : "juegos"}`;
  elements.empty.hidden = state.games.length > 0;
}

function toggleSaved(game) {
  const id = String(game.id);
  if (state.savedIds.includes(id)) {
    state.savedIds = state.savedIds.filter((savedId) => savedId !== id);
    state.savedGames = state.savedGames.filter((savedGame) => String(savedGame.id) !== id);
  } else {
    state.savedIds = [...state.savedIds, id];
    state.savedGames = [...state.savedGames, game];
  }
  saveSavedIds();
  if (state.showSaved) loadGames();
  else renderGames();
}

function appendDetailStat(container, label) {
  const stat = document.createElement("span");
  stat.className = "detail-stat";
  stat.textContent = label;
  container.append(stat);
}

function renderDetails(game) {
  elements.detailContent.replaceChildren();
  const image = document.createElement("img");
  image.className = "detail-image";
  image.src = game.background_image || "img/logo.png";
  image.alt = `Portada de ${safeText(game.name, "videojuego")}`;
  const content = document.createElement("div");
  content.className = "detail-copy";
  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.innerHTML = '<span class="eyebrow-line"></span> FICHA DEL JUEGO';
  const title = document.createElement("h2");
  title.id = "detail-title";
  title.textContent = safeText(game.name, "Juego sin título");
  const description = document.createElement("p");
  description.textContent = safeText(game.description_raw || game.description, "No hay descripción disponible para este juego.");
  const stats = document.createElement("div");
  stats.className = "detail-stats";
  appendDetailStat(stats, `Estreno: ${formatDate(game.released)}`);
  appendDetailStat(stats, `Puntuación: ${Number(game.rating || 0).toFixed(1)} / 5`);
  gameGenres(game).forEach((genre) => appendDetailStat(stats, genre));
  content.append(eyebrow, title, description, stats);
  const favorite = document.createElement("button");
  favorite.className = "primary-button";
  favorite.type = "button";
  favorite.textContent = state.savedIds.includes(String(game.id)) ? "Quitar de guardados" : "Guardar juego";
  favorite.addEventListener("click", () => {
    toggleSaved(game);
    favorite.textContent = state.savedIds.includes(String(game.id)) ? "Quitar de guardados" : "Guardar juego";
  });
  content.append(favorite);
  elements.detailContent.append(image, content);
  elements.detailDialog.showModal();
}

async function openGameDetails(game) {
  if (!state.apiKey || typeof game.id !== "number") {
    renderDetails(game);
    return;
  }
  elements.detailContent.innerHTML = '<div class="detail-copy"><p class="eyebrow"><span class="eyebrow-line"></span> CARGANDO FICHA</p><h2 id="detail-title">Un momento...</h2><p>Estamos buscando los detalles del juego.</p></div>';
  elements.detailDialog.showModal();
  try {
    const details = await requestRawg(`games/${game.id}`);
    renderDetails(details);
  } catch (error) {
    renderDetails({ ...game, description: error.message || game.description });
  }
}

async function connectRawg(apiKey) {
  elements.apiError.hidden = true;
  elements.connectButtonText.textContent = "Validando...";
  try {
    await requestRawg("games", { page_size: "1" }, apiKey);
    state.apiKey = apiKey;
    sessionStorage.setItem(API_KEY_STORAGE, apiKey);
    elements.apiStatusDot.classList.add("is-live");
    elements.apiButtonLabel.textContent = "RAWG conectado";
    elements.disconnectButton.hidden = false;
    const result = await requestRawg("genres", { page_size: "40" }, apiKey);
    state.genres = (result.results || []).map((genre) => ({ name: genre.name, slug: genre.slug }));
    populateGenres(state.genres);
    state.page = 1;
    state.showSaved = false;
    document.querySelector("#saved-nav").classList.remove("is-active");
    elements.apiDialog.close();
    await loadGames();
  } catch (error) {
    elements.apiError.textContent = error.message || "No se pudo conectar. Verifica tu clave y vuelve a intentarlo.";
    elements.apiError.hidden = false;
  } finally {
    elements.connectButtonText.textContent = "Validar y conectar";
  }
}

function updateApiControls() {
  const isConnected = Boolean(state.apiKey);
  elements.apiStatusDot.classList.toggle("is-live", isConnected);
  elements.apiButtonLabel.textContent = isConnected ? "RAWG conectado" : "Conectar RAWG";
  elements.disconnectButton.hidden = !isConnected;
  if (isConnected) elements.apiKey.value = state.apiKey;
}

function resetSearch() {
  elements.search.value = "";
  elements.genre.value = "";
  elements.sort.value = "-rating";
  state.query = "";
  state.genre = "";
  state.ordering = "-rating";
  state.page = 1;
  loadGames();
}

document.querySelector("#filters-form").addEventListener("submit", (event) => {
  event.preventDefault();
  state.query = elements.search.value;
  state.genre = elements.genre.value;
  state.ordering = elements.sort.value;
  state.page = 1;
  loadGames();
});

elements.genre.addEventListener("change", () => {
  state.query = elements.search.value;
  state.genre = elements.genre.value;
  state.ordering = elements.sort.value;
  state.page = 1;
  loadGames();
});

elements.sort.addEventListener("change", () => {
  state.query = elements.search.value;
  state.genre = elements.genre.value;
  state.ordering = elements.sort.value;
  state.page = 1;
  loadGames();
});

document.querySelector("#clear-filters").addEventListener("click", resetSearch);
document.querySelector("#open-api-dialog").addEventListener("click", () => elements.apiDialog.showModal());
document.querySelector("#notice-connect").addEventListener("click", () => elements.apiDialog.showModal());
elements.apiForm.addEventListener("submit", (event) => {
  event.preventDefault();
  connectRawg(elements.apiKey.value.trim());
});

elements.disconnectButton.addEventListener("click", () => {
  sessionStorage.removeItem(API_KEY_STORAGE);
  state.apiKey = "";
  state.genres = [];
  state.page = 1;
  populateGenres(localGenreOptions().map((name) => ({ name, slug: name })));
  updateApiControls();
  elements.apiDialog.close();
  loadGames();
});

document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => document.getElementById(button.dataset.closeDialog).close());
});

document.querySelector("#saved-nav").addEventListener("click", (event) => {
  state.showSaved = !state.showSaved;
  event.currentTarget.classList.toggle("is-active", state.showSaved);
  document.querySelector(".main-nav .nav-link[href='#explorar']").classList.toggle("is-active", !state.showSaved);
  state.page = 1;
  loadGames();
});

document.querySelector(".main-nav .nav-link[href='#explorar']").addEventListener("click", (event) => {
  if (!state.showSaved) return;
  state.showSaved = false;
  event.currentTarget.classList.add("is-active");
  document.querySelector("#saved-nav").classList.remove("is-active");
  state.page = 1;
  loadGames();
});

elements.loadMore.addEventListener("click", () => {
  if (state.loading) return;
  state.page += 1;
  loadGames({ append: true });
});

elements.retry.addEventListener("click", () => loadGames());
elements.savedCount.textContent = String(state.savedIds.length);
populateGenres(localGenreOptions().map((name) => ({ name, slug: name })));
updateApiControls();
loadGames();
