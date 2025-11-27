/**
 * Search Module
 * Handles movie search functionality
 * @module search
 */

let searchTimeout;

/**
 * Debounces a function call
 * @param {Function} func - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Debounced function
 */
function debounceSearch(func, delay) {
  return function (...args) {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => func.apply(this, args), delay);
  };
}

/**
 * Fetches movies from the OMDb API based on search query
 * Uses cache to avoid unnecessary API calls
 * @param {string} query - Search query string
 * @param {HTMLElement} container - Container element to render results into
 */
async function fetchMovies(query, container) {
  try {
    if (!container) {
      console.error("Container element not found for search results");
      return;
    }

    if (!query || query.trim().length === 0) {
      showEmptyState(container, false);
      return;
    }

    // Check cache first
    const cachedResults = getCachedSearch(query);
    if (cachedResults) {
      // Render from cache with pagination if needed
      const paginationContainer = document.getElementById("paginationContainer");
      if (paginationContainer && cachedResults.length > PAGINATION_CONFIG.ITEMS_PER_PAGE) {
        initPagination(cachedResults, paginationContainer, (pageItems) => {
          renderMovies(pageItems, container, false);
        });
      } else {
        renderMovies(cachedResults, container, false);
        if (paginationContainer) {
          paginationContainer.innerHTML = "";
        }
      }
      return;
    }

    showLoadingSkeleton(container);

    const searchUrl = `${API_CONFIG.SEARCH_ENDPOINT}${encodeURIComponent(query.trim())}`;
    
    const res = await fetch(searchUrl);
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    const data = await res.json();

    if (data.Response === "True" && data.Search) {
      // Cache the results
      setCachedSearch(query, data.Search);
      
      // Initialize pagination if there are results
      const paginationContainer = document.getElementById("paginationContainer");
      if (paginationContainer && data.Search.length > PAGINATION_CONFIG.ITEMS_PER_PAGE) {
        initPagination(data.Search, paginationContainer, (pageItems) => {
          renderMovies(pageItems, container, false);
        });
      } else {
        // No pagination needed, render all results
        renderMovies(data.Search, container, false);
        if (paginationContainer) {
          paginationContainer.innerHTML = "";
        }
      }
    } else {
      // No results found
      showEmptyState(container, false);
      const paginationContainer = document.getElementById("paginationContainer");
      if (paginationContainer) {
        paginationContainer.innerHTML = "";
      }
    }
  } catch (error) {
    console.error("Error fetching movies:", error);
    
    // Provide user-friendly error message
    let errorMessage = ERROR_MESSAGES.SEARCH_ERROR;
    if (error.message.includes("Failed to fetch") || error.message.includes("NetworkError")) {
      errorMessage = ERROR_MESSAGES.NETWORK_ERROR;
    } else if (error.message.includes("HTTP error")) {
      errorMessage = ERROR_MESSAGES.API_ERROR;
    }
    
    showErrorState(container, errorMessage);
  }
}

/**
 * Handles search input and triggers movie fetch
 * @param {HTMLElement} searchInput - Search input element
 * @param {HTMLElement} container - Container element to render results into
 */
function handleSearch(searchInput, container) {
  try {
    if (!searchInput || !container) {
      console.error("Search input or container not found");
      return;
    }

    const query = searchInput.value.trim();
    
    if (query.length === 0) {
      // Show initial state
      container.innerHTML = `
        <img 
          src="assets/no-data-initial.png" 
          alt="Movie Watchlist" 
          class="w-3xs h-auto mx-auto"
        >
      `;
      return;
    }
    
    fetchMovies(query, container);
  } catch (error) {
    console.error("Error in handleSearch:", error);
    if (container) {
      showErrorState(container, ERROR_MESSAGES.GENERIC_ERROR);
    }
  }
}

/**
 * Initializes search functionality
 * @param {HTMLElement} searchInput - Search input element
 * @param {HTMLElement} searchBtn - Search button element
 * @param {HTMLElement} container - Container element for results
 */
function initSearch(searchInput, searchBtn, container) {
  try {
    if (!searchInput || !searchBtn || !container) {
      console.warn("Search elements not found, search functionality disabled");
      return;
    }

    // Debounced search on input
    const debouncedSearch = debounceSearch(
      () => handleSearch(searchInput, container),
      UI_CONFIG.SEARCH_DEBOUNCE_DELAY
    );
    
    searchInput.addEventListener("input", debouncedSearch);

    // Click search button
    searchBtn.addEventListener("click", () => {
      clearTimeout(searchTimeout); // Cancel debounce
      handleSearch(searchInput, container);
    });

    // Enter key to search (improved)
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        clearTimeout(searchTimeout); // Cancel debounce
        handleSearch(searchInput, container);
      }
    });

    // Keyboard navigation: Escape to clear search
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        searchInput.value = "";
        searchInput.blur();
        handleSearch(searchInput, container);
      }
    });
  } catch (error) {
    console.error("Error initializing search:", error);
  }
}

