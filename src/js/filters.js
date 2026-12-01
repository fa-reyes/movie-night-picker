import { getMoodGenres } from "./moods.js";

const STORAGE_KEY = "lastFilters";

const DURATIONS = {
    short: { "with_runtime.gte": 1, "with_runtime.lte": 89 },
    medium: { "with_runtime.gte": 90, "with_runtime.lte": 120 },
    long: { "with_runtime.gte": 121 }
};

// Converts the form values into TMDB parameters
export function buildParams(form) {
    const { mood, genre, year, rating, duration } = Object.fromEntries(new FormData(form));
    const params = { ...DURATIONS[duration] };

    if (genre) params.with_genres = genre;
    if (mood) params.with_genres = getMoodGenres(mood);
    if (year) params.primary_release_year = year;
    if (rating) {
        params["vote_average.gte"] = rating;
        // Avoids high ratings based on very few votes
        params["vote_count.gte"] = 100;
    }

    return params;
}

// Adds the genre options to the select
export function renderGenres(select, genres) {
    const options = genres.map((genre) => new Option(genre.name, genre.id));
    select.append(...options);
}

// Saves the current form values in the browser
function saveFilters(form) {
    try {
        const values = Object.fromEntries(new FormData(form));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
    } catch {
        // Storage can be blocked or full, the app still works without it
    }
}

export function clearSavedFilters() {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch {
        // Nothing to clear if storage is not available
    }
}

// Puts the saved values back in the form. Returns true if there were any
export function restoreFilters(form) {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (!saved) return false;

        Object.entries(saved).forEach(([name, value]) => {
            form.elements[name].value = value;
        });
        return true;
    } catch {
        return false;
    }
}

export function initFilters(form, onFilter) {
    form.addEventListener("change", (event) => {
        const { name } = event.target;

        // Mood and genre can't be used at the same time
        if (name === "genre") {
            form.elements.mood.value = "";
        }

        if (name === "mood") {
            form.elements.genre.value = "";
            form.requestSubmit();
        }
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        saveFilters(form);
        onFilter(buildParams(form));
    });
}