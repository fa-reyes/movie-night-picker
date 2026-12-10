const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w342";

// Creates a single movie card
function createMovieCard(movie, index) {
    const item = document.createElement("li");
    item.classList.add("movie-card");
    // Small delay per card, capped so long lists don't feel slow
    item.style.setProperty("--delay", `${Math.min(index, 10) * 60}ms`);

    // Some movies don't have a poster
    if (movie.poster_path) {
        const poster = document.createElement("img");
        poster.width = 342;
        poster.height = 513;
        poster.alt = `${movie.title} poster`;
        poster.loading = "lazy";
        poster.src = `${IMAGE_BASE_URL}${movie.poster_path}`;
        item.appendChild(poster);
    } else {
        const placeholder = document.createElement("p");
        placeholder.textContent = "No poster available";
        item.appendChild(placeholder);
    }

    const title = document.createElement("h2");
    const link = document.createElement("a");
    link.href = `/movie.html?id=${movie.id}`;
    link.textContent = movie.title;
    title.appendChild(link);

    // release_date looks like "2026-05-14"
    const year = document.createElement("p");
    year.textContent = movie.release_date
        ? movie.release_date.slice(0, 4)
        : "Unknown year";

    // A movie with no votes has no real rating yet
    const rating = document.createElement("p");
    rating.textContent = movie.vote_count
        ? `TMDB: ${movie.vote_average.toFixed(1)}/10`
        : "Not rated yet";

    item.append(title, year, rating);
    return item;
}

// Renders all the movie cards inside the list
// createActions (optional) returns extra content for each card, like buttons
export function renderMovies(movies, list, createActions) {
    const cards = movies.map((movie, index) => {
        const card = createMovieCard(movie, index);
        if (createActions) card.append(createActions(movie));
        return card;
    });
    list.replaceChildren(...cards);
}