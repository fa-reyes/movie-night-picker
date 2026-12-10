// Builds the list of pages to show, like [1, "...", 4, 5, 6, "...", 500]
function getPageList(current, total) {
    const pages = [...new Set([1, current - 1, current, current + 1, total])]
        .filter((page) => page >= 1 && page <= total)
        .sort((a, b) => a - b);

    const list = [];
    pages.forEach((page, index) => {
        if (index > 0 && page - pages[index - 1] > 1) list.push("...");
        list.push(page);
    });
    return list;
}

function createButton(text, label, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.setAttribute("aria-label", label);
    button.addEventListener("click", onClick);
    return button;
}

export function renderPagination(nav, current, total, onPageChange) {
    if (total <= 1) {
        nav.replaceChildren();
        return;
    }

    const prev = createButton("← Prev", "Previous page", () => onPageChange(current - 1));
    prev.disabled = current === 1;

    const next = createButton("Next →", "Next page", () => onPageChange(current + 1));
    next.disabled = current === total;

    const items = getPageList(current, total).map((page) => {
        if (page === "...") {
            const dots = document.createElement("span");
            dots.textContent = "…";
            dots.setAttribute("aria-hidden", "true");
            return dots;
        }

        const button = createButton(page, `Page ${page}`, () => onPageChange(page));
        if (page === current) {
            button.setAttribute("aria-current", "page");
            button.disabled = true;
        }
        return button;
    });

    nav.replaceChildren(prev, ...items, next);
}