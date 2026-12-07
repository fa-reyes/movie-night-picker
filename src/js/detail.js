import { getMovieDetails, getOmdbRatings } from "./api.js";
import { showMessage } from "./utils.js";
import { isInWatchlist, isWatched, addToWatchlist, removeFromWatchlist } from "./watchlist.js";
import { initMenu } from "./menu.js";

initMenu();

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

// Picks the official YouTube trailer, or any YouTube trailer if there is none
function findTrailer(movie) {
    const trailers = movie.videos.results.filter(
        (video) => video.site === "YouTube" && video.type === "Trailer"
    );
    return trailers.find((video) => video.official) || trailers[0];
}

// Shows the button. The video loads only when the user clicks it
function setupTrailer(movie) {
    const container = document.querySelector("#trailer");
    const button = document.querySelector("#trailer-button");
    const message = document.querySelector("#trailer-message");
    const trailer = findTrailer(movie);

    if (!trailer) {
        message.textContent = "No trailer available.";
        return;
    }

    button.hidden = false;
    button.addEventListener("click", () => {
        const frame = document.createElement("iframe");
        frame.src = `https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1`;
        frame.title = `${movie.title} trailer`;
        frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        frame.allowFullscreen = true;
        container.replaceChildren(frame);
    });
}

// Adds or removes the movie and keeps the button text in sync
function setupWatchlist(movie) {
    const button = document.querySelector("#watchlist-button");

    const updateButton = () => {
        if (isWatched(movie.id)) {
            button.textContent = "Already watched";
            button.disabled = true;
            return;
        }

        button.textContent = isInWatchlist(movie.id)
            ? "Remove from watchlist"
            : "Add to watchlist";
    };

    button.addEventListener("click", () => {
        if (isInWatchlist(movie.id)) {
            removeFromWatchlist(movie.id);
        } else {
            addToWatchlist(movie.id);
        }
        updateButton();
    });

    updateButton();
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
        setupTrailer(movie);
        setupWatchlist(movie);
        showMessage(status, "");
    } catch (error) {
        console.error(error);
        showMessage(status, "Unable to load this movie. Please try again later.");
    }
}

init();