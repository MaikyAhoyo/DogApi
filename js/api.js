class DogAPIError extends Error {
  constructor(message, type = "API_ERROR") {
    super(message);
    this.name = "DogAPIError";
    this.type = type;
    this.timestamp = new Date().toISOString();
  }
}

class NetworkError extends DogAPIError {
  constructor(message) {
    super(message, "NETWORK_ERROR");
    this.name = "NetworkError";
  }
}

class TimeoutError extends DogAPIError {
  constructor(message = "Request timed out") {
    super(message, "TIMEOUT_ERROR");
    this.name = "TimeoutError";
  }
}

class DogAPI {
  static BASE_URL = "https://dog.ceo/api";

  static cache = new Map();
  static CACHE_TTL = {
    BREED_LIST: 5 * 60 * 1000,
    IMAGES: 30 * 1000,
    SUB_BREEDS: 2 * 60 * 1000,
  };

  static getCacheKey(endpoint, params = {}) {
    return `${endpoint}:${JSON.stringify(params)}`;
  }

  static getCacheConfig(endpoint) {
    if (endpoint.includes("/breeds/list")) {
      return { ttl: this.CACHE_TTL.BREED_LIST, useStaleOnError: true };
    }
    if (endpoint.includes("/images/random")) {
      return { ttl: this.CACHE_TTL.IMAGES, useStaleOnError: false };
    }
    if (endpoint.includes("/list")) {
      return { ttl: this.CACHE_TTL.SUB_BREEDS, useStaleOnError: true };
    }
    return { ttl: 60000, useStaleOnError: false };
  }

  static cleanupCache() {
    const now = Date.now();
    for (const [key, value] of this.cache.entries()) {
      const config = this.getCacheConfig(key.split(":")[0]);
      if (now - value.timestamp > config.ttl) {
        this.cache.delete(key);
      }
    }
  }

  static async fetch(endpoint, options = {}) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(`${this.BASE_URL}${endpoint}`, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.status !== "success") {
        throw new DogAPIError(data.message || "API request failed");
      }

      return data.message;
    } catch (error) {
      clearTimeout(timeoutId);
      throw this.handleFetchError(error, endpoint);
    }
  }

  static async fetchWithCache(endpoint, options = {}) {
    const cacheKey = this.getCacheKey(endpoint, options.params);
    const cacheConfig = this.getCacheConfig(endpoint);

    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < cacheConfig.ttl) {
      console.log(`[Cache] Hit for ${cacheKey}`);
      return cached.data;
    }

    try {
      console.log(`[Cache] Miss for ${cacheKey}, fetching...`);
      const data = await this.fetch(endpoint, options);

      this.cache.set(cacheKey, {
        data,
        timestamp: Date.now(),
      });
      this.cleanupCache();

      return data;
    } catch (error) {
      if (cached && cacheConfig.useStaleOnError) {
        console.warn(`[Cache] Using stale data due to error:`, error.message);
        return cached.data;
      }
      throw error;
    }
  }

  static handleFetchError(error, endpoint) {
    if (error.name === "AbortError") {
      return new TimeoutError(
        `Request to ${endpoint} timed out after 10 seconds`,
      );
    }

    if (error.message.includes("Failed to fetch")) {
      return new NetworkError(
        `Network error while accessing ${endpoint}. Check your connection.`,
      );
    }

    if (error.message.includes("HTTP")) {
      return new DogAPIError(`Server error: ${error.message}`, "HTTP_ERROR");
    }

    if (error instanceof DogAPIError) {
      return error;
    }

    return new DogAPIError(`Unknown error: ${error.message}`);
  }

  static async getAllBreeds() {
    return this.fetchWithCache("/breeds/list/all");
  }

  static async getRandomImage() {
    return this.fetchWithCache("/breeds/image/random");
  }

  static async getRandomBreedImage(breed) {
    return this.fetchWithCache(`/breed/${breed}/images/random`);
  }

  static async getSubBreeds(breed) {
    return this.fetchWithCache(`/breed/${breed}/list`);
  }
}
