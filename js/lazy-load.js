/**
 * Lazy Loading Module
 * Handles lazy loading of images using Intersection Observer
 * @module lazy-load
 */

/**
 * Intersection Observer instance for lazy loading
 * @type {IntersectionObserver|null}
 */
let imageObserver = null;

/**
 * Initializes lazy loading for images
 */
function initLazyLoading() {
  try {
    // Check if Intersection Observer is supported
    if (!("IntersectionObserver" in window)) {
      console.warn("Intersection Observer not supported, using native lazy loading");
      return;
    }

    // Create Intersection Observer
    imageObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target;
            const dataSrc = img.getAttribute("data-src");
            
            if (dataSrc) {
              // Load the actual image
              img.src = dataSrc;
              img.removeAttribute("data-src");
              
              // Add loaded class for styling
              img.classList.add("lazy-loaded");
              
              // Handle load error
              img.onerror = function() {
                this.src = "assets/NA.png";
                this.onerror = null;
              };
            }
            
            imageObserver.unobserve(img);
          }
        });
      },
      {
        rootMargin: PERFORMANCE_CONFIG.LAZY_LOAD_ROOT_MARGIN,
        threshold: PERFORMANCE_CONFIG.LAZY_LOAD_THRESHOLD
      }
    );

    // Observe existing images
    observeImages();
  } catch (error) {
    console.error("Error initializing lazy loading:", error);
  }
}

/**
 * Observes all lazy-load images in the document
 */
function observeImages() {
  try {
    if (!imageObserver) {
      return;
    }

    const lazyImages = document.querySelectorAll("img.lazy-image");
    lazyImages.forEach((img) => {
      // Only observe if image hasn't been loaded yet
      if (img.getAttribute("data-src")) {
        imageObserver.observe(img);
      }
    });
  } catch (error) {
    console.error("Error observing images:", error);
  }
}

/**
 * Observes images in a specific container
 * Useful after dynamically adding content
 * @param {HTMLElement} container - Container element to observe images in
 */
function observeImagesInContainer(container) {
  try {
    if (!imageObserver || !container) {
      return;
    }

    const lazyImages = container.querySelectorAll("img.lazy-image");
    lazyImages.forEach((img) => {
      if (img.getAttribute("data-src")) {
        imageObserver.observe(img);
      }
    });
  } catch (error) {
    console.error("Error observing images in container:", error);
  }
}

// Initialize lazy loading when DOM is ready
if (typeof window !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLazyLoading);
  } else {
    initLazyLoading();
  }
}

