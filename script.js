const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
installTheme();
const campus = document.querySelector(".campus");
if (campus) {
  const favourites = document.querySelector(".favorites");
  let nextFrame = 0;
  function updateCampus() {
    nextFrame = 0;
    const focus = Math.min(
      1,
      Math.max(
        0,
        (innerHeight * 0.82 - favourites.getBoundingClientRect().top) /
          (innerHeight * 0.44),
      ),
    );
    favourites.style.setProperty("--turn", (1 - focus) * 7 + "deg");
    const box = campus.getBoundingClientRect();
    const progress = Math.min(
      1,
      Math.max(0, (innerHeight - box.top) / (innerHeight * 0.68)),
    );
    campus.style.setProperty("--line-progress", 1 - progress);
    campus.style.setProperty("--rise", (1 - progress) * 65 + "px");
    campus.style.setProperty("--tilt", -9 + 7 * progress + "deg");
    campus.style.setProperty("--reveal", (1 - progress) * 30 + "%");
  }
  const queueUpdate = () => {
    if (!nextFrame) nextFrame = requestAnimationFrame(updateCampus);
  };
  addEventListener("scroll", queueUpdate, { passive: true });
  addEventListener("resize", queueUpdate);
  updateCampus();
  const field = document.querySelector(".language-field");
  Array.from(field.children).forEach((chip, i) =>
    chip.style.setProperty("--i", i),
  );
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      field.classList.add("reveal");
      observer.disconnect();
    }
  });
  observer.observe(field);
}
const shelf = document.querySelector(".shelf");
if (shelf) {
  const buttons = Array.from(document.querySelectorAll(".step"));
  function updateButtons() {
    buttons[0].disabled = shelf.scrollLeft < 2;
    buttons[1].disabled =
      shelf.scrollLeft + shelf.clientWidth >= shelf.scrollWidth - 2;
  }
  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      shelf.scrollBy({
        left: Number(button.dataset.step) * shelf.clientWidth * 0.85,
        behavior: motionPreference.matches ? "instant" : "smooth",
      });
    }),
  );
  shelf.addEventListener("scroll", updateButtons, { passive: true });
  new ResizeObserver(updateButtons).observe(shelf);
  updateButtons();
}
const viewer = document.querySelector("dialog:not(.tree-game)");
if (viewer) {
  const image = viewer.querySelector("img");
  const title = viewer.querySelector("h3");
  title.id = "viewer-title";
  viewer.setAttribute("aria-labelledby", title.id);
  document.querySelectorAll("[data-scene]").forEach((card) => {
    card.addEventListener("click", () => {
      title.textContent = card.dataset.title;
      viewer.querySelector("p").textContent = card.dataset.note;
      image.src = card.dataset.scene;
      image.alt = card.dataset.title + " — " + card.dataset.note;
      viewer.showModal();
    });
  });
  viewer
    .querySelector(".close")
    .addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) {
      const box = viewer.getBoundingClientRect();
      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      )
        viewer.close();
    }
  });
}

// Seasonal controls shared by the portfolio, projects and gallery.
function installTheme() {
  const root = document.documentElement;
  const toggle = document.querySelector(".theme-switch");
  let removeDecorations;
  function apply(enabled) {
    removeDecorations?.();
    root.classList.toggle("christmas", enabled);
    toggle.textContent = enabled ? "Original theme 🎄" : "Change theme 🎄";
    removeDecorations = enabled ? decorate() : null;
  }
  let enabled = false;
  try { enabled = localStorage.getItem("christmas") === "on"; } catch {}
  apply(enabled);
  toggle.onclick = () => {
    enabled = !enabled;
    try { sessionStorage.removeItem("trimmedTree"); } catch {}
    apply(enabled);
    try { localStorage.setItem("christmas", enabled ? "on" : "off"); } catch {}
  };
}

function decorate() {
  const lights = document.createElement("div");
  lights.className = "fairy-lights";
  const colours = ["#ffd675", "#ff6479", "#74efba", "#b5dcff"];
  const count = Math.max(8, Math.min(40, Math.floor(innerWidth / 38)));
  for (let i = 0; i < count; i++) {
    const bulb = document.createElement("button");
    let colour = i % colours.length;
    bulb.style.color = colours[colour];
    bulb.title = "Change light " + (i + 1);
    bulb.onclick = () => {
      colour = (colour + 1) % colours.length;
      bulb.style.color = colours[colour];
    };
    lights.append(bulb);
  }
  document.querySelector("header").after(lights);
  const game = document.createElement("dialog");
  game.className = "tree-game";
  game.setAttribute("aria-label", "Decorate the tree");
  game.innerHTML = '<h2>Trim the tree</h2><p aria-live="polite"></p><div class="fir"></div><button class="primary" disabled>Merry Christmas 🎄</button>';
  document.body.append(game);
  game.addEventListener("cancel", event => event.preventDefault());
  const finish = game.querySelector(".primary");
  const fir = game.querySelector(".fir");
  const status = game.querySelector("p");
  const ornaments = ["🔴","🎁","🔔","🟡","🎀","❄️"];
  function reset() {
    fir.replaceChildren();
    fir.classList.remove("complete");
    let left = 10;
    status.textContent = "Tap each + to hang an ornament.";
    for (let row = 1; row <= 4; row++) {
      for (let col = 0; col < row; col++) {
        const spot = document.createElement("button");
        spot.style.left = 120 + (col - (row - 1) / 2) * 44 + "px";
        spot.style.top = 64 + (row - 1) * 55 + "px";
        spot.textContent = "+";
        spot.setAttribute("aria-label","Decorate spot " + (fir.childElementCount + 1));
        let choice = -1;
        spot.onclick = () => {
          if (choice === -1) left--;
          choice = choice < 0 ? (row + col) % ornaments.length : (choice + 1) % ornaments.length;
          spot.textContent = ornaments[choice];
          spot.setAttribute("aria-label","Change ornament " + spot.textContent);
          status.textContent = left ? left + " left. Tap an ornament to swap it." : "⭐ Merry Christmas! You lit up the tree.";
          fir.classList.toggle("complete", left === 0);
          finish.disabled = left !== 0;
        };
        fir.append(spot);
      }
    }
  }
  reset();
  const playerBox = document.createElement("aside");
  playerBox.className = "holiday-player";
  playerBox.hidden = true;
  playerBox.innerHTML = '<div class="record-grip" tabindex="0" role="group" aria-label="Move music player. Drag or use arrow keys."><span aria-hidden="true">✦</span> Christmas radio <b aria-hidden="true">⠿</b></div><div class="video-slot"></div><a href="https://www.youtube.com/watch?v=MLrx0P8p_s8" target="_blank" rel="noopener">Wham! · Last Christmas ↗</a>';
  document.body.append(playerBox);
  const grip = playerBox.querySelector(".record-grip");
  const move = (x, y) => {
    const limit = (n, max) => Math.max(0, Math.min(n, max));
    playerBox.style.left = limit(x, innerWidth - playerBox.offsetWidth) + "px";
    playerBox.style.top = limit(y, innerHeight - playerBox.offsetHeight) + "px";
    playerBox.style.bottom = "auto";
  };
  let offset;
  grip.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return;
    offset = [event.clientX - playerBox.offsetLeft, event.clientY - playerBox.offsetTop];
    grip.setPointerCapture(event.pointerId);
  };
  grip.onpointermove = event => {
    if (offset && grip.hasPointerCapture(event.pointerId))
      move(event.clientX - offset[0], event.clientY - offset[1]);
  };
  grip.onlostpointercapture = () => { offset = null; };
  grip.onkeydown = event => {
    const delta = {ArrowLeft:[-20,0], ArrowRight:[20,0], ArrowUp:[0,-20], ArrowDown:[0,20]}[event.key];
    if (!delta) return;
    event.preventDefault();
    move(playerBox.offsetLeft + delta[0], playerBox.offsetTop + delta[1]);
  };
  const fitPlayer = () => {
    if (playerBox.style.top && !playerBox.hidden) move(playerBox.offsetLeft, playerBox.offsetTop);
  };
  window.addEventListener("resize", fitPlayer);
  let player;
  let requested = false;
  let position = 0;
  try { position = Number(sessionStorage.getItem("holidayPosition")) || 0; } catch {}
  function preparePlayer() {
    if (!game.isConnected) return;
    player = new YT.Player(playerBox.querySelector(".video-slot"), {
      videoId: "MLrx0P8p_s8",
      playerVars: { controls: 0, disablekb: 1, fs: 0, playsinline: 1, loop: 1, playlist: "MLrx0P8p_s8", start: Math.floor(position) },
      events: { onReady(event) {
        event.target.setVolume(50);
        if (requested) event.target.playVideo();
      }}
    });
  }
  if (window.YT?.Player) preparePlayer();
  else {
    window.onYouTubeIframeAPIReady = preparePlayer;
    if (!document.querySelector("script[data-holiday-api]")) {
      const api = document.createElement("script");
      api.dataset.holidayApi = "";
      api.src = "https://www.youtube.com/iframe_api";
      document.head.append(api);
    }
  }
  let trimmed = false;
  try { trimmed = sessionStorage.getItem("trimmedTree") === "yes"; } catch {}
  if (trimmed) playerBox.hidden = false;
  const canopy = document.createElement("div");
  canopy.className = "evergreen-canopy";
  canopy.setAttribute("aria-hidden", "true");
  if (!trimmed) {
    // Root each stem outside the viewport and aim its tip toward the tree.
    for (let i = 0; i < 18; i++) {
      const angle = (i * 137.508) * Math.PI / 180;
      const dx = Math.cos(angle), dy = Math.sin(angle);
      const stem = document.createElement("div");
      stem.className = "holly-stem";
      const distance = 1.12 / Math.max(Math.abs(dx), Math.abs(dy));
      const x = dx * distance * 50, y = dy * distance * 50;
      stem.style.left = (50 + x) + "%";
      stem.style.top = (50 + y) + "%";
      // CSS viewport units keep the branch aimed correctly after rotation or resize.
      stem.style.setProperty("--arm-x", -x + "vw");
      stem.style.setProperty("--arm-y", -y + "vh");
      stem.style.setProperty("--curl", (i % 2 ? 48 : -54) + "deg");
      stem.style.setProperty("--delay", (i % 5) * 65 + "ms");
      stem.style.setProperty("--tone", (i % 3) * 9 + "%");
      for (let j = 0; j < 9; j++) {
        const leaf = document.createElement("i");
        leaf.className = "holly-leaf";
        leaf.style.left = (j * 9.6) + "%";
        leaf.style.setProperty("--pitch", ((j % 2 ? -1 : 1) * (24 + (i + j) % 5 * 5)) + "deg");
        leaf.style.setProperty("--tilt", ((i + j) % 4 * 8 - 14) + "deg");
        stem.append(leaf);
      }
      const berries = document.createElement("b");
      berries.className = "holly-berries";
      berries.style.left = (48 + i % 6 * 5) + "%";
      stem.append(berries);
      canopy.append(stem);
    }
    document.body.append(canopy);
    game.showModal();
  }
  finish.onclick = () => {
    game.close();
    try { sessionStorage.setItem("trimmedTree", "yes"); } catch {}
    requested = true;
    playerBox.hidden = false;
    if (player?.playVideo) {
      player.setVolume(50);
      player.playVideo();
    }
    canopy.classList.add("opening");
    setTimeout(() => canopy.remove(), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1800);
    document.querySelector(".theme-switch").focus();
  };
  const stopSnow = startSnow();
  return () => {
    stopSnow();
    game.close();
    if (player?.getCurrentTime) {
      try { sessionStorage.setItem("holidayPosition", player.getCurrentTime()); } catch {}
    }
    window.removeEventListener("resize", fitPlayer);
    player?.destroy?.();
    for (const node of [lights, playerBox, game, canopy]) node.remove();
  };
}

function startSnow() {
  const canvas = document.createElement("canvas");
  canvas.className = "snowfall";
  canvas.setAttribute("aria-hidden","true");
  document.body.append(canvas);
  const ctx = canvas.getContext("2d");
  const events = new AbortController();
  const options = {signal: events.signal};
  let frame, last = 0, wind = 0;
  const flakes = Array.from({length: 85}, () => ({
    x: Math.random(), y: Math.random(), size: .7 + Math.random() * 2
  }));
  function draw(time) {
    const dt = Math.min(50, time - last) / 1000;
    last = time;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = "rgba(255,255,246,.68)";
    for (const f of flakes) {
      f.y = (f.y + dt * f.size * 27 / canvas.height) % 1;
      f.x = (f.x + 1 + dt * (wind + Math.sin(time / 900 + f.size * 5) * 14) / canvas.width) % 1;
      ctx.beginPath();
      ctx.arc(f.x * canvas.width, f.y * canvas.height, f.size, 0, 2 * Math.PI);
      ctx.fill();
    }
    wind *= .96;
    if (!motionPreference.matches) frame = requestAnimationFrame(draw);
  }
  function resize() {
    cancelAnimationFrame(frame);
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    draw(performance.now());
  }
  window.addEventListener("resize", resize, options);
  motionPreference.addEventListener("change", resize, options);
  window.addEventListener("pointermove", e => {
    wind = Math.max(-220,Math.min(220, wind + e.movementX * 2));
  }, options);
  resize();
  return () => {
    events.abort();
    cancelAnimationFrame(frame);
    canvas.remove();
  };
}
