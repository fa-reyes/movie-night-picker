import { getPopularMovies, searchMovies, discoverMovies, getGenres } from "./api.js";
import { renderMovies } from "./movie-card.js";
import { showMessage, getLoadErrorMessage } from "./utils.js";
import { initSearch } from "./search.js";
import { initFilters, renderGenres, buildParams, restoreFilters, clearSavedFilters } from "./filters.js";
import { renderMoods } from "./moods.js";
import { pickRandomMovie } from "./surprise.js";
import { renderPagination } from "./pagination.js";

const list = document.querySelector("#movie-list");
const status = document.querySelector("#status");
const pagination = document.querySelector("#pagination");
const form = document.querySelector("#search-form");
const filterForm = document.querySelector("#filter-form");
const surpriseButton = document.querySelector("#surprise-button");
const resetButton = document.querySelector("#reset-button");
const filtersToggle = document.querySelector("#filters-toggle");
const filterFields = document.querySelector("#filter-fields");

let latestRequest = 0;

// Shows or hides the filters on small screens
function setFiltersOpen(isOpen) {
    filterFields.classList.toggle("is-open", isOpen);
    filtersToggle.setAttribute("aria-expanded", String(isOpen));
}

// source is a function that receives a page number and returns { movies, totalPages }
async function loadMovies(source, page = 1) {
    const requestId = ++latestRequest;
    list.replaceChildren();
    pagination.replaceChildren();
    showMessage(status, "Loading movies...");

    try {
        const { movies, totalPages } = await source(page);
        // Ignore old responses if a newer request started
        if (requestId !== latestRequest) return;

        renderMovies(movies.slice(0, 12), list);
        renderPagination(pagination, page, totalPages, (newPage) => {
            loadMovies(source, newPage);
            window.scrollTo({ top: 0 });
        });
        showMessage(status, movies.length ? "" : "No movies found.");
    } catch {
        if (requestId !== latestRequest) return;

        showMessage(status, getLoadErrorMessage());
    }
}

async function loadGenres() {
    try {
        const genres = await getGenres();
        renderGenres(filterForm.elements.genre, genres);
    } catch {
        filterForm.elements.genre.options[0].textContent = "Genres unavailable";
    }
}

function setupSearch() {
    initSearch(form, (query) => {
        filterForm.reset();
        clearSavedFilters();
        // Search (an empty search shows popular movies)
        loadMovies(query ? (page) => searchMovies(query, page) : getPopularMovies);
    });
}

function setupFilters() {
    initFilters(filterForm, (params) => {
        form.reset();
        setFiltersOpen(false);
        // Apply filters
        loadMovies((page) => discoverMovies(params, page));
    });

    resetButton.addEventListener("click", () => {
        filterForm.reset();
        form.reset();
        clearSavedFilters();
        // Reset filters
        loadMovies(getPopularMovies);
    });

    filtersToggle.addEventListener("click", () => {
        setFiltersOpen(!filterFields.classList.contains("is-open"));
    });
}

function setupSurprise() {
    surpriseButton.addEventListener("click", async () => {
        surpriseButton.disabled = true;
        showMessage(status, "Picking a movie for you...");

        try {
            const movie = await pickRandomMovie(filterForm);

            if (movie) {
                window.location.href = `/movie.html?id=${movie.id}`;
                return;
            }

            showMessage(status, "No movies match these filters. Try changing them.");
        } catch {
            showMessage(status, "Unable to pick a movie. Please try again later.");
        }

        surpriseButton.disabled = false;
    });
}

export async function initHome() {
    setupSearch();
    setupFilters();
    setupSurprise();

    renderMoods(document.querySelector("#mood-list"));
    await loadGenres();

    if (restoreFilters(filterForm)) {
        // Restored filters at the start
        const savedParams = buildParams(filterForm);
        loadMovies((page) => discoverMovies(savedParams, page));
    } else {
        loadMovies(getPopularMovies);
    }
}