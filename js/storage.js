/**
 * LocalStorage Management Module
 * Handles all watchlist storage operations
 * @module storage
 */

/**
 * Retrieves the watchlist from localStorage
 * @returns {Array<Object>} Array of movie objects in the watchlist
 */
function getWatchlist() {
  try {
    const watchlist = localStorage.getItem(STORAGE_KEYS.WATCHLIST);
    return watchlist ? JSON.parse(watchlist) : [];
  } catch (error) {
    console.error("Error reading watchlist from storage:", error);
    showToast(ERROR_MESSAGES.STORAGE_ERROR, "error");
    return [];
  }
}

/**
 * Saves a movie to the watchlist
 * @param {Object} movie - Movie object to save
 * @param {string} movie.imdbID - IMDb ID of the movie
 * @param {string} movie.Title - Title of the movie
 * @returns {boolean} True if movie was added, false if it already exists
 */
function saveToWatchlist(movie) {
  try {
    if (!movie || !movie.imdbID) {
      throw new Error("Invalid movie data");
    }

    const watchlist = getWatchlist();
    
    // Prevent duplicates
    if (watchlist.find((m) => m.imdbID === movie.imdbID)) {
      showToast(SUCCESS_MESSAGES.MOVIE_ALREADY_EXISTS, "info");
      return false;
    }

    watchlist.push(movie);
    localStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(watchlist));
    showToast(SUCCESS_MESSAGES.MOVIE_ADDED, "success");
    return true;
  } catch (error) {
    console.error("Error saving movie to watchlist:", error);
    showToast(ERROR_MESSAGES.STORAGE_ERROR, "error");
    return false;
  }
}

/**
 * Removes a movie from the watchlist by IMDb ID
 * @param {string} imdbID - IMDb ID of the movie to remove
 * @returns {Array<Object>} Updated watchlist array
 */
function removeFromWatchlist(imdbID) {
  try {
    if (!imdbID) {
      throw new Error("Invalid IMDb ID");
    }

    const watchlist = getWatchlist();
    const filtered = watchlist.filter((m) => m.imdbID !== imdbID);
    localStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(filtered));
    showToast(SUCCESS_MESSAGES.MOVIE_REMOVED, "success");
    return filtered;
  } catch (error) {
    console.error("Error removing movie from watchlist:", error);
    showToast(ERROR_MESSAGES.STORAGE_ERROR, "error");
    return getWatchlist(); // Return current watchlist on error
  }
}

/**
 * Checks if a movie is already in the watchlist
 * @param {string} imdbID - IMDb ID to check
 * @returns {boolean} True if movie is in watchlist, false otherwise
 */
function isInWatchlist(imdbID) {
  try {
    if (!imdbID) {
      return false;
    }
    const watchlist = getWatchlist();
    return watchlist.some((m) => m.imdbID === imdbID);
  } catch (error) {
    console.error("Error checking watchlist:", error);
    return false;
  }
}

