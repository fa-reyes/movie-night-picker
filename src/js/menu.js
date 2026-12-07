// Opens and closes the navigation menu on small screens
export function initMenu() {
    const button = document.querySelector("#menu-button");
    const nav = document.querySelector("#site-nav");
    if (!button || !nav) return;

    function setOpen(isOpen) {
        nav.classList.toggle("is-open", isOpen);
        button.setAttribute("aria-expanded", String(isOpen));
    }

    button.addEventListener("click", () => {
        setOpen(!nav.classList.contains("is-open"));
    });

    // Escape closes the menu and gives the focus back to the button
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && nav.classList.contains("is-open")) {
            setOpen(false);
            button.focus();
        }
    });
}