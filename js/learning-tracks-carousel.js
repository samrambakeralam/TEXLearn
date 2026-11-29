
(() => {
    "use strict";

    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const reducedMotionQuery = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    function initLearningTracksCarousel() {

        if (!mobileQuery.matches || reducedMotionQuery.matches) {
            return;
        }

        const grid = document.querySelector(".learning-tracks-grid");

        if (!grid || grid.dataset.carouselInitialized === "true") {
            return;
        }

        const originalCards = Array.from(
            grid.querySelectorAll(".track-card")
        );

        if (originalCards.length < 2) return;

        grid.dataset.carouselInitialized = "true";

        // Create identical card sets before and after the originals.
        const before = originalCards.map(card => {
            const clone = card.cloneNode(true);
            clone.setAttribute("aria-hidden", "true");
            return clone;
        });

        const after = originalCards.map(card => {
            const clone = card.cloneNode(true);
            clone.setAttribute("aria-hidden", "true");
            return clone;
        });

        before.reverse().forEach(card => grid.prepend(card));
        after.forEach(card => grid.append(card));

        let loopWidth = 0;
        let rafId = null;
        let lastTime = 0;
        let resumeTimer = null;
        let paused = false;

        const speed = 30; // Pixels per second

        function measureLoop() {
            const middleFirst = originalCards[0];
            const afterFirst = after[0];

            loopWidth =
                afterFirst.offsetLeft - middleFirst.offsetLeft;

            grid.scrollLeft = loopWidth;
        }

        function normalizePosition() {
            if (!loopWidth) return;

            while (grid.scrollLeft >= loopWidth * 2) {
                grid.scrollLeft -= loopWidth;
            }

            while (grid.scrollLeft < loopWidth) {
                grid.scrollLeft += loopWidth;
            }
        }

        function animate(timestamp) {

            if (paused || document.hidden) {
                rafId = null;
                return;
            }

            if (lastTime === 0) {
                lastTime = timestamp;
            }

            const delta = Math.min(
                (timestamp - lastTime) / 1000,
                0.05
            );

            lastTime = timestamp;

            grid.scrollLeft += speed * delta;

            normalizePosition();

            rafId = requestAnimationFrame(animate);
        }

        function start() {

            if (paused || document.hidden || rafId !== null) {
                return;
            }

            grid.style.scrollSnapType = "none";
            lastTime = 0;

            rafId = requestAnimationFrame(animate);
        }

        function stop() {

            if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }

            lastTime = 0;
        }

        function pause() {
            paused = true;
            clearTimeout(resumeTimer);
            stop();
        }

        function resume() {
            clearTimeout(resumeTimer);

            resumeTimer = setTimeout(() => {
                paused = false;
                start();
            }, 2500);
        }

        // Pause for manual interaction.
        grid.addEventListener("pointerdown", pause);
        window.addEventListener("pointerup", resume);
        window.addEventListener("pointercancel", resume);

        grid.addEventListener("wheel", () => {
            pause();
            resume();
        }, { passive: true });

        // Keep manual scrolling inside the duplicated track.
        grid.addEventListener("scroll", normalizePosition, {
            passive: true
        });

        // Handle browser tab visibility.
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) {
                stop();
            } else {
                start();
            }
        });

        // Recalculate after viewport changes.
        window.addEventListener("resize", measureLoop);

        measureLoop();
        start();
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initLearningTracksCarousel
        );
    } else {
        initLearningTracksCarousel();
    }

})();
