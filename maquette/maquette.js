const films = [
  { id: "stilte", title: "Stilte", maker: "Mira Janssen", genre: "Portret", seconds: 96, place: "Groot Begijnhof", x: 16, y: 30, line: "Eerst stilte. Dan de eerste opname.", still: "films/stilte.jpg" },
  { id: "bank", title: "De Bank", maker: "Sara Maes", genre: "Drama", seconds: 120, place: "Kruidtuin", x: 13, y: 66, line: "Iemand liet een briefje achter.", still: "films/bank.jpg" },
  { id: "wassen", title: "Wassen", maker: "Emma Claes", genre: "Romantiek", seconds: 110, place: "Wasserette aan de Bruul", x: 30, y: 74, line: "Een liefdesverhaal tussen twee wasbeurten.", still: "films/wassen.jpg" },
  { id: "nacht", title: "Nachtwandeling", maker: "Jan De Smet", genre: "Romantiek", seconds: 95, place: "IJzerenleen", x: 43, y: 58, line: "De stad is de set.", still: "films/nacht.jpg" },
  { id: "vinyl", title: "Vinyl", maker: "Noah Rahier", genre: "Muziek", seconds: 104, place: "Onze-Lieve-Vrouwestraat", x: 33, y: 46, line: "De plaat kent het einde al.", still: "films/vinyl.jpg" },
  { id: "echos", title: "Echo's", maker: "Pieter Sels", genre: "Horror", seconds: 88, place: "Sint-Janskerk", x: 38, y: 36, line: "Op de muur blijft iets hangen.", still: "films/echos.jpg" },
  { id: "toren", title: "De Toren", maker: "Lotte Vermeulen", genre: "Drama", seconds: 118, place: "Sint-Romboutstoren", x: 49, y: 40, line: "Hoe hoog moet een eerste film reiken?", still: "films/toren.jpg" },
  { id: "spiegel", title: "Spiegel", maker: "Tom Berghmans", genre: "Experimenteel", seconds: 75, place: "Haverwerf", x: 68, y: 58, line: "De Dijle houdt het beeld vast.", still: "films/spiegel.jpg" },
];

const frame = document.querySelector("#frame");
const pins = document.querySelector("#pins");
const line = document.querySelector("#line");
const list = document.querySelector("#route-list");
const screen = document.querySelector("#screen");
const still = document.querySelector("#still");
const capLine = document.querySelector("#cap-line");
const capTitle = document.querySelector("#cap-title");
const capBy = document.querySelector("#cap-by");
const bar = document.querySelector("#bar");

let activeId = null;
let hoverOk = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
let closeTimer = null;
let shown = false;
let gen = 0;

window.matchMedia("(hover: hover) and (pointer: fine)").addEventListener("change", (event) => {
  hoverOk = event.matches;
});

line.setAttribute("points", films.map((film) => `${film.x},${film.y}`).join(" "));

films.forEach((film, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "pin-btn";
  button.style.left = film.x + "%";
  button.style.top = film.y + "%";
  button.dataset.id = film.id;
  button.setAttribute("aria-label", `${film.place}: ${film.title} van ${film.maker}`);
  button.innerHTML = `<span class="pin-ring"></span><span class="pin-dot"></span><span class="pin-label">${index + 1} ${film.place}</span>`;
  button.addEventListener("mouseenter", () => { if (hoverOk) open(film.id); });
  button.addEventListener("focus", () => open(film.id));
  button.addEventListener("click", () => {
    if (!hoverOk) {
      if (activeId === film.id) close();
      else open(film.id);
    }
  });
  pins.appendChild(button);

  const row = document.createElement("li");
  row.innerHTML = `<button type="button" data-id="${film.id}">
    <span class="num">${String(index + 1).padStart(2, "0")}</span>
    <span class="grow"><span class="name">${film.title}</span><span class="meta">${film.place}</span></span>
    <span class="secs">${film.seconds}s</span>
  </button>`;
  const rowBtn = row.querySelector("button");
  rowBtn.addEventListener("mouseenter", () => open(film.id));
  rowBtn.addEventListener("focus", () => open(film.id));
  rowBtn.addEventListener("click", () => open(film.id));
  list.appendChild(row);
});

function filmById(id) {
  return films.find((film) => film.id === id);
}

function place(film) {
  const width = frame.clientWidth;
  const height = frame.clientHeight;
  const air = frame.offsetTop;
  const pinX = (film.x / 100) * width;
  const pinY = (film.y / 100) * height;
  if (width < 640) {
    const w = Math.round(Math.min(width - 20, height * 0.92 * (9 / 16)));
    const h = Math.round(w * (16 / 9));
    return { x: Math.round((width - w) / 2), y: Math.round(air + (height - h) / 2), ox: pinX - w / 2, oy: air + pinY - h, w, h };
  }
  const w = Math.round(Math.min(210, Math.max(168, width * 0.3)));
  const h = Math.round(w * (16 / 9));
  const preferRight = pinX < width * 0.62;
  let left = preferRight ? pinX + 20 : pinX - w - 20;
  if (left < 8) left = 8;
  if (left + w > width - 8) left = width - w - 8;
  let top = air + pinY - Math.round(h * 0.72);
  const maxTop = air + height - h - 8;
  if (top > maxTop) top = maxTop;
  if (top < 6) top = 6;
  return { x: left, y: top, ox: pinX - w / 2, oy: air + pinY - h, w, h };
}

function applyPose(pose, openNow) {
  screen.style.width = pose.w + "px";
  screen.style.height = pose.h + "px";
  screen.style.transform = openNow
    ? `translate3d(${pose.x}px, ${pose.y}px, 0) scale(1)`
    : `translate3d(${pose.ox}px, ${pose.oy}px, 0) scale(0.2)`;
}

function paint(id) {
  document.querySelectorAll("[data-id]").forEach((node) => {
    node.classList.toggle("is-on", node.dataset.id === id);
    if (node.classList.contains("pin-btn")) node.setAttribute("aria-pressed", node.dataset.id === id ? "true" : "false");
  });
}

function fill(film) {
  still.src = film.still;
  capLine.textContent = film.line;
  capTitle.textContent = film.title;
  capBy.textContent = `${film.maker} · ${film.seconds}s · ${film.genre}`;
  still.style.animation = "none";
  const span = screen.querySelector(".playbar > span");
  span.style.animation = "none";
  void still.offsetWidth;
  still.style.animation = "";
  span.style.animation = "";
}

function open(id) {
  const film = filmById(id);
  if (!film) return;
  clearTimeout(closeTimer);
  closeTimer = null;
  const next = place(film);
  const token = ++gen;
  const first = !shown;
  activeId = id;
  paint(id);
  if (still.getAttribute("src") !== film.still) fill(film);
  screen.classList.add("is-shown");
  if (first) {
    applyPose(next, false);
    requestAnimationFrame(() => {
      if (gen !== token) return;
      screen.classList.add("is-open");
      applyPose(next, true);
      shown = true;
    });
    return;
  }
  screen.classList.add("is-open");
  applyPose(next, true);
  shown = true;
}

function close() {
  gen += 1;
  const film = filmById(activeId);
  activeId = null;
  paint(null);
  if (!shown) return;
  screen.classList.remove("is-open");
  if (film) applyPose(place(film), false);
  shown = false;
  window.setTimeout(() => {
    if (!shown) screen.classList.remove("is-shown");
  }, 520);
}

function scheduleClose() {
  if (closeTimer) return;
  closeTimer = window.setTimeout(() => {
    closeTimer = null;
    close();
  }, 260);
}

document.addEventListener("pointermove", (event) => {
  if (!hoverOk || (!shown && !activeId)) return;
  const hot = event.target instanceof Element && event.target.closest(".pin-btn, .vscreen, #route-list");
  if (hot) {
    clearTimeout(closeTimer);
    closeTimer = null;
  } else scheduleClose();
});

new ResizeObserver(() => {
  if (!activeId || !shown) return;
  const film = filmById(activeId);
  if (film) applyPose(place(film), true);
}).observe(frame);
