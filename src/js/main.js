import { getPopularMovies } from "./api.js";
import { renderMovies } from "./movieCard.js";
import { renderError } from "./utils.js";

async function init() {
    const list = document.querySelector("#movie-list");

    try {
        const movies = await getPopularMovies();
        renderMovies(movies, list);
    } catch(error) {
        console.error(error);
        renderError(list);
    }
}

init();
