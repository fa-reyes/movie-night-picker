const WATCHLIST_KEY = "watchlist";

// Returns the saved movie ids, or an empty list if there is nothing valid
export function getWatchlist() {
    try {
        const saved = JSON.parse(localStorage.getItem(WATCHLIST_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

function saveWatchlist(ids) {
    try {
        localStorage.setItem(WATCHLIST_KEY, JSON.stringify(ids));
    } catch {
        // Storage can be blocked or full, the app still works without it
    }
}

export function isInWatchlist(id) {
    return getWatchlist().includes(Number(id));
}

export function addToWatchlist(id) {
    const ids = getWatchlist();
    if (!ids.includes(Number(id))) {
        saveWatchlist([...ids, Number(id)]);
    }
}

export function removeFromWatchlist(id) {
    saveWatchlist(getWatchlist().filter((savedId) => savedId !== Number(id)));
}


const WATCHED_KEY = "watched";

// Returns an object like { "123": 8 }, movie id -> personal rating
export function getWatched() {
    try {
        const saved = JSON.parse(localStorage.getItem(WATCHED_KEY));
        const isObject = saved && typeof saved === "object" && !Array.isArray(saved);
        return isObject ? saved : {};
    } catch {
        return {};
    }
}

function saveWatched(watched) {
    try {
        localStorage.setItem(WATCHED_KEY, JSON.stringify(watched));
    } catch {
        // Storage can be blocked or full, the app still works without it
    }
}

export function isWatched(id) {
    return String(id) in getWatched();
}

// Saves the rating and takes the movie out of the watchlist
export function markAsWatched(id, rating) {
    saveWatched({ ...getWatched(), [id]: rating });
    removeFromWatchlist(id);
}

export function removeFromWatched(id) {
    const watched = getWatched();
    delete watched[id];
    saveWatched(watched);
}