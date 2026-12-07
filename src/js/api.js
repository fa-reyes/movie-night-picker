const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const tmdbKey = import.meta.env.VITE_TMDB_API_KEY;

const OMDB_BASE_URL = "https://www.omdbapi.com/";
const omdbKey = import.meta.env.VITE_OMDB_API_KEY;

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

export function getMovieDetails(id) {
    return fetchFromTMDB(`/movie/${id}`, { append_to_response: "credits,videos" });
}

export async function getOmdbRatings(imdbId) {
    const query = new URLSearchParams({ apikey: omdbKey, i: imdbId });
    const response = await fetch(`${OMDB_BASE_URL}?${query}`);

    if (!response.ok) {
        throw new Error(`OMDb error: ${response.status}`);
    }

    const data = await response.json();

    // OMDb answers 200 even when something is wrong, so check the body
    if (data.Response === "False") {
        throw new Error(`OMDb error: ${data.Error}`);
    }

    return data;
}

export function getMovieSummary(id) {
    return fetchFromTMDB(`/movie/${id}`);
}

// Same as discoverMovies, but returns the whole response (with total_pages)
export function discoverPage(params) {
    return fetchFromTMDB("/discover/movie", params);
}