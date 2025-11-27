/**
 * Watchlist Module
 * Handles watchlist page functionality and watchlist actions
 * @module watchlist
 */

/**
 * Handles watchlist button actions (add/remove)
 * @param {Event|Object} e - Event object or object with currentTarget property
 * @param {HTMLElement} container - Container element for movie cards
 */
function handleWatchlistAction(e, container) {
  try {
    const button = e.currentTarget || e.target?.closest("[data-action]");
    if (!button) {
      console.warn("No button found for watchlist action");
      return;
    }

    const action = button.getAttribute("data-action");
    const imdbID = button.getAttribute("data-imdb-id");

    if (!action || !imdbID) {
      console.warn("Invalid action or IMDb ID");
      return;
    }

    if (action === "add") {
      // Get movie details from the container
      const movieCard = button.closest("[data-imdb-id]");
      if (!movieCard) {
        console.warn("Movie card not found");
        return;
      }

      const titleElement = movieCard.querySelector("h3");
      const movieData = {
        imdbID: imdbID,
        Title: titleElement ? titleElement.textContent : "Unknown Title",
      };

      if (saveToWatchlist(movieData)) {
        // Update button to show remove
        button.setAttribute("data-action", "remove");
        button.textContent = "－ REMOVE";
        button.className =
          "max-w-3xs text-red-500 hover:text-red-600 font-bold rounded cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2";
        button.setAttribute("aria-label", "Remove from watchlist");
      }
    } else if (action === "remove") {
      removeFromWatchlist(imdbID);

      // If on watchlist page, remove the movie card
      if (window.location.pathname.includes("watchlist.html")) {
        const movieCard = button.closest("[data-imdb-id]");
        if (movieCard && container) {
          movieCard.style.transition = "opacity 0.3s ease";
          movieCard.style.opacity = "0";
          setTimeout(() => {
            movieCard.remove();
            // Re-render if no movies left
            const remainingMovies = getWatchlist();
            if (remainingMovies.length === 0) {
              showEmptyState(container, true);
            }
          }, UI_CONFIG.FADE_DURATION);
        }
      } else {
        // On search page, just update button
        button.setAttribute("data-action", "add");
        button.textContent = "＋ SAVE";
        button.className =
          "max-w-3xs text-blue-500 hover:text-blue-600 font-bold rounded cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2";
        button.setAttribute("aria-label", "Add to watchlist");
      }
    }
  } catch (error) {
    console.error("Error handling watchlist action:", error);
    showToast(ERROR_MESSAGES.GENERIC_ERROR, "error");
  }
}

/**
 * Sets up event listeners for watchlist buttons using event delegation
 * @param {HTMLElement} container - Container element for movie cards
 */
function setupWatchlistListeners(container) {
  try {
    if (!container) {
      console.warn("Container not found for watchlist listeners");
      return;
    }

    // Click handler
    container.addEventListener("click", (e) => {
      const button = e.target.closest("[data-action]");
      if (button) {
        e.stopPropagation();
        handleWatchlistAction({ currentTarget: button }, container);
      }
    });

    // Keyboard support for watchlist buttons
    container.addEventListener("keydown", (e) => {
      const button = e.target.closest("[data-action]");
      if (button && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        e.stopPropagation();
        handleWatchlistAction({ currentTarget: button }, container);
      }
    });
  } catch (error) {
    console.error("Error setting up watchlist listeners:", error);
  }
}

/**
 * Loads and displays the watchlist on the watchlist page
 * @param {HTMLElement} container - Container element to render watchlist into
 */
function loadWatchlist(container) {
  try {
    if (!container) {
      console.error("Container element not found for watchlist");
      return;
    }

    const watchlist = getWatchlist();
    if (watchlist.length === 0) {
      showEmptyState(container, true);
    } else {
      renderMovies(watchlist, container, true);
    }
  } catch (error) {
    console.error("Error loading watchlist:", error);
    showErrorState(container, ERROR_MESSAGES.GENERIC_ERROR);
  }
}

/**
 * Initializes watchlist page functionality
 * @param {HTMLElement} container - Container element for watchlist
 */
function initWatchlistPage(container) {
  try {
    if (!container) {
      console.warn("Container not found for watchlist page");
      return;
    }

    // Setup event listeners
    setupWatchlistListeners(container);

    // Load watchlist on page load
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        loadWatchlist(container);
      });
    } else {
      loadWatchlist(container);
    }
  } catch (error) {
    console.error("Error initializing watchlist page:", error);
  }
}

