
const currentPage = document.body.dataset.page;
const pageOrder = ["home", "research", "solutions", "sources"];
const transitionKey = "pageTransitionDirection";
const main = document.querySelector("main");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".nav-links");
const marquee = document.querySelector(".header-marquee");

if (marquee && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const groups = Array.from(marquee.querySelectorAll(".marquee-group"));
    const label = groups[0].textContent.trim();

    const fillGroups = () => {
        groups.forEach(group => {
            if (group.scrollWidth > marquee.clientWidth) {
                return;
            }

            group.replaceChildren();
            do {
                const phrase = document.createElement("span");
                phrase.textContent = label;
                group.append(phrase);
            } while (group.scrollWidth <= marquee.clientWidth);
        });

        const distance = groups[0].getBoundingClientRect().width;
        marquee.style.setProperty("--marquee-duration", `${distance / 45}s`);
    };

    fillGroups();
    let resizeTimeout;
    window.addEventListener("resize", () => {
        window.clearTimeout(resizeTimeout);
        resizeTimeout = window.setTimeout(fillGroups, 100);
    });
}

if (main) {
    const direction = sessionStorage.getItem(transitionKey);
    sessionStorage.removeItem(transitionKey);

    if (direction === "left" || direction === "right") {
        main.classList.add(`slide-in-from-${direction}`);
    }
}

const closeMenu = () => {
    if (menuToggle && navigation) {
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation menu");
        navigation.hidden = true;
    }
};

if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
        const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
        menuToggle.setAttribute("aria-expanded", String(!isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
        navigation.hidden = isOpen;
    });

    document.addEventListener("click", event => {
        if (!event.target.closest(".navbar")) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
            closeMenu();
            menuToggle.focus();
        }
    });
}

document.querySelectorAll(".nav-links a").forEach(link => {
    if (link.dataset.page === currentPage) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
    }

    link.addEventListener("click", event => {
        closeMenu();
        const targetPage = link.dataset.page;
        const currentIndex = pageOrder.indexOf(currentPage);
        const targetIndex = pageOrder.indexOf(targetPage);

        if (
            !main ||
            event.defaultPrevented ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey ||
            link.target ||
            targetIndex === -1 ||
            targetIndex === currentIndex ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
            return;
        }

        event.preventDefault();
        const direction = targetIndex > currentIndex ? "left" : "right";
        sessionStorage.setItem(transitionKey, direction === "left" ? "right" : "left");
        main.classList.add(`slide-out-to-${direction}`);

        let timeout;
        const navigate = () => {
            window.clearTimeout(timeout);
            window.location.assign(link.href);
        };

        main.addEventListener("animationend", event => {
            if (event.target === main && event.animationName === `slide-out-to-${direction}`) {
                navigate();
            }
        });
        timeout = window.setTimeout(navigate, 400);
    });
});
