import { getPopularMovies, searchMovies } from "./api.js";
import { renderMovies } from "./movieCard.js";
import { showMessage } from "./utils.js";
import { initSearch } from "./search.js";

const list = document.querySelector("#movie-list");
const status = document.querySelector("#status");
const form = document.querySelector("#search-form");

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

function init() {
    initSearch(form, (query) => {
        loadMovies(query ? () => searchMovies(query) : getPopularMovies);
    })

    loadMovies(getPopularMovies);
}

init();
