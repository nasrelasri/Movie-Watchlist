/**
 * API Response Cache Module
 * Handles caching of API responses to reduce network calls
 * @module cache
 */

/**
 * Cache configuration
 * @type {Object}
 */
const CACHE_CONFIG = {
  /** Cache expiration time in milliseconds (24 hours) */
  EXPIRATION_TIME: 24 * 60 * 60 * 1000,
  
  /** Maximum number of cached items */
  MAX_CACHE_SIZE: 100,
  
  /** Cache key prefix for search results */
  SEARCH_PREFIX: "search_",
  
  /** Cache key prefix for movie details */
  DETAILS_PREFIX: "details_"
};

/**
 * In-memory cache store
 * @type {Map<string, {data: *, timestamp: number}>}
 */
const memoryCache = new Map();

/**
 * Gets a cached item if it exists and hasn't expired
 * @param {string} key - Cache key
 * @returns {*|null} Cached data or null if not found/expired
 */
function getCached(key) {
  try {
    const cached = memoryCache.get(key);
    if (!cached) {
      return null;
    }

    const now = Date.now();
    if (now - cached.timestamp > CACHE_CONFIG.EXPIRATION_TIME) {
      // Cache expired, remove it
      memoryCache.delete(key);
      return null;
    }

    return cached.data;
  } catch (error) {
    console.error("Error getting cached item:", error);
    return null;
  }
}

/**
 * Stores data in cache
 * @param {string} key - Cache key
 * @param {*} data - Data to cache
 */
function setCached(key, data) {
  try {
    // Enforce max cache size by removing oldest items
    if (memoryCache.size >= CACHE_CONFIG.MAX_CACHE_SIZE) {
      const oldestKey = memoryCache.keys().next().value;
      memoryCache.delete(oldestKey);
    }

    memoryCache.set(key, {
      data: data,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error("Error setting cached item:", error);
  }
}

/**
 * Clears all cached items
 */
function clearCache() {
  try {
    memoryCache.clear();
  } catch (error) {
    console.error("Error clearing cache:", error);
  }
}

/**
 * Clears expired cache items
 */
function clearExpiredCache() {
  try {
    const now = Date.now();
    for (const [key, value] of memoryCache.entries()) {
      if (now - value.timestamp > CACHE_CONFIG.EXPIRATION_TIME) {
        memoryCache.delete(key);
      }
    }
  } catch (error) {
    console.error("Error clearing expired cache:", error);
  }
}

/**
 * Gets cached search results
 * @param {string} query - Search query
 * @returns {Array|null} Cached search results or null
 */
function getCachedSearch(query) {
  const key = `${CACHE_CONFIG.SEARCH_PREFIX}${query.toLowerCase().trim()}`;
  return getCached(key);
}

/**
 * Caches search results
 * @param {string} query - Search query
 * @param {Array} results - Search results to cache
 */
function setCachedSearch(query, results) {
  const key = `${CACHE_CONFIG.SEARCH_PREFIX}${query.toLowerCase().trim()}`;
  setCached(key, results);
}

/**
 * Gets cached movie details
 * @param {string} imdbID - IMDb ID
 * @returns {Object|null} Cached movie details or null
 */
function getCachedDetails(imdbID) {
  const key = `${CACHE_CONFIG.DETAILS_PREFIX}${imdbID}`;
  return getCached(key);
}

/**
 * Caches movie details
 * @param {string} imdbID - IMDb ID
 * @param {Object} details - Movie details to cache
 */
function setCachedDetails(imdbID, details) {
  const key = `${CACHE_CONFIG.DETAILS_PREFIX}${imdbID}`;
  setCached(key, details);
}

// Clean up expired cache on page load
if (typeof window !== "undefined") {
  clearExpiredCache();
  // Clean up expired cache every hour
  setInterval(clearExpiredCache, 60 * 60 * 1000);
}

