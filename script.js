// --- Movie Search Functionality ---

const apiKey = "67c0a3e7";
const searchInput = document.getElementById("movie-search");
const searchBtn = document.getElementById("search-btn");
const moviesContainer = document.getElementById("moviesContainer");

// --- Watchlist Storage Management ---
function getWatchlist() {
  const watchlist = localStorage.getItem("movieWatchlist");
  return watchlist ? JSON.parse(watchlist) : [];
}

function saveToWatchlist(movie) {
  const watchlist = getWatchlist();
  // Prevent duplicates
  if (!watchlist.find((m) => m.imdbID === movie.imdbID)) {
    watchlist.push(movie);
    localStorage.setItem("movieWatchlist", JSON.stringify(watchlist));
    showToast("Movie added to watchlist!", "success");
    return true;
  } else {
    showToast("Movie already in watchlist!", "info");
    return false;
  }
}

function removeFromWatchlist(imdbID) {
  const watchlist = getWatchlist();
  const filtered = watchlist.filter((m) => m.imdbID !== imdbID);
  localStorage.setItem("movieWatchlist", JSON.stringify(filtered));
  showToast("Movie removed from watchlist!", "success");
  return filtered;
}

function isInWatchlist(imdbID) {
  const watchlist = getWatchlist();
  return watchlist.some((m) => m.imdbID === imdbID);
}

// --- Toast Notifications ---
function showToast(message, type = "success") {
  // Remove existing toast if any
  const existingToast = document.getElementById("toast");
  if (existingToast) {
    existingToast.remove();
  }

  const toast = document.createElement("div");
  toast.id = "toast";
  const bgColor = type === "success" ? "bg-green-500" : "bg-blue-500";
  toast.className = `fixed top-4 right-4 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-50 transform transition-all duration-300 ease-in-out`;
  toast.textContent = message;
  toast.setAttribute("role", "alert");
  toast.setAttribute("aria-live", "polite");

  document.body.appendChild(toast);

  // Animate in
  setTimeout(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateY(0)";
  }, 10);

  // Remove after 3 seconds
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(-20px)";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// --- Loading Skeleton ---
function showLoadingSkeleton() {
  moviesContainer.innerHTML = `
    <div class="w-full max-w-4xl mx-auto space-y-6">
      ${Array(3)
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
}

// --- Render Movies ---
function renderMovies(movies, isWatchlistPage = false) {
  if (!movies || movies.length === 0) {
    if (isWatchlistPage) {
      moviesContainer.innerHTML = `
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
      moviesContainer.innerHTML = `
        <div class="max-w-lg mx-auto py-12">
          <p class="text-xl text-gray-500 mb-2">No movies found.</p>
          <p class="text-gray-400">Try another search term.</p>
        </div>
      `;
    }
    return;
  }

  Promise.all(
    movies.map((movie) =>
      fetch(
        `https://www.omdbapi.com/?apikey=${apiKey}&i=${movie.imdbID}&plot=short`
      ).then((res) => res.json())
    )
  )
    .then((detailsArr) => {
      moviesContainer.innerHTML = detailsArr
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

          return `
            <div class="w-full max-w-4xl mx-auto flex flex-col gap-0 py-6 border-b border-gray-300 last:border-b-0" data-imdb-id="${
              details.imdbID
            }">
                <div class="flex flex-row gap-6 items-start">
                    <img src="${
                      details.Poster !== "N/A"
                        ? details.Poster
                        : "assets/NA.png"
                    }" alt="${
            details.Title
          } poster" class="w-28 h-40 object-cover rounded border flex-shrink-0" loading="lazy">
                    <div class="flex flex-col flex-1 min-w-0">
                        <div class="flex flex-row items-center justify-between flex-wrap gap-2">
                            <h3 class="text-lg font-semibold text-gray-800 truncate">${
                              details.Title
                            }</h3>
                        </div>
                        <p class="text-left text-gray-700 text-sm">${
                          details.Genre !== "N/A" ? details.Genre : ""
                        }</p>
                        <div class="flex flex-row flex-wrap gap-4 justify-between items-center text-sm text-gray-600 mt-3 mb-4">
                            <span class="text-yellow-500 font-medium text-base flex-shrink-0">⭐ ${
                              details.imdbRating !== "N/A"
                                ? details.imdbRating
                                : "N/A"
                            }</span>
                            <span>${
                              details.Runtime !== "N/A" ? details.Runtime : ""
                            }</span>
                            <button 
                              class="max-w-3xs ${buttonClass} font-bold rounded cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2" 
                              data-action="${buttonAction}"
                              data-imdb-id="${details.imdbID}"
                              aria-label="${buttonAction === "add" ? "Add to watchlist" : "Remove from watchlist"}"
                              tabindex="0"
                            >${buttonText}</button>
                        </div>
                        <p class="text-gray-700 text-sm mt-1 line-clamp-3 text-left">${
                          details.Plot !== "N/A" ? details.Plot : ""
                        }</p>
                    </div>
                </div>
            </div>
        `;
        })
        .join("");
    })
    .catch(() => {
      moviesContainer.innerHTML = `
        <div class="max-w-lg mx-auto py-12">
          <p class="text-red-500 text-lg mb-2">Error fetching movie details.</p>
          <p class="text-gray-400">Please try again later.</p>
        </div>
      `;
    });
}

// --- Handle Watchlist Actions ---
function handleWatchlistAction(e) {
  const button = e.currentTarget || e.target.closest("[data-action]");
  if (!button) return;
  
  const action = button.getAttribute("data-action");
  const imdbID = button.getAttribute("data-imdb-id");

  if (!action || !imdbID) return;

  if (action === "add") {
    // Get movie details from the container
    const movieCard = button.closest("[data-imdb-id]");
    if (!movieCard) return;
    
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
      if (movieCard) {
        movieCard.style.transition = "opacity 0.3s ease";
        movieCard.style.opacity = "0";
        setTimeout(() => {
          movieCard.remove();
          // Re-render if no movies left
          const remainingMovies = getWatchlist();
          if (remainingMovies.length === 0) {
            renderMovies([], true);
          }
        }, 300);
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
}

// --- Search Functionality with Debounce ---
let searchTimeout;
function debounceSearch(func, delay) {
  return function (...args) {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => func.apply(this, args), delay);
  };
}

async function fetchMovies(query) {
  showLoadingSkeleton();
  try {
    const res = await fetch(
      `https://www.omdbapi.com/?apikey=${apiKey}&s=${encodeURIComponent(query)}`
    );
    const data = await res.json();
    if (data.Response === "True") {
      renderMovies(data.Search);
    } else {
      renderMovies([]);
    }
  } catch (err) {
    moviesContainer.innerHTML = `
      <div class="max-w-lg mx-auto py-12">
        <p class="text-red-500 text-lg mb-2">Error fetching movies.</p>
        <p class="text-gray-400">Please check your connection and try again.</p>
      </div>
    `;
  }
}

function handleSearch() {
  const query = searchInput.value.trim();
  if (query.length === 0) {
    // Show initial state
    moviesContainer.innerHTML = `
      <img 
        src="assets/no-data-initial.png" 
        alt="Movie Watchlist" 
        class="w-3xs h-auto mx-auto"
      >
    `;
    return;
  }
  fetchMovies(query);
}

// --- Event Listeners ---
if (searchInput && searchBtn) {
  // Debounced search on input
  const debouncedSearch = debounceSearch(handleSearch, 300);
  searchInput.addEventListener("input", debouncedSearch);

  // Click search button
  searchBtn.addEventListener("click", handleSearch);

  // Enter key to search (improved)
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      clearTimeout(searchTimeout); // Cancel debounce
      handleSearch();
    }
  });

  // Keyboard navigation: Escape to clear search
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      searchInput.value = "";
      searchInput.blur();
      handleSearch();
    }
  });
}

// --- Watchlist Button Event Delegation ---
// Use event delegation so it works with dynamically created content
function setupWatchlistListeners() {
  const container = document.getElementById("moviesContainer");
  if (container) {
    container.addEventListener("click", (e) => {
      const button = e.target.closest("[data-action]");
      if (button) {
        e.stopPropagation();
        handleWatchlistAction({ currentTarget: button });
      }
    });

    // Keyboard support for watchlist buttons
    container.addEventListener("keydown", (e) => {
      const button = e.target.closest("[data-action]");
      if (button && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        e.stopPropagation();
        handleWatchlistAction({ currentTarget: button });
      }
    });
  }
}

// Setup listeners when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupWatchlistListeners);
} else {
  setupWatchlistListeners();
}

// --- Watchlist Page Functionality ---
if (window.location.pathname.includes("watchlist.html")) {
  function loadWatchlist() {
    const watchlist = getWatchlist();
    if (watchlist.length === 0) {
      renderMovies([], true);
    } else {
      renderMovies(watchlist, true);
    }
  }

  // Load watchlist on page load
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadWatchlist);
  } else {
    loadWatchlist();
  }
}
