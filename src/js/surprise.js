import { discoverPage } from "./api.js";
import { buildParams } from "./filters.js";

// TMDB only returns up to 500 pages
const MAX_PAGES = 500;

// Picks a random movie that matches the current filters.
// Returns null if nothing matches
export async function pickRandomMovie(form) {
    // Avoids very obscure movies with almost no votes
    const params = { "vote_count.gte": 100, ...buildParams(form) };

    const firstPage = await discoverPage(params);
    if (!firstPage.results.length) return null;

    const totalPages = Math.min(firstPage.total_pages, MAX_PAGES);
    const page = Math.ceil(Math.random() * totalPages);
    const data = page === 1 ? firstPage : await discoverPage({ ...params, page });

    const movies = data.results;
    return movies[Math.floor(Math.random() * movies.length)];
}