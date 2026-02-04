const state = {
  breeds: {},
  currentBreed: null,
  currentSubBreed: null,
};

const elements = {
  breedSelect: null,
  subBreedSelect: null,
  subBreedContainer: null,
  imageContainer: null,
  randomBtn: null,
  loadMoreBtn: null,
  title: null,
};

async function init() {
  cacheDOM();
  bindEvents();

  try {
    state.breeds = await DogAPI.getAllBreeds();
    renderBreedSelect();
  } catch (err) {
    showError("Failed to load breeds.");
  }
}

function cacheDOM() {
  elements.breedSelect = document.getElementById("breed-select");
  elements.subBreedSelect = document.getElementById("sub-breed-select");
  elements.subBreedContainer = document.getElementById("sub-breed-container");
  elements.imageContainer = document.getElementById("image-container");
  elements.randomBtn = document.getElementById("random-btn");
  elements.loadMoreBtn = document.getElementById("load-more-btn");
  elements.title = document.getElementById("gallery-title");
}

function bindEvents() {
  if (elements.breedSelect) {
    elements.breedSelect.addEventListener("change", handleBreedChange);
  }
  if (elements.subBreedSelect) {
    elements.subBreedSelect.addEventListener("change", handleSubBreedChange);
  }
  if (elements.randomBtn) {
    elements.randomBtn.addEventListener("click", handleRandomDog);
  }
  if (elements.loadMoreBtn) {
    elements.loadMoreBtn.addEventListener("click", handleLoadMore);
  }
}

function renderBreedSelect() {
  const breeds = Object.keys(state.breeds);
  const options = breeds
    .map((breed) => `<option value="${breed}">${capitalize(breed)}</option>`)
    .join("");

  elements.breedSelect.innerHTML =
    '<option value="">Selecciona una Raza</option>' + options;
}

function renderSubBreedSelect(breed) {
  const subBreeds = state.breeds[breed];

  if (subBreeds && subBreeds.length > 0) {
    const options = subBreeds
      .map((sb) => `<option value="${sb}">${capitalize(sb)}</option>`)
      .join("");
    elements.subBreedSelect.innerHTML =
      '<option value="">Todas las sub-razas</option>' + options;
    elements.subBreedContainer.classList.remove("hidden");
  } else {
    elements.subBreedContainer.classList.add("hidden");
    elements.subBreedSelect.innerHTML = "";
  }
}

async function handleBreedChange(e) {
  const breed = e.target.value;
  state.currentBreed = breed;
  state.currentSubBreed = null;

  if (!breed) {
    elements.subBreedContainer.classList.add("hidden");
    elements.imageContainer.innerHTML = "";
    elements.loadMoreBtn.classList.add("hidden");
    elements.title.textContent = "Selecciona una raza o presiona Aleatorio";
    return;
  }

  renderSubBreedSelect(breed);
  loadBreedImages(breed);
}

async function handleSubBreedChange(e) {
  const subBreed = e.target.value;
  state.currentSubBreed = subBreed;

  if (subBreed) {
    loadBreedImages(`${state.currentBreed}/${subBreed}`);
  } else {
    loadBreedImages(state.currentBreed);
  }
}

async function handleRandomDog() {
  try {
    const imageUrl = await DogAPI.getRandomImage();
    renderImages([imageUrl], "Perro Aleatorio");

    elements.breedSelect.value = "";
    elements.subBreedContainer.classList.add("hidden");
    state.currentBreed = null;
    elements.loadMoreBtn.classList.add("hidden");
  } catch (err) {
    showError("No se pudo obtener el perro aleatorio.");
  }
}

async function handleLoadMore() {
  if (!state.currentBreed) return;

  let query = state.currentBreed;
  if (state.currentSubBreed) {
    query += `/${state.currentSubBreed}`;
  }

  try {
    const image = await DogAPI.getRandomBreedImage(query);
    renderImages([image]);
  } catch (err) {
    console.error(err);
  }
}

async function loadBreedImages(query) {
  try {
    const image = await DogAPI.getRandomBreedImage(query);

    elements.loadMoreBtn.textContent = "Generar otra imagen";
    elements.loadMoreBtn.classList.remove("hidden");

    renderImages(
      [image],
      `${capitalize(state.currentBreed)} ${
        state.currentSubBreed ? capitalize(state.currentSubBreed) : ""
      }`,
    );
  } catch (err) {
    showError(`Error cargando imágenes para ${query}`);
  }
}

function renderImages(images, titleText) {
  if (titleText) elements.title.textContent = titleText;
  elements.imageContainer.innerHTML = images.map(createImageCard).join("");
}

function appendImages(images) {
  const html = images.map(createImageCard).join("");
  elements.imageContainer.insertAdjacentHTML("beforeend", html);
}

function createImageCard(url) {
  return `
    <div class="w-full max-w-[500px] aspect-square rounded-2xl shadow-xl overflow-hidden bg-slate-200">
      <img src="${url}" alt="Dog" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
    </div>
  `;
}

function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function showError(msg) {
  elements.imageContainer.innerHTML = `<div class="bg-red-50 text-red-500 p-4 rounded-lg font-medium border border-red-100">${msg}</div>`;
}

document.addEventListener("DOMContentLoaded", init);
