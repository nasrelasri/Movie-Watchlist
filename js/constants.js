/**
 * Application Constants and Configuration
 * @module constants
 */

/**
 * OMDb API configuration
 * @type {Object}
 */
const API_CONFIG = {
  /** API key for OMDb API */
  API_KEY: "67c0a3e7",
  
  /** Base URL for OMDb API */
  BASE_URL: "https://www.omdbapi.com",
  
  /** Search endpoint */
  SEARCH_ENDPOINT: "https://www.omdbapi.com/?apikey=67c0a3e7&s=",
  
  /** Details endpoint template */
  DETAILS_ENDPOINT: "https://www.omdbapi.com/?apikey=67c0a3e7&i=",
  
  /** Plot type for movie details (short or full) */
  PLOT_TYPE: "short"
};

/**
 * LocalStorage keys
 * @type {Object}
 */
const STORAGE_KEYS = {
  /** Key for storing watchlist in localStorage */
  WATCHLIST: "movieWatchlist"
};

/**
 * UI Configuration
 * @type {Object}
 */
const UI_CONFIG = {
  /** Debounce delay for search input in milliseconds */
  SEARCH_DEBOUNCE_DELAY: 300,
  
  /** Toast notification display duration in milliseconds */
  TOAST_DURATION: 3000,
  
  /** Animation duration for fade transitions in milliseconds */
  FADE_DURATION: 300,
  
  /** Number of skeleton loaders to show */
  SKELETON_COUNT: 3
};

/**
 * Error messages for user-friendly display
 * @type {Object}
 */
const ERROR_MESSAGES = {
  NETWORK_ERROR: "Unable to connect to the server. Please check your internet connection and try again.",
  API_ERROR: "We're having trouble fetching movie data. Please try again in a moment.",
  SEARCH_ERROR: "Something went wrong with your search. Please try a different search term.",
  DETAILS_ERROR: "Could not load movie details. Please try again.",
  STORAGE_ERROR: "Unable to save your watchlist. Your browser may not support local storage.",
  GENERIC_ERROR: "An unexpected error occurred. Please refresh the page and try again."
};

/**
 * Success messages
 * @type {Object}
 */
const SUCCESS_MESSAGES = {
  MOVIE_ADDED: "Movie added to watchlist!",
  MOVIE_REMOVED: "Movie removed from watchlist!",
  MOVIE_ALREADY_EXISTS: "Movie already in watchlist!"
};

/**
 * Performance configuration
 * @type {Object}
 */
const PERFORMANCE_CONFIG = {
  /** Enable image lazy loading */
  LAZY_LOAD_IMAGES: true,
  
  /** Intersection Observer root margin for lazy loading */
  LAZY_LOAD_ROOT_MARGIN: "50px",
  
  /** Intersection Observer threshold for lazy loading */
  LAZY_LOAD_THRESHOLD: 0.1
};

/**
 * Pagination configuration
 * @type {Object}
 */
const PAGINATION_CONFIG = {
  /** Number of items per page */
  ITEMS_PER_PAGE: 10,
  
  /** Maximum number of pages to show in pagination controls */
  MAX_PAGES_TO_SHOW: 5
};

