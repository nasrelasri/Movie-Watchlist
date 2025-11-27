/**
 * Pagination Module
 * Handles pagination for search results
 * @module pagination
 */

/**
 * Current page number
 * @type {number}
 */
let currentPage = 1;

/**
 * Total number of items
 * @type {number}
 */
let totalItems = 0;

/**
 * Total number of pages
 * @type {number}
 */
let totalPages = 0;

/**
 * Current items array
 * @type {Array}
 */
let currentItems = [];

/**
 * Callback function to render items
 * @type {Function|null}
 */
let renderCallback = null;

/**
 * Container element for pagination controls
 * @type {HTMLElement|null}
 */
let paginationContainer = null;

/**
 * Calculates total pages based on items and items per page
 * @param {number} itemsCount - Total number of items
 * @returns {number} Total number of pages
 */
function calculateTotalPages(itemsCount) {
  return Math.ceil(itemsCount / PAGINATION_CONFIG.ITEMS_PER_PAGE);
}

/**
 * Gets items for the current page
 * @param {Array} items - All items
 * @param {number} page - Page number (1-indexed)
 * @returns {Array} Items for the current page
 */
function getPageItems(items, page) {
  try {
    if (!items || !Array.isArray(items)) {
      return [];
    }

    const startIndex = (page - 1) * PAGINATION_CONFIG.ITEMS_PER_PAGE;
    const endIndex = startIndex + PAGINATION_CONFIG.ITEMS_PER_PAGE;
    return items.slice(startIndex, endIndex);
  } catch (error) {
    console.error("Error getting page items:", error);
    return [];
  }
}

/**
 * Renders pagination controls
 */
function renderPagination() {
  try {
    if (!paginationContainer) {
      return;
    }

    if (totalPages <= 1) {
      paginationContainer.innerHTML = "";
      return;
    }

    let paginationHTML = `
      <div class="pagination-controls flex flex-wrap items-center justify-center gap-2 mt-6 pt-6 border-t border-gray-200">
        <button 
          id="prevPageBtn" 
          class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          ${currentPage === 1 ? "disabled" : ""}
        >
          Previous
        </button>
    `;

    // Calculate page range to show
    let startPage = Math.max(1, currentPage - Math.floor(PAGINATION_CONFIG.MAX_PAGES_TO_SHOW / 2));
    let endPage = Math.min(totalPages, startPage + PAGINATION_CONFIG.MAX_PAGES_TO_SHOW - 1);
    
    // Adjust start page if we're near the end
    if (endPage - startPage < PAGINATION_CONFIG.MAX_PAGES_TO_SHOW - 1) {
      startPage = Math.max(1, endPage - PAGINATION_CONFIG.MAX_PAGES_TO_SHOW + 1);
    }

    // Show first page if not in range
    if (startPage > 1) {
      paginationHTML += `
        <button 
          class="page-btn px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          data-page="1"
        >1</button>
      `;
      if (startPage > 2) {
        paginationHTML += `<span class="px-2 text-gray-500">...</span>`;
      }
    }

    // Show page numbers in range
    for (let i = startPage; i <= endPage; i++) {
      paginationHTML += `
        <button 
          class="page-btn px-3 py-2 text-sm font-medium rounded-md transition-colors ${
            i === currentPage
              ? "bg-blue-500 text-white border border-blue-500"
              : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
          }"
          data-page="${i}"
        >${i}</button>
      `;
    }

    // Show last page if not in range
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        paginationHTML += `<span class="px-2 text-gray-500">...</span>`;
      }
      paginationHTML += `
        <button 
          class="page-btn px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          data-page="${totalPages}"
        >${totalPages}</button>
      `;
    }

    paginationHTML += `
        <button 
          id="nextPageBtn" 
          class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          ${currentPage === totalPages ? "disabled" : ""}
        >
          Next
        </button>
        <div class="text-sm text-gray-600 ml-4">
          Page ${currentPage} of ${totalPages}
        </div>
      </div>
    `;

    paginationContainer.innerHTML = paginationHTML;

    // Add event listeners
    const prevBtn = document.getElementById("prevPageBtn");
    const nextBtn = document.getElementById("nextPageBtn");
    const pageBtns = paginationContainer.querySelectorAll(".page-btn");

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (currentPage > 1) {
          goToPage(currentPage - 1);
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (currentPage < totalPages) {
          goToPage(currentPage + 1);
        }
      });
    }

    pageBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const page = parseInt(btn.getAttribute("data-page"));
        goToPage(page);
      });
    });
  } catch (error) {
    console.error("Error rendering pagination:", error);
  }
}

/**
 * Goes to a specific page
 * @param {number} page - Page number to go to
 */
function goToPage(page) {
  try {
    if (page < 1 || page > totalPages) {
      return;
    }

    currentPage = page;
    const pageItems = getPageItems(currentItems, currentPage);
    
    if (renderCallback) {
      renderCallback(pageItems);
    }

    renderPagination();
    
    // Scroll to top of results
    if (paginationContainer) {
      paginationContainer.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  } catch (error) {
    console.error("Error going to page:", error);
  }
}

/**
 * Initializes pagination
 * @param {Array} items - All items to paginate
 * @param {HTMLElement} container - Container element for pagination controls
 * @param {Function} callback - Callback function to render items
 */
function initPagination(items, container, callback) {
  try {
    if (!items || !Array.isArray(items)) {
      console.error("Invalid items array for pagination");
      return;
    }

    if (!container) {
      console.error("Container not found for pagination");
      return;
    }

    if (!callback || typeof callback !== "function") {
      console.error("Invalid callback function for pagination");
      return;
    }

    currentItems = items;
    totalItems = items.length;
    totalPages = calculateTotalPages(totalItems);
    currentPage = 1;
    paginationContainer = container;
    renderCallback = callback;

    // Render first page
    const pageItems = getPageItems(currentItems, currentPage);
    callback(pageItems);

    // Render pagination controls
    renderPagination();
  } catch (error) {
    console.error("Error initializing pagination:", error);
  }
}

/**
 * Updates pagination with new items
 * @param {Array} items - New items array
 */
function updatePagination(items) {
  try {
    if (!items || !Array.isArray(items)) {
      return;
    }

    currentItems = items;
    totalItems = items.length;
    totalPages = calculateTotalPages(totalItems);
    currentPage = 1;

    const pageItems = getPageItems(currentItems, currentPage);
    
    if (renderCallback) {
      renderCallback(pageItems);
    }

    renderPagination();
  } catch (error) {
    console.error("Error updating pagination:", error);
  }
}

/**
 * Resets pagination to first page
 */
function resetPagination() {
  currentPage = 1;
  if (paginationContainer && renderCallback) {
    const pageItems = getPageItems(currentItems, currentPage);
    renderCallback(pageItems);
    renderPagination();
  }
}

