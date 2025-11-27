/**
 * Rendering Module
 * Handles rendering of movie cards and search results
 * @module render
 */

/**
 * Renders movie cards in the container
 * @param {Array<Object>} movies - Array of movie objects to render
 * @param {HTMLElement} container - Container element to render into
 * @param {boolean} isWatchlistPage - Whether this is the watchlist page
 */
function renderMovies(movies, container, isWatchlistPage = false) {
  try {
    if (!container) {
      console.error("Container element not found for rendering movies");
      return;
    }

    // Show empty state if no movies
    if (!movies || movies.length === 0) {
      showEmptyState(container, isWatchlistPage);
      return;
    }

    // Fetch detailed information for each movie
    // Check cache first, only fetch missing data
    Promise.all(
      movies.map(async (movie) => {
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
          // Return a basic movie object if fetch fails
          return {
            ...movie,
            Error: "Failed to fetch details"
          };
        }
      })
    )
      .then((detailsArr) => {
        // Filter out movies that failed to load
        const validMovies = detailsArr.filter(
          (movie) => !movie.Error && movie.Response !== "False"
        );

        if (validMovies.length === 0) {
          showErrorState(container, ERROR_MESSAGES.DETAILS_ERROR);
          return;
        }

        container.innerHTML = validMovies
          .map((details) => {
            const inWatchlist = isInWatchlist(details.imdbID);
            const buttonText = isWatchlistPage
              ? "－ REMOVE"
              : inWatchlist
              ? "－ REMOVE"
              : "＋ SAVE";
            const buttonClass = isWatchlistPage || inWatchlist
              ? "text-red-500 hover:text-red-600"
              : "text-blue-500 hover:text-blue-600";
            const buttonAction = isWatchlistPage || inWatchlist
              ? "remove"
              : "add";

            // Escape HTML to prevent XSS
            const escapeHtml = (text) => {
              const div = document.createElement("div");
              div.textContent = text;
              return div.innerHTML;
            };

            const title = escapeHtml(details.Title || "Unknown Title");
            const genre = details.Genre !== "N/A" ? escapeHtml(details.Genre) : "";
            const rating = details.imdbRating !== "N/A" ? escapeHtml(details.imdbRating) : "N/A";
            const runtime = details.Runtime !== "N/A" ? escapeHtml(details.Runtime) : "";
            const plot = details.Plot !== "N/A" ? escapeHtml(details.Plot) : "";
            const poster = details.Poster !== "N/A" ? details.Poster : "assets/NA.png";
            const placeholderSrc = "assets/NA.png";
            const useLazyLoad = poster !== placeholderSrc && PERFORMANCE_CONFIG.LAZY_LOAD_IMAGES;

            return `
              <div class="w-full max-w-4xl mx-auto flex flex-col gap-0 py-6 border-b border-gray-300 last:border-b-0" data-imdb-id="${
                details.imdbID
              }">
                  <div class="flex flex-row gap-6 items-start">
                      <img 
                        src="${useLazyLoad ? placeholderSrc : poster}" 
                        alt="${title} poster" 
                        class="w-28 h-40 object-cover rounded border flex-shrink-0 ${useLazyLoad ? 'lazy-image' : ''}" 
                        loading="lazy" 
                        ${useLazyLoad ? `data-src="${poster}"` : ''}
                        onerror="this.src='assets/NA.png'; this.onerror=null;"
                        decoding="async"
                      >
                      <div class="flex flex-col flex-1 min-w-0">
                          <div class="flex flex-row items-center justify-between flex-wrap gap-2">
                              <h3 class="text-lg font-semibold text-gray-800 truncate">${title}</h3>
                          </div>
                          ${genre ? `<p class="text-left text-gray-700 text-sm">${genre}</p>` : ""}
                          <div class="flex flex-row flex-wrap gap-4 justify-between items-center text-sm text-gray-600 mt-3 mb-4">
                              <span class="text-yellow-500 font-medium text-base flex-shrink-0">⭐ ${rating}</span>
                              ${runtime ? `<span>${runtime}</span>` : ""}
                              <button 
                                class="max-w-3xs ${buttonClass} font-bold rounded cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2" 
                                data-action="${buttonAction}"
                                data-imdb-id="${details.imdbID}"
                                aria-label="${buttonAction === "add" ? "Add to watchlist" : "Remove from watchlist"}"
                                tabindex="0"
                              >${buttonText}</button>
                          </div>
                          ${plot ? `<p class="text-gray-700 text-sm mt-1 line-clamp-3 text-left">${plot}</p>` : ""}
                      </div>
                  </div>
              </div>
            `;
          })
          .join("");

        // Initialize lazy loading for newly rendered images
        if (typeof observeImagesInContainer === "function") {
          observeImagesInContainer(container);
        }
      })
      .catch((error) => {
        console.error("Error rendering movies:", error);
        showErrorState(container, ERROR_MESSAGES.DETAILS_ERROR);
      });
  } catch (error) {
    console.error("Error in renderMovies:", error);
    showErrorState(container, ERROR_MESSAGES.GENERIC_ERROR);
  }
}

