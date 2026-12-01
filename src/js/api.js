const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const tmdbKey = import.meta.env.VITE_TMDB_API_KEY;

// Shared request logic for TMDB
async function fetchFromTMDB(endpoint, params = {}) {
    const query = new URLSearchParams({ api_key: tmdbKey, ...params });
    const response = await fetch(`${TMDB_BASE_URL}${endpoint}?${query}`);

    if (!response.ok) {
        throw new Error(`TMDB error: ${response.status}`);
    }

    return response.json();
}

export async function getPopularMovies() {
    const data = await fetchFromTMDB("/movie/popular");
    return data.results;
}

export async function searchMovies(title) {
    const data = await fetchFromTMDB("/search/movie", { query: title });
    return data.results;
}

export async function discoverMovies(params) {
    const data = await fetchFromTMDB("/discover/movie", params);
    return data.results;
}

export async function getGenres() {
    const data = await fetchFromTMDB("/genre/movie/list");
    return data.genres;
}