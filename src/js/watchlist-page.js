import { getMovieSummary } from "./api.js";
import { getWatchlist, getWatched, markAsWatched, removeFromWatchlist, removeFromWatched } from "./watchlist.js";
import { renderMovies } from "./movie-card.js";
import { showMessage } from "./utils.js";
import { initMenu } from "./menu.js";

initMenu();

const status = document.querySelector("#status");
const toWatchList = document.querySelector("#to-watch-list");
const toWatchMessage = document.querySelector("#to-watch-message");
const watchedList = document.querySelector("#watched-list");
const watchedMessage = document.querySelector("#watched-message");

// Movies already requested during this visit
const movieCache = new Map();

// Requests only the movies that are not in the cache yet.
// allSettled lets the other movies load even if one request fails
async function loadMovies(ids) {
    const missing = ids.filter((id) => !movieCache.has(id));
    const results = await Promise.allSettled(missing.map((id) => getMovieSummary(id)));

    results.forEach((result, index) => {
        if (result.status === "fulfilled") {
            movieCache.set(missing[index], result.value);
        }
    });

    return ids.filter((id) => movieCache.has(id)).map((id) => movieCache.get(id));
}

function createButton(text, label, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.setAttribute("aria-label", label);
    button.addEventListener("click", onClick);
    return button;
}

// Rating select and buttons for a movie in the "To watch" section
function createToWatchActions(movie) {
    const box = document.createElement("div");
    box.classList.add("card-actions");

    const select = document.createElement("select");
    select.setAttribute("aria-label", `Your rating for ${movie.title} (optional)`);
    select.append(new Option("No rating", ""));
    for (let value = 10; value >= 1; value--) {
        select.append(new Option(`${value}/10`, value));
    }

    const watchedButton = createButton(
        "Mark as watched",
        `Mark ${movie.title} as watched`,
        () => {
            // The rating is optional: no choice is saved as null
            const rating = select.value ? Number(select.value) : null;
            markAsWatched(movie.id, rating);
            render();
        }
    );
    watchedButton.classList.add("button-primary");

    const removeButton = createButton(
        "Remove",
        `Remove ${movie.title} from watchlist`,
        () => {
            removeFromWatchlist(movie.id);
            render();
        }
    );

    box.append(select, watchedButton, removeButton);
    return box;
}

// Personal rating and remove button for the "Watched" section
function createWatchedActions(movie) {
    const box = document.createElement("div");
    box.classList.add("card-actions");

    const rating = document.createElement("strong");
    rating.classList.add("personal-rating");

    const personalRating = getWatched()[movie.id];
    rating.textContent = personalRating
        ? `Your rating: ${personalRating}/10`
        : "Not rated";

    const removeButton = createButton(
        "Remove",
        `Remove ${movie.title} from watched`,
        () => {
            removeFromWatched(movie.id);
            render();
        }
    );

    box.append(rating, removeButton);
    return box;
}

async function render() {
    const toWatchIds = getWatchlist();
    const watchedIds = Object.keys(getWatched()).map(Number);

    showMessage(status, "Loading watchlist...");

    const [toWatch, watched] = await Promise.all([
        loadMovies(toWatchIds),
        loadMovies(watchedIds)
    ]);

    renderMovies(toWatch, toWatchList, createToWatchActions);
    renderMovies(watched, watchedList, createWatchedActions);

    showMessage(
        toWatchMessage,
        toWatchIds.length ? "" : "Nothing here yet. Add movies from their detail page."
    );
    showMessage(
        watchedMessage,
        watchedIds.length ? "" : "You have not marked any movie as watched yet."
    );

    const total = toWatchIds.length + watchedIds.length;
    const loaded = toWatch.length + watched.length;
    showMessage(status, loaded < total ? "Some movies could not be loaded." : "");
}

render();