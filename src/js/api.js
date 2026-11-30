const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const tmdbKey = import.meta.env.VITE_TMDB_API_KEY;

// Shared request logic for TMDB
async function fetchFromTMDB(endpoint, params = {}) {
    const query = new URLSearchParams({ api_key: tmdbKey, ...params });
    const response = await fetch(`${TMDB_BASE_URL}${endpoint}?${query}`);

    if (!response.ok) {
        throw new Error(`TMDB error: ${response.status}`);
    }

    const data = await response.json();
    return data.results;
}

export function getPopularMovies() {
    return fetchFromTMDB("/movie/popular");
}

export function searchMovies(title) {
    return fetchFromTMDB("/search/movie", { query: title });
}