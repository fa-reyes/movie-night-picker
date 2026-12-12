export function showMessage(element, message) {
    element.textContent = message;
}

export function getLoadErrorMessage() {
    return navigator.onLine
        ? "Unable to load movies. Please try again later."
        : "You appear to be offline. Check your connection and try again.";
}