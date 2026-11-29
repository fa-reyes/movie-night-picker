const tmdbKey = import.meta.env.VITE_TMDB_API_KEY;

export async function getPopularMovies() {
    const response = await fetch(`https://api.themoviedb.org/3/movie/popular?api_key=${tmdbKey}`);

    if (!response.ok) {
        throw new Error(`TMDB error: ${response.status}`);
    }

    const data = await response.json()
    return data.results
}