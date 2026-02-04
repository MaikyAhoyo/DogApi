class DogAPI {
  static BASE_URL = "https://dog.ceo/api";

  static async fetch(endpoint) {
    try {
      const response = await fetch(`${this.BASE_URL}${endpoint}`);
      if (!response.ok) {
        throw new Error(`HTTP Error! Status: ${response.status}`);
      }
      const data = await response.json();
      if (data.status !== "success") {
        throw new Error(data.message || "API Error");
      }
      return data.message;
    } catch (error) {
      console.error(`Error fetching ${endpoint}:`, error);
      throw error;
    }
  }

  static async getAllBreeds() {
    return this.fetch("/breeds/list/all");
  }

  static async getRandomImage() {
    return this.fetch("/breeds/image/random");
  }

  static async getRandomBreedImage(breed) {
    return this.fetch(`/breed/${breed}/images/random`);
  }

  static async getSubBreeds(breed) {
    return this.fetch(`/breed/${breed}/list`);
  }
}
