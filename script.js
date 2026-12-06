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
    favourites.style.setProperty("--spread", (1 - focus) * 24 + "px");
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
