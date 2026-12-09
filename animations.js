/* =========================
   RF OFFICIAL - ANIMATION SYSTEM
   GSAP + ScrollTrigger: scroll entrance
   Motion: micro-interactions
   Lenis: smooth scrolling
   Graceful fallback if a CDN is unavailable.
========================= */
(() => {
    "use strict";

    const prefersReducedMotion = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Respect the visitor's accessibility preference.
    if (prefersReducedMotion) return;

    const gsapReady = Boolean(window.gsap && window.ScrollTrigger);
    const motionApi = window.Motion || window.motion || null;
    const motionAnimate = motionApi && typeof motionApi.animate === "function"
        ? motionApi.animate
        : null;
    const LenisConstructor = window.Lenis;

    // 1) GSAP: reveal content as each section enters the viewport.
    if (gsapReady) {
        document.documentElement.classList.add("rf-motion-ready");
        gsap.registerPlugin(ScrollTrigger);

        const sections = Array.from(document.querySelectorAll(
            "header, main.container > .card, .container > .card"
        ));

        sections.forEach((element, index) => {
            // Keep the welcome and editor usable immediately; animate only visual entrance.
            element.classList.add("rf-motion-target");

            gsap.fromTo(element,
                { autoAlpha: 0, y: 22 },
                {
                    autoAlpha: 1,
                    y: 0,
                    duration: 0.65,
                    delay: index === 0 ? 0 : 0.04,
                    ease: "power2.out",
                    clearProps: "opacity,visibility,transform",
                    scrollTrigger: {
                        trigger: element,
                        start: "top 88%",
                        once: true
                    }
                }
            );
        });

        // Recalculate trigger positions after images/fonts/layout settle.
        window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
    }

    // 2) Motion: small spring-like feedback for buttons and profile avatar.
    if (motionAnimate) {
        const interactiveElements = document.querySelectorAll(
            "button, .public-preview-link"
        );

        interactiveElements.forEach(element => {
            element.addEventListener("pointerenter", () => {
                motionAnimate(element, { scale: 1.035 }, {
                    type: "spring",
                    stiffness: 420,
                    damping: 24
                });
            });

            element.addEventListener("pointerleave", () => {
                motionAnimate(element, { scale: 1 }, {
                    type: "spring",
                    stiffness: 420,
                    damping: 26
                });
            });
        });

        const avatar = document.querySelector(".profile-avatar");
        if (avatar) {
            avatar.addEventListener("pointerenter", () => {
                motionAnimate(avatar, { scale: 1.055, rotate: 1.5 }, {
                    type: "spring",
                    stiffness: 300,
                    damping: 22
                });
            });
            avatar.addEventListener("pointerleave", () => {
                motionAnimate(avatar, { scale: 1, rotate: 0 }, {
                    type: "spring",
                    stiffness: 300,
                    damping: 24
                });
            });
        }
    }

    // 3) Lenis: smooth wheel/trackpad scroll. Touch scrolling stays native on mobile.
    if (typeof LenisConstructor === "function") {
        const lenis = new LenisConstructor({
            duration: 1.05,
            smoothWheel: true,
            syncTouch: false
        });

        if (gsapReady) {
            lenis.on("scroll", ScrollTrigger.update);
            gsap.ticker.add((time) => {
                lenis.raf(time * 1000);
            });
            gsap.ticker.lagSmoothing(0);
        } else {
            const raf = (time) => {
                lenis.raf(time);
                requestAnimationFrame(raf);
            };
            requestAnimationFrame(raf);
        }

        // Keep a reference available for optional anchor navigation/debugging.
        window.rfOfficialLenis = lenis;
    }

    // Diagnostics without interrupting the rest of the website.
    if (!gsapReady) console.warn("RF OFFICIAL: GSAP/ScrollTrigger tidak tersedia; animasi scroll dilewati.");
    if (!motionAnimate) console.warn("RF OFFICIAL: Motion tidak tersedia; micro-interaction dilewati.");
    if (typeof LenisConstructor !== "function") console.warn("RF OFFICIAL: Lenis tidak tersedia; scroll native tetap aktif.");
})();
