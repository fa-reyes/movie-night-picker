import { getMovieDetails, getOmdbRatings } from "./api.js";
import { showMessage } from "./utils.js";

const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";

const status = document.querySelector("#status");
const article = document.querySelector("#movie-detail");
const poster = document.querySelector("#detail-poster");

// The movie id comes from the URL: movie.html?id=123
const movieId = new URLSearchParams(window.location.search).get("id");

// Fills the static markup with the movie data
function renderDetails(movie) {
    document.title = `${movie.title} | Movie Night Picker`;

    if (movie.poster_path) {
        poster.src = `${IMAGE_BASE_URL}${movie.poster_path}`;
        poster.alt = `${movie.title} poster`;
    } else {
        poster.hidden = true;
    }

    const year = movie.release_date ? movie.release_date.slice(0, 4) : "Unknown year";
    const runtime = movie.runtime ? `${movie.runtime} min` : "Unknown duration";
    const genres = movie.genres.map((genre) => genre.name).join(", ");

    const director = movie.credits.crew.find((person) => person.job === "Director");
    const cast = movie.credits.cast.slice(0, 6).map((person) => person.name);

    document.querySelector("#detail-title").textContent = movie.title;
    document.querySelector("#detail-meta").textContent =
        [year, runtime, genres].filter(Boolean).join(" · ");
    document.querySelector("#detail-overview").textContent =
        movie.overview || "No synopsis available.";
    document.querySelector("#detail-director").textContent =
        director ? director.name : "Not available";
    document.querySelector("#detail-cast").textContent =
        cast.length ? cast.join(", ") : "Not available";

    article.hidden = false;
}

// Shows the TMDB score, which is already part of the movie data
function renderTmdbRating(movie) {
    document.querySelector("#rating-tmdb").textContent = movie.vote_count
        ? `${movie.vote_average.toFixed(1)}/10`
        : "Not rated yet";
}

// Asks OMDb for the other ratings. If it fails, the page still works
async function loadOmdbRatings(imdbId) {
    const imdbElement = document.querySelector("#rating-imdb");
    const rtElement = document.querySelector("#rating-rt");

    if (!imdbId) {
        imdbElement.textContent = "Not available";
        rtElement.textContent = "Not available";
        return;
    }

    imdbElement.textContent = "Loading...";
    rtElement.textContent = "Loading...";

    try {
        const data = await getOmdbRatings(imdbId);
        const rottenTomatoes = data.Ratings.find(
            (rating) => rating.Source === "Rotten Tomatoes"
        );

        imdbElement.textContent =
            data.imdbRating && data.imdbRating !== "N/A"
                ? `${data.imdbRating}/10`
                : "Not available";
        rtElement.textContent = rottenTomatoes ? rottenTomatoes.Value : "Not available";
    } catch (error) {
        console.error(error);
        imdbElement.textContent = "Not available";
        rtElement.textContent = "Not available";
    }
}

async function init() {
    if (!movieId) {
        showMessage(status, "No movie selected.");
        return;
    }

    showMessage(status, "Loading movie...");

    try {
        const movie = await getMovieDetails(movieId);
        renderDetails(movie);
        renderTmdbRating(movie);
        loadOmdbRatings(movie.imdb_id);
        showMessage(status, "");
    } catch (error) {
        console.error(error);
        showMessage(status, "Unable to load this movie. Please try again later.");
    }
}

init();