import { getPopularMovies, searchMovies, discoverMovies, getGenres } from "./api.js";
import { renderMovies } from "./movieCard.js";
import { showMessage } from "./utils.js";
import { initSearch } from "./search.js";
import { initFilters, renderGenres, buildParams, restoreFilters, clearSavedFilters } from "./filters.js";
import { renderMoods } from "./moods.js";
import { pickRandomMovie } from "./surprise.js";
import { initMenu } from "./menu.js";

initMenu();

const list = document.querySelector("#movie-list");
const status = document.querySelector("#status");
const form = document.querySelector("#search-form");
const filterForm = document.querySelector("#filter-form");
const surpriseButton = document.querySelector("#surprise-button");
const resetButton = document.querySelector("#reset-button");
const filtersToggle = document.querySelector("#filters-toggle");
const filterFields = document.querySelector("#filter-fields");

// Shows or hides the filters on small screens
function setFiltersOpen(isOpen) {
    filterFields.classList.toggle("is-open", isOpen);
    filtersToggle.setAttribute("aria-expanded", String(isOpen));
}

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
        setFiltersOpen(false);
        loadMovies(() => discoverMovies(params));
    });
    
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
        } catch (error) {
            console.error(error);
            showMessage(status, "Unable to pick a movie. Please try again later.");
        }

        surpriseButton.disabled = false;
    });

    resetButton.addEventListener("click", () => {
        filterForm.reset();
        form.reset();
        clearSavedFilters();
        loadMovies(getPopularMovies);
    });

    filtersToggle.addEventListener("click", () => {
        setFiltersOpen(!filterFields.classList.contains("is-open"));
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
