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
        // Update button to show remove (preserve existing classes)
        button.setAttribute("data-action", "remove");
        button.textContent = "－ REMOVE";
        button.className = button.className
          .replace("text-blue-500", "text-red-500")
          .replace("hover:text-blue-600", "hover:text-red-600");
        button.setAttribute("aria-label", "Remove from watchlist");
      }
    } else if (action === "remove") {
      removeFromWatchlist(imdbID);

      // If on watchlist page, remove the movie card and re-render
      if (window.location.pathname.includes("watchlist.html")) {
        // Re-render watchlist with filter/sort applied
        renderWatchlistWithFilterSort(container);
      } else {
        // On search page, just update button (preserve existing classes)
        button.setAttribute("data-action", "add");
        button.textContent = "＋ SAVE";
        button.className = button.className
          .replace("text-red-500", "text-blue-500")
          .replace("hover:text-red-600", "hover:text-blue-600");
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
 * Loads movie details for watchlist items
 * @param {Array<Object>} watchlist - Array of watchlist items
 * @returns {Promise<Array<Object>>} Promise resolving to array of movie details
 */
async function loadWatchlistDetails(watchlist) {
  try {
    const detailsPromises = watchlist.map(async (movie) => {
      // Check cache first
      const cachedDetails = getCachedDetails(movie.imdbID);
      if (cachedDetails) {
        return cachedDetails;
      }

      // Fetch from API if not in cache
      try {
        const res = await fetch(
          `${API_CONFIG.DETAILS_ENDPOINT}${movie.imdbID}&plot=${API_CONFIG.PLOT_TYPE}`
        );
        
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        const details = await res.json();
        
        // Cache the details
        if (details && details.Response !== "False") {
          setCachedDetails(movie.imdbID, details);
        }
        
        return details;
      } catch (error) {
        console.error(`Error fetching details for ${movie.imdbID}:`, error);
        return null;
      }
    });

    const details = await Promise.all(detailsPromises);
    return details.filter((detail) => detail && detail.Response !== "False");
  } catch (error) {
    console.error("Error loading watchlist details:", error);
    return [];
  }
}

/**
 * Renders watchlist with filter and sort applied
 * @param {HTMLElement} container - Container element to render watchlist into
 */
async function renderWatchlistWithFilterSort(container) {
  try {
    if (!container) {
      console.error("Container element not found for watchlist");
      return;
    }

    const watchlist = getWatchlist();
    if (watchlist.length === 0) {
      showEmptyState(container, true);
      updateMovieCount(0, 0);
      return;
    }

    // Load details for all watchlist items
    const details = await loadWatchlistDetails(watchlist);
    
    if (details.length === 0) {
      showEmptyState(container, true);
      updateMovieCount(0, 0);
      return;
    }

    // Apply filter and sort
    const filteredAndSorted = applyFilterAndSort(
      details,
      getCurrentSortOption(),
      getCurrentFilterOption()
    );

    updateMovieCount(details.length, filteredAndSorted.length);

    if (filteredAndSorted.length === 0) {
      container.innerHTML = `
        <div class="max-w-lg mx-auto py-12">
          <p class="text-xl text-gray-500 mb-2">No movies match your filter.</p>
          <p class="text-gray-400">Try adjusting your filter criteria.</p>
        </div>
      `;
      return;
    }

    renderMovies(filteredAndSorted, container, true);
  } catch (error) {
    console.error("Error rendering watchlist with filter/sort:", error);
    showErrorState(container, ERROR_MESSAGES.GENERIC_ERROR);
  }
}

/**
 * Loads and displays the watchlist on the watchlist page
 * @param {HTMLElement} container - Container element to render watchlist into
 */
function loadWatchlist(container) {
  renderWatchlistWithFilterSort(container);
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

    // Initialize filter and sort
    initFilterSort(container, () => {
      renderWatchlistWithFilterSort(container);
    });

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

