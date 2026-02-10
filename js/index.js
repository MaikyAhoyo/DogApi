class DogGalleryState {
  constructor() {
    this.breeds = new Map();
    this.currentBreed = null;
    this.currentSubBreed = null;
    this.loadedImages = new Set();
    this.isLoading = false;
    this.error = null;
  }

  setBreeds(breeds) {
    if (typeof breeds !== "object" || breeds === null) {
      throw new Error("Invalid breeds data");
    }

    this.breeds.clear();
    Object.entries(breeds).forEach(([breed, subBreeds]) => {
      if (Array.isArray(subBreeds)) {
        this.breeds.set(breed, subBreeds);
      }
    });
  }

  setCurrentBreed(breed) {
    if (breed && !this.breeds.has(breed)) {
      throw new Error(`Breed "${breed}" not found`);
    }
    this.currentBreed = breed;
    this.currentSubBreed = null;
  }

  setCurrentSubBreed(subBreed) {
    if (this.currentBreed && subBreed) {
      const subBreeds = this.breeds.get(this.currentBreed);
      if (!subBreeds || !subBreeds.includes(subBreed)) {
        throw new Error(
          `Sub-breed "${subBreed}" not found for breed "${this.currentBreed}"`,
        );
      }
    }
    this.currentSubBreed = subBreed;
  }

  addImage(url) {
    if (this.isValidImageUrl(url)) {
      this.loadedImages.add(url);
    }
  }

  isValidImageUrl(url) {
    return (
      typeof url === "string" &&
      url.startsWith("https://images.dog.ceo/") &&
      url.length < 1000
    );
  }
}

const state = new DogGalleryState();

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
    const breedsData = await DogAPI.getAllBreeds();
    state.setBreeds(breedsData);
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
  elements.breedSelect.innerHTML = "";

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "Selecciona una Raza";
  elements.breedSelect.appendChild(defaultOption);

  const breeds = Array.from(state.breeds.keys()).sort();

  breeds.forEach((breed) => {
    const option = document.createElement("option");
    option.value = breed;
    option.textContent = capitalize(breed);
    elements.breedSelect.appendChild(option);
  });
}

function renderSubBreedSelect(breed) {
  const subBreeds = state.breeds.get(breed);

  elements.subBreedSelect.innerHTML = "";

  if (subBreeds && subBreeds.length > 0) {
    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Todas las sub-razas";
    elements.subBreedSelect.appendChild(defaultOption);

    subBreeds.forEach((sb) => {
      const option = document.createElement("option");
      option.value = sb;
      option.textContent = capitalize(sb);
      elements.subBreedSelect.appendChild(option);
    });

    elements.subBreedContainer.classList.remove("hidden");
  } else {
    elements.subBreedContainer.classList.add("hidden");
  }
}

async function handleBreedChange(e) {
  const breed = e.target.value;

  try {
    if (!breed) {
      state.currentBreed = null;

      elements.subBreedContainer.classList.add("hidden");
      elements.imageContainer.innerHTML = "";
      elements.loadMoreBtn.classList.add("hidden");
      elements.title.textContent = "Selecciona una raza o presiona Aleatorio";
      return;
    }

    state.setCurrentBreed(breed);
    renderSubBreedSelect(breed);
    loadBreedImages(breed);
  } catch (error) {
    console.error(error);
    showError(error.message);
  }
}

async function handleSubBreedChange(e) {
  const subBreed = e.target.value;
  try {
    state.setCurrentSubBreed(subBreed);

    if (subBreed) {
      loadBreedImages(`${state.currentBreed}/${subBreed}`);
    } else {
      loadBreedImages(state.currentBreed);
    }
  } catch (error) {
    console.error(error);
    showError(error.message);
  }
}

async function handleRandomDog() {
  try {
    const imageUrl = await DogAPI.getRandomImage();
    renderImages([imageUrl], "Perro Aleatorio");

    elements.breedSelect.value = "";
    elements.subBreedContainer.classList.add("hidden");
    state.currentBreed = null;
    state.currentSubBreed = null;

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

  elements.imageContainer.innerHTML = "";

  images.forEach((url) => {
    state.addImage(url);
    const card = createImageCard(url);
    elements.imageContainer.appendChild(card);
  });
}

function createImageCard(url) {
  const div = document.createElement("div");
  div.className =
    "w-full max-w-[500px] aspect-square rounded-2xl shadow-xl overflow-hidden bg-slate-200";

  const img = document.createElement("img");
  img.src = sanitizeUrl(url);
  img.alt = "Dog photo";
  img.loading = "lazy";
  img.className =
    "w-full h-full object-cover group-hover:scale-105 transition-transform duration-500";
  img.decoding = "async";

  div.appendChild(img);
  return div;
}

function sanitizeUrl(url) {
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.endsWith(".dog.ceo")) {
      console.warn("Potentially unsafe URL:", url);
      return "";
    }
    return url;
  } catch {
    return "";
  }
}

function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function showError(msg) {
  elements.imageContainer.innerHTML = "";

  const div = document.createElement("div");
  div.className =
    "bg-red-50 text-red-500 p-4 rounded-lg font-medium border border-red-100";
  div.textContent = msg;

  elements.imageContainer.appendChild(div);
}

document.addEventListener("DOMContentLoaded", init);
