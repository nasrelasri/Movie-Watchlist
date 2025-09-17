// --- Movie Search Functionality ---

const apiKey = "67c0a3e7";
const searchInput = document.getElementById("movie-search");
const searchBtn = document.getElementById("search-btn");
const moviesContainer = document.getElementById("moviesContainer");

function renderMovies(movies) {
  if (!movies || movies.length === 0) {
    moviesContainer.innerHTML = `
            <p class="mt-4 text-gray-500">No movies found. Try another search.</p>`;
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
        .map(
          (details) => `
            <div class="w-full max-w-4xl mx-auto flex flex-col gap-0 py-6 border-b border-gray-300 last:border-b-0">
                <div class="flex flex-row gap-6 items-start">
                    <img src="${
                      details.Poster !== "N/A"
                        ? details.Poster
                        : "assets/NA.png"
                    }" alt="${
            details.Title
          }" class="w-28 h-40 object-cover rounded border flex-shrink-0">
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
                            <button class="max-w-3xs text-blue-500 font-bold rounded cursor-pointer hover:text-blue-400 transition-colors">＋ SAVE</button>
                        </div>
                        <p class="text-gray-700 text-sm mt-1 line-clamp-3 text-left">${
                          details.Plot !== "N/A" ? details.Plot : ""
                        }</p>
                    </div>
                </div>
            </div>
        `
        )
        .join("");
    })
    .catch(() => {
      moviesContainer.innerHTML =
        '<p class="text-red-500">Error fetching movie details. Please try again.</p>';
    });
}

async function fetchMovies(query) {
  moviesContainer.innerHTML = '<p class="text-gray-400">Searching...</p>';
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
    moviesContainer.innerHTML =
      '<p class="text-red-500">Error fetching movies. Please try again.</p>';
  }
}

function handleSearch() {
  const query = searchInput.value.trim();
  if (query.length === 0) return;
  fetchMovies(query);
}

searchBtn.addEventListener("click", handleSearch);
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleSearch();
});
