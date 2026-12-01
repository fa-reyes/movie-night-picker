import { getPopularMovies, searchMovies, discoverMovies, getGenres } from "./api.js";
import { renderMovies } from "./movieCard.js";
import { showMessage } from "./utils.js";
import { initSearch } from "./search.js";
import { initFilters, renderGenres, buildParams, restoreFilters, clearSavedFilters } from "./filters.js";
import { renderMoods } from "./moods.js";

const list = document.querySelector("#movie-list");
const status = document.querySelector("#status");
const form = document.querySelector("#search-form");
const filterForm = document.querySelector("#filter-form");

let latestRequest = 0;

async function loadMovies(request) {
    const requestId = ++latestRequest;
    list.replaceChildren();
    showMessage(status, "Loading movies");

    try {
        const movies = await request();
        if (requestId !== latestRequest) return;

        renderMovies(movies, list);
        showMessage(status, movies.length ? "" : "No movies found.");
    } catch (error) {
        if (requestId !== latestRequest) return;

        console.error(error);
        showMessage(status, "Unable to load Movies. Please try again later.");
    }
}

async function loadGenres() {
    try {
        const genres = await getGenres();
        renderGenres(filterForm.elements.genre, genres);
    } catch (error) {
        console.error(error);
        filterForm.elements.genre.options[0].textContent = "Genres unavailable";
    }
}

async function init() {
    initSearch(form, (query) => {
        filterForm.reset();
        clearSavedFilters();
        loadMovies(query ? () => searchMovies(query) : getPopularMovies);
    });

    initFilters(filterForm, (params) => {
        form.reset();
        loadMovies(() => discoverMovies(params));
    });

    renderMoods(document.querySelector("#mood-list"));
    await loadGenres();

     if (restoreFilters(filterForm)) {
        loadMovies(() => discoverMovies(buildParams(filterForm)));
    } else {
        loadMovies(getPopularMovies);
    }
}

init();
