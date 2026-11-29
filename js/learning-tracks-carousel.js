(() => {
    "use strict";

    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const reducedMotionQuery = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    function initLearningTracksCarousel() {

        if (
            !mobileQuery.matches ||
            reducedMotionQuery.matches
        ) {
            return;
        }

        const grid = document.querySelector(
            ".learning-tracks-grid"
        );

        if (!grid || grid.dataset.carouselInitialized === "true") {
            return;
        }

        const originalCards = Array.from(
            grid.querySelectorAll(".track-card")
        );

        if (originalCards.length < 2) {
            return;
        }

        grid.dataset.carouselInitialized = "true";

        // Create copies before and after the original cards.
        const beforeClones = originalCards.map(card => {
            const clone = card.cloneNode(true);
            clone.setAttribute("aria-hidden", "true");
            return clone;
        });

        const afterClones = originalCards.map(card => {
            const clone = card.cloneNode(true);
            clone.setAttribute("aria-hidden", "true");
            return clone;
        });

        beforeClones.reverse().forEach(clone => {
            grid.prepend(clone);
        });

        afterClones.forEach(clone => {
            grid.append(clone);
        });

        let loopWidth = 0;
        let animationFrame = null;
        let lastFrameTime = 0;
        let resumeTimeout = null;
        let isInteracting = false;

        const speed = 22; // Pixels per second

        function calculateLoopWidth() {
            loopWidth = grid.scrollWidth / 3;

            grid.scrollLeft = loopWidth;
        }

        function normalizeScrollPosition() {

            if (!loopWidth) return;

            if (grid.scrollLeft >= loopWidth * 2) {
                grid.scrollLeft -= loopWidth;
            }

            if (grid.scrollLeft < loopWidth) {
                grid.scrollLeft += loopWidth;
            }
        }

        function animate(timestamp) {

            if (isInteracting || document.hidden) {
                animationFrame = null;
                return;
            }

            if (!lastFrameTime) {
                lastFrameTime = timestamp;
            }

            const elapsed = Math.min(
                (timestamp - lastFrameTime) / 1000,
                0.05
            );

            lastFrameTime = timestamp;

            grid.scrollLeft += speed * elapsed;

            normalizeScrollPosition();

            animationFrame = requestAnimationFrame(animate);
        }

        function startAutoScroll() {

            if (
                isInteracting ||
                document.hidden ||
                animationFrame !== null
            ) {
                return;
            }

            grid.style.scrollSnapType = "none";
            lastFrameTime = 0;

            animationFrame = requestAnimationFrame(animate);
        }

        function stopAutoScroll() {

            if (animationFrame !== null) {
                cancelAnimationFrame(animationFrame);
                animationFrame = null;
            }

            grid.style.scrollSnapType = "";
            lastFrameTime = 0;
        }

        function pauseForInteraction() {

            isInteracting = true;

            clearTimeout(resumeTimeout);

            stopAutoScroll();
        }

        function resumeAfterInteraction() {

            isInteracting = false;

            clearTimeout(resumeTimeout);

            resumeTimeout = setTimeout(() => {
                startAutoScroll();
            }, 2500);
        }

        // Pause while the user touches or interacts with the carousel.
        grid.addEventListener("pointerdown", pauseForInteraction);

        grid.addEventListener("pointerup", resumeAfterInteraction);

        grid.addEventListener("pointercancel", resumeAfterInteraction);

        grid.addEventListener("wheel", () => {
            pauseForInteraction();
            resumeAfterInteraction();
        }, { passive: true });

        // Keep the loop seamless during manual scrolling.
        grid.addEventListener("scroll", normalizeScrollPosition, {
            passive: true
        });

        // Pause when the page is not visible.
        document.addEventListener("visibilitychange", () => {

            if (document.hidden) {
                stopAutoScroll();
            } else if (!isInteracting) {
                startAutoScroll();
            }
        });

        // Recalculate when the screen dimensions change.
        window.addEventListener("resize", () => {
            calculateLoopWidth();
        });

        calculateLoopWidth();

        startAutoScroll();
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