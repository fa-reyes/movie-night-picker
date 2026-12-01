import moods from "../json/moods.json";

// Creates one pill (a radio button) for each mood
export function renderMoods(container) {
    const pills = moods.map((mood) => {
        const label = document.createElement("label");
        label.classList.add("mood-pill");

        const input = document.createElement("input");
        input.type = "radio";
        input.name = "mood";
        input.value = mood.id;
        input.classList.add("visually-hidden");

        const text = document.createElement("span");
        text.textContent = mood.name;

        label.append(input, text);
        return label;
    });

    container.append(...pills);
}

// "|" tells TMDB to match any of the genres
export function getMoodGenres(moodId) {
    const mood = moods.find((item) => item.id === moodId);
    return mood.genres.join("|");
}