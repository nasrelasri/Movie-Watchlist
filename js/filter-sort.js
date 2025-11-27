/**
 * Filter and Sort Module
 * Handles filtering and sorting of watchlist movies
 * @module filter-sort
 */

/**
 * Sort options
 * @type {Object}
 */
const SORT_OPTIONS = {
  RATING_DESC: "rating-desc",
  RATING_ASC: "rating-asc",
  YEAR_DESC: "year-desc",
  YEAR_ASC: "year-asc",
  TITLE_ASC: "title-asc",
  TITLE_DESC: "title-desc"
};

/**
 * Current sort option
 * @type {string}
 */
let currentSortOption = SORT_OPTIONS.RATING_DESC;

/**
 * Current filter option
 * @type {string}
 */
let currentFilterOption = "all";

/**
 * Sorts movies based on the selected sort option
 * @param {Array<Object>} movies - Array of movie objects
 * @param {string} sortOption - Sort option to apply
 * @returns {Array<Object>} Sorted array of movies
 */
function sortMovies(movies, sortOption) {
  try {
    if (!movies || !Array.isArray(movies)) {
      return [];
    }

    const sorted = [...movies];

    switch (sortOption) {
      case SORT_OPTIONS.RATING_DESC:
        return sorted.sort((a, b) => {
          const ratingA = parseFloat(a.imdbRating || 0) || 0;
          const ratingB = parseFloat(b.imdbRating || 0) || 0;
          return ratingB - ratingA;
        });

      case SORT_OPTIONS.RATING_ASC:
        return sorted.sort((a, b) => {
          const ratingA = parseFloat(a.imdbRating || 0) || 0;
          const ratingB = parseFloat(b.imdbRating || 0) || 0;
          return ratingA - ratingB;
        });

      case SORT_OPTIONS.YEAR_DESC:
        return sorted.sort((a, b) => {
          const yearA = parseInt(a.Year || 0) || 0;
          const yearB = parseInt(b.Year || 0) || 0;
          return yearB - yearA;
        });

      case SORT_OPTIONS.YEAR_ASC:
        return sorted.sort((a, b) => {
          const yearA = parseInt(a.Year || 0) || 0;
          const yearB = parseInt(b.Year || 0) || 0;
          return yearA - yearB;
        });

      case SORT_OPTIONS.TITLE_ASC:
        return sorted.sort((a, b) => {
          const titleA = (a.Title || "").toLowerCase();
          const titleB = (b.Title || "").toLowerCase();
          return titleA.localeCompare(titleB);
        });

      case SORT_OPTIONS.TITLE_DESC:
        return sorted.sort((a, b) => {
          const titleA = (a.Title || "").toLowerCase();
          const titleB = (b.Title || "").toLowerCase();
          return titleB.localeCompare(titleA);
        });

      default:
        return sorted;
    }
  } catch (error) {
    console.error("Error sorting movies:", error);
    return movies;
  }
}

/**
 * Filters movies based on rating threshold
 * @param {Array<Object>} movies - Array of movie objects
 * @param {string} filterOption - Filter option to apply
 * @returns {Array<Object>} Filtered array of movies
 */
function filterMovies(movies, filterOption) {
  try {
    if (!movies || !Array.isArray(movies)) {
      return [];
    }

    if (filterOption === "all") {
      return movies;
    }

    const threshold = parseFloat(filterOption);
    if (isNaN(threshold)) {
      return movies;
    }

    return movies.filter((movie) => {
      const rating = parseFloat(movie.imdbRating || 0) || 0;
      return rating >= threshold;
    });
  } catch (error) {
    console.error("Error filtering movies:", error);
    return movies;
  }
}

/**
 * Applies both filter and sort to movies
 * @param {Array<Object>} movies - Array of movie objects
 * @param {string} sortOption - Sort option
 * @param {string} filterOption - Filter option
 * @returns {Array<Object>} Filtered and sorted array
 */
function applyFilterAndSort(movies, sortOption, filterOption) {
  try {
    let result = [...movies];
    
    // Apply filter first
    result = filterMovies(result, filterOption);
    
    // Then apply sort
    result = sortMovies(result, sortOption);
    
    return result;
  } catch (error) {
    console.error("Error applying filter and sort:", error);
    return movies;
  }
}

/**
 * Renders filter and sort controls
 * @param {HTMLElement} container - Container element to render controls into
 */
function renderFilterSortControls(container) {
  try {
    if (!container) {
      console.error("Container not found for filter/sort controls");
      return;
    }

    const controlsHTML = `
      <div class="filter-sort-controls mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div class="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div class="flex flex-col sm:flex-row gap-3 sm:gap-4 flex-1 w-full sm:w-auto">
            <label class="flex items-center gap-2 text-sm font-medium text-gray-700">
              <span>Filter by Rating:</span>
              <select id="filterSelect" class="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                <option value="all">All Movies</option>
                <option value="8">8.0+ ⭐</option>
                <option value="7">7.0+ ⭐</option>
                <option value="6">6.0+ ⭐</option>
                <option value="5">5.0+ ⭐</option>
              </select>
            </label>
            
            <label class="flex items-center gap-2 text-sm font-medium text-gray-700">
              <span>Sort by:</span>
              <select id="sortSelect" class="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                <option value="${SORT_OPTIONS.RATING_DESC}">Rating (High to Low)</option>
                <option value="${SORT_OPTIONS.RATING_ASC}">Rating (Low to High)</option>
                <option value="${SORT_OPTIONS.YEAR_DESC}">Year (Newest First)</option>
                <option value="${SORT_OPTIONS.YEAR_ASC}">Year (Oldest First)</option>
                <option value="${SORT_OPTIONS.TITLE_ASC}">Title (A-Z)</option>
                <option value="${SORT_OPTIONS.TITLE_DESC}">Title (Z-A)</option>
              </select>
            </label>
          </div>
          <div class="text-sm text-gray-600" id="movieCount">
            <!-- Movie count will be updated here -->
          </div>
        </div>
      </div>
    `;

    container.insertAdjacentHTML("beforebegin", controlsHTML);
  } catch (error) {
    console.error("Error rendering filter/sort controls:", error);
  }
}

/**
 * Updates movie count display
 * @param {number} total - Total number of movies
 * @param {number} filtered - Number of filtered movies
 */
function updateMovieCount(total, filtered) {
  try {
    const countElement = document.getElementById("movieCount");
    if (countElement) {
      if (filtered === total) {
        countElement.textContent = `${total} movie${total !== 1 ? "s" : ""}`;
      } else {
        countElement.textContent = `${filtered} of ${total} movie${total !== 1 ? "s" : ""}`;
      }
    }
  } catch (error) {
    console.error("Error updating movie count:", error);
  }
}

/**
 * Initializes filter and sort functionality
 * @param {HTMLElement} container - Container element for movies
 * @param {Function} renderCallback - Callback function to re-render movies
 */
function initFilterSort(container, renderCallback) {
  try {
    if (!container || !renderCallback) {
      console.warn("Container or render callback not provided for filter/sort");
      return;
    }

    // Render controls
    renderFilterSortControls(container);

    // Setup event listeners
    const filterSelect = document.getElementById("filterSelect");
    const sortSelect = document.getElementById("sortSelect");

    if (filterSelect) {
      filterSelect.value = currentFilterOption;
      filterSelect.addEventListener("change", (e) => {
        currentFilterOption = e.target.value;
        renderCallback();
      });
    }

    if (sortSelect) {
      sortSelect.value = currentSortOption;
      sortSelect.addEventListener("change", (e) => {
        currentSortOption = e.target.value;
        renderCallback();
      });
    }
  } catch (error) {
    console.error("Error initializing filter/sort:", error);
  }
}

/**
 * Gets current sort option
 * @returns {string} Current sort option
 */
function getCurrentSortOption() {
  return currentSortOption;
}

/**
 * Gets current filter option
 * @returns {string} Current filter option
 */
function getCurrentFilterOption() {
  return currentFilterOption;
}

