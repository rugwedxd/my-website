const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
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
const viewer = document.querySelector("dialog");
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
  const toggle = document.createElement("button");
  toggle.className = "theme-switch";
  document.body.append(toggle);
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
  const launch = document.createElement("button");
  launch.className = "tree-launch";
  launch.textContent = "Decorate tree ⭐";
  const game = document.createElement("dialog");
  game.className = "tree-game";
  game.setAttribute("aria-label","Decorate the tree");
  game.innerHTML = '<button class="close" aria-label="Close tree">×</button><h2>Trim the tree</h2><p aria-live="polite"></p><div class="fir"></div><button class="primary">Start over</button>';
  document.body.append(launch, game);
  launch.onclick = () => game.showModal();
  game.querySelector(".close").onclick = () => game.close();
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
        };
        fir.append(spot);
      }
    }
  }
  reset();
  game.querySelector(".primary").onclick = reset;
  const stopSnow = startSnow();
  return () => {
    stopSnow();
    game.close();
    for (const node of [lights, launch, game]) node.remove();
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
installTheme();
