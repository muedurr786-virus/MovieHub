
/* =========================================================
   MOVIEHUB — FRONTEND ENGINE
========================================================= */

"use strict";


// =========================================================
// DOM
// =========================================================

const elements = {
    navbar: document.getElementById("navbar"),

    heroBackground: document.getElementById("heroBackground"),

    // FIX:
    // heroContent uses a CSS class rather than an ID.
    heroContent: document.querySelector(".hero-content"),

    heroTitle: document.getElementById("heroTitle"),
    heroMeta: document.getElementById("heroMeta"),
    heroDescription: document.getElementById("heroDescription"),
    heroIndicators: document.getElementById("heroIndicators"),

    heroPrev: document.getElementById("heroPrev"),
    heroNext: document.getElementById("heroNext"),

    heroDetailsButton:
        document.getElementById("heroDetailsButton"),

    heroMoreButton:
        document.getElementById("heroMoreButton"),

    searchForm:
        document.getElementById("searchForm"),

    searchInput:
        document.getElementById("searchInput"),

    clearSearch:
        document.getElementById("clearSearch"),

    movieGrid:
        document.getElementById("movieGrid"),

    moviesHeading:
        document.getElementById("moviesHeading"),

    movieCount:
        document.getElementById("movieCount"),

    loadingState:
        document.getElementById("loadingState"),

    errorState:
        document.getElementById("errorState"),

    errorMessage:
        document.getElementById("errorMessage"),

    emptyState:
        document.getElementById("emptyState"),

    retryButton:
        document.getElementById("retryButton"),

    movieModal:
        document.getElementById("movieModal"),

    modalClose:
        document.getElementById("modalClose"),

    modalBackdrop:
        document.getElementById("modalBackdrop"),

    modalPoster:
        document.getElementById("modalPoster"),

    modalEyebrow:
        document.getElementById("modalEyebrow"),

    modalTitle:
        document.getElementById("modalTitle"),

    modalMeta:
        document.getElementById("modalMeta"),

    modalRating:
        document.getElementById("modalRating"),

    modalPlot:
        document.getElementById("modalPlot"),

    modalGenre:
        document.getElementById("modalGenre"),

    modalDirector:
        document.getElementById("modalDirector"),

    modalActors:
        document.getElementById("modalActors"),

    modalLanguage:
        document.getElementById("modalLanguage"),

    mobileMenuButton:
        document.getElementById("mobileMenuButton"),

    mobileNav:
        document.getElementById("mobileNav")
};


// =========================================================
// Application State
// =========================================================

const state = {
    featuredMovies: [],
    movies: [],
    homeMovies: [],

    currentHeroIndex: 0,

    heroTimer: null,

    isLoading: false
};


// =========================================================
// Utility
// =========================================================

function escapeHtml(value) {
    if (value === null || value === undefined) {
        return "";
    }

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


function isValidPoster(poster) {
    return (
        poster &&
        poster !== "N/A" &&
        poster.startsWith("http")
    );
}


function posterOrFallback(poster) {
    if (isValidPoster(poster)) {
        return poster;
    }

    return "";
}


function formatRating(rating) {
    if (!rating || rating === "N/A") {
        return "N/A";
    }

    return rating;
}


// =========================================================
// UI States
// =========================================================

function showState(type) {
    elements.loadingState.classList.add("hidden");
    elements.errorState.classList.add("hidden");
    elements.emptyState.classList.add("hidden");
    elements.movieGrid.classList.add("hidden");

    if (type === "loading") {
        elements.loadingState.classList.remove("hidden");
    }

    if (type === "error") {
        elements.errorState.classList.remove("hidden");
    }

    if (type === "empty") {
        elements.emptyState.classList.remove("hidden");
    }

    if (type === "movies") {
        elements.movieGrid.classList.remove("hidden");
    }
}


// =========================================================
// Hero
// =========================================================

function createHeroIndicators() {
    elements.heroIndicators.innerHTML = "";

    state.featuredMovies.forEach((movie, index) => {
        const button = document.createElement("button");

        button.className = "hero-indicator";

        if (index === state.currentHeroIndex) {
            button.classList.add("active");
        }

        button.setAttribute(
            "aria-label",
            `Show ${movie.Title}`
        );

        button.addEventListener("click", () => {
            showHero(index);
            restartHeroTimer();
        });

        elements.heroIndicators.appendChild(button);
    });
}


function updateHeroIndicators() {
    const indicators =
        elements.heroIndicators.querySelectorAll(
            ".hero-indicator"
        );

    indicators.forEach((indicator, index) => {
        indicator.classList.toggle(
            "active",
            index === state.currentHeroIndex
        );
    });
}


function showHero(index) {
    if (!state.featuredMovies.length) {
        return;
    }

    if (index < 0) {
        index = state.featuredMovies.length - 1;
    }

    if (index >= state.featuredMovies.length) {
        index = 0;
    }

    state.currentHeroIndex = index;

    const movie =
        state.featuredMovies[state.currentHeroIndex];

    if (!movie) {
        return;
    }


    // -----------------------------------------------------
    // Re-trigger hero content animation.
    // -----------------------------------------------------

    if (elements.heroContent) {
        elements.heroContent.classList.remove(
            "hero-content"
        );

        void elements.heroContent.offsetWidth;

        elements.heroContent.classList.add(
            "hero-content"
        );
    }


    // -----------------------------------------------------
    // Background
    // -----------------------------------------------------

    elements.heroBackground.classList.remove(
        "loaded"
    );

    const poster = posterOrFallback(movie.Poster);

    if (poster) {
        elements.heroBackground.style.backgroundImage =
            `url("${poster}")`;
    } else {
        elements.heroBackground.style.backgroundImage =
            "none";
    }

    setTimeout(() => {
        elements.heroBackground.classList.add(
            "loaded"
        );
    }, 50);


    // -----------------------------------------------------
    // Title
    // -----------------------------------------------------

    elements.heroTitle.textContent =
        movie.Title || "Unknown Movie";


    // -----------------------------------------------------
    // Metadata
    // -----------------------------------------------------

    const rating =
        movie.imdbRating &&
        movie.imdbRating !== "N/A"
            ? `
                <span class="rating">
                    ★ ${escapeHtml(movie.imdbRating)}
                </span>
            `
            : "";

    const year =
        movie.Year && movie.Year !== "N/A"
            ? `
                <span>
                    ${escapeHtml(movie.Year)}
                </span>
            `
            : "";

    const runtime =
        movie.Runtime && movie.Runtime !== "N/A"
            ? `
                <span class="separator">•</span>
                <span>
                    ${escapeHtml(movie.Runtime)}
                </span>
            `
            : "";

    const genre =
        movie.Genre && movie.Genre !== "N/A"
            ? `
                <span class="separator">•</span>
                <span>
                    ${escapeHtml(
                        movie.Genre.split(",")[0]
                    )}
                </span>
            `
            : "";

    elements.heroMeta.innerHTML = `
        ${rating}
        ${year}
        ${runtime}
        ${genre}
    `;


    // -----------------------------------------------------
    // Description
    // -----------------------------------------------------

    elements.heroDescription.textContent =
        movie.Plot &&
        movie.Plot !== "N/A"
            ? movie.Plot
            : "Discover an unforgettable cinematic experience.";


    updateHeroIndicators();
}


function nextHero() {
    showHero(
        state.currentHeroIndex + 1
    );
}


function previousHero() {
    showHero(
        state.currentHeroIndex - 1
    );
}


function startHeroTimer() {
    stopHeroTimer();

    state.heroTimer = setInterval(() => {
        nextHero();
    }, 6500);
}


function stopHeroTimer() {
    if (state.heroTimer) {
        clearInterval(state.heroTimer);
        state.heroTimer = null;
    }
}


function restartHeroTimer() {
    startHeroTimer();
}


// =========================================================
// Movie Cards
// =========================================================

function createMovieCard(movie) {
    const card = document.createElement("article");

    card.className = "movie-card";

    card.dataset.imdbId =
        movie.imdbID || "";


    const poster = posterOrFallback(
        movie.Poster
    );


    const imageHtml = poster
        ? `
            <img
                class="movie-poster"
                src="${escapeHtml(poster)}"
                alt="${escapeHtml(movie.Title)} poster"
                loading="lazy"
            >
        `
        : `
            <div
                class="movie-poster"
                style="
                    display:grid;
                    place-items:center;
                    color:#555;
                    background:#171719;
                "
            >
                NO POSTER
            </div>
        `;


    card.innerHTML = `
        <div class="poster-wrapper">

            ${imageHtml}

            <div class="card-overlay">

                <div class="card-play">
                    ▶
                </div>

                <div class="card-overlay-title">
                    ${escapeHtml(movie.Title)}
                </div>

                <div class="card-overlay-meta">
                    ${escapeHtml(movie.Year || "N/A")}
                </div>

            </div>

        </div>

        <div class="movie-card-info">

            <div class="movie-card-title">
                ${escapeHtml(movie.Title)}
            </div>

            <div class="movie-card-subtitle">

                <span>
                    ${escapeHtml(movie.Year || "N/A")}
                </span>

                ${
                    movie.imdbRating &&
                    movie.imdbRating !== "N/A"
                        ? `
                            <span>•</span>

                            <span class="movie-card-rating">
                                ★ ${escapeHtml(
                                    movie.imdbRating
                                )}
                            </span>
                        `
                        : ""
                }

            </div>

        </div>
    `;


    card.addEventListener("click", () => {
        if (movie.imdbID) {
            openMovieModal(movie.imdbID);
        }
    });


    return card;
}


function renderMovies(movies) {
    elements.movieGrid.innerHTML = "";

    if (!movies.length) {
        showState("empty");

        elements.movieCount.textContent =
            "0 movies";

        return;
    }


    const fragment =
        document.createDocumentFragment();


    movies.forEach(movie => {
        fragment.appendChild(
            createMovieCard(movie)
        );
    });


    elements.movieGrid.appendChild(
        fragment
    );


    elements.movieCount.textContent =
        `${movies.length} ${
            movies.length === 1
                ? "movie"
                : "movies"
        }`;


    showState("movies");
}


// =========================================================
// Homepage
// =========================================================

async function loadHomepage() {
    if (state.isLoading) {
        return;
    }

    state.isLoading = true;

    showState("loading");

    try {
        const response =
            await fetch("/api/home");

        if (!response.ok) {
            throw new Error(
                `Server returned ${response.status}`
            );
        }

        const data =
            await response.json();

        if (!data.success) {
            throw new Error(
                data.error ||
                "Could not load MovieHub."
            );
        }


        state.featuredMovies =
            Array.isArray(data.featured)
                ? data.featured
                : [];


        state.movies =
            Array.isArray(data.movies)
                ? data.movies
                : [];


        // Keep an untouched copy for clearing search.
        state.homeMovies =
            [...state.movies];


        if (state.featuredMovies.length) {
            createHeroIndicators();

            showHero(0);

            startHeroTimer();
        }


        renderMovies(
            state.movies
        );


    } catch (error) {

        console.error(
            "MovieHub homepage error:",
            error
        );

        elements.errorMessage.textContent =
            "Unable to connect to the MovieHub server. Make sure Flask is running.";

        showState("error");

    } finally {
        state.isLoading = false;
    }
}


// =========================================================
// Search
// =========================================================

async function searchMovies(query) {
    query = query.trim();

    if (!query) {
        return;
    }

    stopHeroTimer();

    elements.moviesHeading.textContent =
        `Search results for "${query}"`;

    showState("loading");

    try {

        const response =
            await fetch(
                `/api/movies?q=${encodeURIComponent(query)}`
            );


        const data =
            await response.json();


        if (!response.ok || !data.success) {
            throw new Error(
                data.error ||
                "No search results."
            );
        }


        const results =
            Array.isArray(data.movies)
                ? data.movies
                : [];


        const detailedMovies =
            await getDetailedMovies(
                results
            );


        renderMovies(
            detailedMovies
        );


    } catch (error) {

        console.error(
            "Search error:",
            error
        );

        elements.errorMessage.textContent =
            error.message ||
            "Movie search failed.";

        showState("error");
    }
}


async function getDetailedMovies(results) {

    if (!results.length) {
        return [];
    }


    const limitedResults =
        results.slice(0, 10);


    const requests =
        limitedResults.map(
            async movie => {

                if (!movie.imdbID) {
                    return movie;
                }

                try {

                    const response =
                        await fetch(
                            `/api/movie/${movie.imdbID}`
                        );


                    const data =
                        await response.json();


                    if (
                        response.ok &&
                        data.success
                    ) {
                        return data.movie;
                    }

                } catch (error) {

                    console.warn(
                        "Detail request failed:",
                        movie.imdbID,
                        error
                    );
                }


                return movie;
            }
        );


    return Promise.all(requests);
}


// =========================================================
// Modal
// =========================================================

async function openMovieModal(imdbId) {

    elements.movieModal.classList.remove(
        "hidden"
    );

    document.body.style.overflow = "hidden";


    // Temporary loading state.

    elements.modalTitle.textContent =
        "Loading...";

    elements.modalEyebrow.textContent =
        "MOVIE DETAILS";

    elements.modalPlot.textContent =
        "Loading movie information...";

    elements.modalPoster.removeAttribute(
        "src"
    );

    elements.modalBackdrop.style.backgroundImage =
        "none";


    try {

        const response =
            await fetch(
                `/api/movie/${imdbId}`
            );


        const data =
            await response.json();


        if (!response.ok || !data.success) {
            throw new Error(
                data.error ||
                "Movie details could not be loaded."
            );
        }


        populateModal(
            data.movie
        );


    } catch (error) {

        console.error(
            "Modal error:",
            error
        );

        elements.modalTitle.textContent =
            "Unable to load movie";

        elements.modalPlot.textContent =
            error.message ||
            "Something went wrong.";
    }
}


function populateModal(movie) {

    const poster =
        posterOrFallback(
            movie.Poster
        );


    elements.modalEyebrow.textContent =
        "MOVIE DETAILS";


    elements.modalTitle.textContent =
        movie.Title || "Unknown Movie";


    elements.modalPoster.src =
        poster;


    elements.modalPoster.alt =
        `${movie.Title || "Movie"} poster`;


    if (poster) {
        elements.modalBackdrop.style.backgroundImage =
            `url("${poster}")`;
    }


    elements.modalMeta.innerHTML = `
        <span>
            ${escapeHtml(movie.Year || "N/A")}
        </span>

        <span>•</span>

        <span>
            ${escapeHtml(movie.Runtime || "N/A")}
        </span>

        <span>•</span>

        <span>
            ${escapeHtml(movie.Rated || "N/A")}
        </span>
    `;


    elements.modalRating.innerHTML =
        movie.imdbRating &&
        movie.imdbRating !== "N/A"
            ? `★ IMDb ${escapeHtml(
                movie.imdbRating
            )}`
            : "IMDb rating unavailable";


    elements.modalPlot.textContent =
        movie.Plot &&
        movie.Plot !== "N/A"
            ? movie.Plot
            : "No plot information available.";


    elements.modalGenre.textContent =
        movie.Genre || "N/A";


    elements.modalDirector.textContent =
        movie.Director || "N/A";


    elements.modalActors.textContent =
        movie.Actors || "N/A";


    elements.modalLanguage.textContent =
        movie.Language || "N/A";
}


function closeMovieModal() {
    elements.movieModal.classList.add(
        "hidden"
    );

    document.body.style.overflow = "";
}


// =========================================================
// Navbar
// =========================================================

function handleNavbar() {
    if (window.scrollY > 30) {
        elements.navbar.classList.add(
            "scrolled"
        );
    } else {
        elements.navbar.classList.remove(
            "scrolled"
        );
    }
}


// =========================================================
// Search UI
// =========================================================

function updateClearButton() {
    const hasText =
        elements.searchInput.value.trim().length > 0;

    elements.clearSearch.classList.toggle(
        "visible",
        hasText
    );
}


function clearSearch() {

    elements.searchInput.value = "";

    updateClearButton();

    elements.moviesHeading.textContent =
        "Trending Now";


    // Restore original homepage movies.
    state.movies =
        [...state.homeMovies];


    renderMovies(
        state.movies
    );


    if (state.featuredMovies.length) {
        startHeroTimer();
    }


    elements.searchInput.focus();
}


// =========================================================
// Mobile Navigation
// =========================================================

function toggleMobileMenu() {
    elements.mobileNav.classList.toggle(
        "open"
    );
}


function closeMobileMenu() {
    elements.mobileNav.classList.remove(
        "open"
    );
}


// =========================================================
// Event Listeners
// =========================================================

elements.heroPrev.addEventListener(
    "click",
    () => {
        previousHero();
        restartHeroTimer();
    }
);


elements.heroNext.addEventListener(
    "click",
    () => {
        nextHero();
        restartHeroTimer();
    }
);


elements.heroDetailsButton.addEventListener(
    "click",
    () => {

        const movie =
            state.featuredMovies[
                state.currentHeroIndex
            ];

        if (movie && movie.imdbID) {
            openMovieModal(
                movie.imdbID
            );
        }
    }
);


elements.heroMoreButton.addEventListener(
    "click",
    () => {

        const movie =
            state.featuredMovies[
                state.currentHeroIndex
            ];

        if (movie && movie.imdbID) {
            openMovieModal(
                movie.imdbID
            );
        }
    }
);


elements.searchForm.addEventListener(
    "submit",
    event => {

        event.preventDefault();

        searchMovies(
            elements.searchInput.value
        );
    }
);


elements.searchInput.addEventListener(
    "input",
    updateClearButton
);


elements.clearSearch.addEventListener(
    "click",
    clearSearch
);


elements.retryButton.addEventListener(
    "click",
    loadHomepage
);


elements.modalClose.addEventListener(
    "click",
    closeMovieModal
);


elements.movieModal.addEventListener(
    "click",
    event => {

        if (
            event.target ===
            elements.movieModal
        ) {
            closeMovieModal();
        }
    }
);


elements.mobileMenuButton.addEventListener(
    "click",
    toggleMobileMenu
);


elements.mobileNav
    .querySelectorAll("a")
    .forEach(link => {

        link.addEventListener(
            "click",
            closeMobileMenu
        );
    });


window.addEventListener(
    "scroll",
    handleNavbar,
    { passive: true }
);


// =========================================================
// Keyboard Controls
// =========================================================

document.addEventListener(
    "keydown",
    event => {

        if (
            event.key === "Escape" &&
            !elements.movieModal.classList.contains(
                "hidden"
            )
        ) {
            closeMovieModal();
        }


        if (
            elements.movieModal.classList.contains(
                "hidden"
            )
        ) {

            if (event.key === "ArrowLeft") {
                previousHero();
                restartHeroTimer();
            }

            if (event.key === "ArrowRight") {
                nextHero();
                restartHeroTimer();
            }
        }
    }
);


// =========================================================
// Pause carousel when tab is hidden
// =========================================================

document.addEventListener(
    "visibilitychange",
    () => {

        if (document.hidden) {
            stopHeroTimer();
        } else if (
            state.featuredMovies.length
        ) {
            startHeroTimer();
        }
    }
);


// =========================================================
// Touch / Swipe support
// =========================================================

let touchStartX = 0;
let touchEndX = 0;


elements.heroBackground.addEventListener(
    "touchstart",
    event => {

        touchStartX =
            event.changedTouches[0].screenX;
    },
    { passive: true }
);


elements.heroBackground.addEventListener(
    "touchend",
    event => {

        touchEndX =
            event.changedTouches[0].screenX;

        const distance =
            touchStartX - touchEndX;


        if (Math.abs(distance) < 50) {
            return;
        }


        if (distance > 0) {
            nextHero();
        } else {
            previousHero();
        }


        restartHeroTimer();
    },
    { passive: true }
);


// =========================================================
// Initial Load
// =========================================================

document.addEventListener(
    "DOMContentLoaded",
    () => {
        handleNavbar();
        loadHomepage();
    }
);

