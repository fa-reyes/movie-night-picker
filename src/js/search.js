// Listens to the search form and sends the text to a callback
export function initSearch(form, onSearch) {
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const query = new FormData(form).get("query").trim();
        onSearch(query);
    });
}