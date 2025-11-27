/**
 * Main Application Entry Point
 * Initializes all modules and sets up event listeners
 */

// Get DOM elements
const searchInput = document.getElementById("movie-search");
const searchBtn = document.getElementById("search-btn");
const moviesContainer = document.getElementById("moviesContainer");

// Initialize application when DOM is ready
function initApp() {
  try {
    // Setup watchlist button listeners (works on both pages)
    if (moviesContainer) {
      setupWatchlistListeners(moviesContainer);
    }

    // Initialize search functionality (only on index page)
    if (searchInput && searchBtn && moviesContainer) {
      initSearch(searchInput, searchBtn, moviesContainer);
    }

    // Initialize watchlist page (only on watchlist page)
    if (window.location.pathname.includes("watchlist.html") && moviesContainer) {
      initWatchlistPage(moviesContainer);
    }
  } catch (error) {
    console.error("Error initializing application:", error);
    if (moviesContainer) {
      showErrorState(moviesContainer, ERROR_MESSAGES.GENERIC_ERROR);
    }
  }
}

// Run initialization when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
