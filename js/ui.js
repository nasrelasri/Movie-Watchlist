/**
 * UI Utilities Module
 * Handles toast notifications, loading states, and empty states
 * @module ui
 */

/**
 * Displays a toast notification to the user
 * @param {string} message - Message to display
 * @param {string} type - Type of toast: "success", "error", or "info"
 */
function showToast(message, type = "success") {
  try {
    // Remove existing toast if any
    const existingToast = document.getElementById("toast");
    if (existingToast) {
      existingToast.remove();
    }

    const toast = document.createElement("div");
    toast.id = "toast";
    
    // Set background color based on type
    let bgColor;
    switch (type) {
      case "success":
        bgColor = "bg-green-500";
        break;
      case "error":
        bgColor = "bg-red-500";
        break;
      case "info":
        bgColor = "bg-blue-500";
        break;
      default:
        bgColor = "bg-green-500";
    }
    
    toast.className = `fixed top-4 right-4 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-50 transform transition-all duration-300 ease-in-out opacity-0 -translate-y-4`;
    toast.textContent = message;
    toast.setAttribute("role", "alert");
    toast.setAttribute("aria-live", "polite");

    document.body.appendChild(toast);

    // Animate in
    setTimeout(() => {
      toast.style.opacity = "1";
      toast.style.transform = "translateY(0)";
    }, 10);

    // Remove after configured duration
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(-20px)";
      setTimeout(() => {
        if (toast.parentNode) {
          toast.remove();
        }
      }, UI_CONFIG.FADE_DURATION);
    }, UI_CONFIG.TOAST_DURATION);
  } catch (error) {
    console.error("Error showing toast:", error);
    // Fallback to alert if toast fails
    alert(message);
  }
}

/**
 * Displays a loading skeleton animation
 * @param {HTMLElement} container - Container element to display skeleton in
 */
function showLoadingSkeleton(container) {
  try {
    if (!container) {
      console.error("Container element not found for loading skeleton");
      return;
    }

    container.innerHTML = `
      <div class="w-full max-w-4xl mx-auto space-y-6">
        ${Array(UI_CONFIG.SKELETON_COUNT)
          .fill(0)
          .map(
            () => `
          <div class="flex flex-row gap-6 items-start py-6 border-b border-gray-300 animate-pulse">
            <div class="w-28 h-40 bg-gray-300 rounded border flex-shrink-0"></div>
            <div class="flex flex-col flex-1 min-w-0 space-y-3">
              <div class="h-6 bg-gray-300 rounded w-3/4"></div>
              <div class="h-4 bg-gray-300 rounded w-1/2"></div>
              <div class="h-4 bg-gray-300 rounded w-1/4"></div>
              <div class="h-4 bg-gray-300 rounded w-full"></div>
              <div class="h-4 bg-gray-300 rounded w-5/6"></div>
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    `;
  } catch (error) {
    console.error("Error showing loading skeleton:", error);
    if (container) {
      container.innerHTML = '<p class="text-gray-400">Loading...</p>';
    }
  }
}

/**
 * Displays an empty state message
 * @param {HTMLElement} container - Container element to display empty state in
 * @param {boolean} isWatchlistPage - Whether this is the watchlist page
 */
function showEmptyState(container, isWatchlistPage = false) {
  try {
    if (!container) {
      console.error("Container element not found for empty state");
      return;
    }

    if (isWatchlistPage) {
      container.innerHTML = `
        <div class="max-w-lg mx-auto py-12">
          <img 
            src="assets/no-data-initial.png" 
            alt="Empty watchlist" 
            class="w-3xs h-auto mx-auto mb-6"
          >
          <h2 class="text-2xl text-gray-500 mb-2">
            Your watchlist is looking empty!
          </h2>
          <p class="text-gray-400 mb-6">
            Go find some good movies then come back here.
          </p>
          <a href="index.html" class="inline-block px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors">
            Find Movies
          </a>
        </div>
      `;
    } else {
      container.innerHTML = `
        <div class="max-w-lg mx-auto py-12">
          <p class="text-xl text-gray-500 mb-2">No movies found.</p>
          <p class="text-gray-400">Try another search term.</p>
        </div>
      `;
    }
  } catch (error) {
    console.error("Error showing empty state:", error);
    if (container) {
      container.innerHTML = '<p class="text-gray-500">No results found.</p>';
    }
  }
}

/**
 * Displays an error state message
 * @param {HTMLElement} container - Container element to display error in
 * @param {string} message - Error message to display
 */
function showErrorState(container, message) {
  try {
    if (!container) {
      console.error("Container element not found for error state");
      return;
    }

    container.innerHTML = `
      <div class="max-w-lg mx-auto py-12">
        <p class="text-red-500 text-lg mb-2">${message}</p>
        <p class="text-gray-400">Please try again later.</p>
      </div>
    `;
  } catch (error) {
    console.error("Error showing error state:", error);
    if (container) {
      container.innerHTML = '<p class="text-red-500">An error occurred.</p>';
    }
  }
}

