const root = document.documentElement;
const motionButtons = Array.from(document.querySelectorAll(".motion-toggle"));
const replayButton = document.querySelector(".replay");
const progressBar = document.querySelector(".scroll-meter span");
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
let reduceMotion = prefersReduced.matches;
let heroTimeline;
let ambientTweens = [];

const setMotionState = (value) => {
  reduceMotion = value;
  root.dataset.reduceMotion = String(value);
  motionButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(value));
    button.textContent = value ? "Restore motion" : "Reduce motion";
  });

  if (window.gsap) {
    ambientTweens.forEach((tween) => tween.paused(value));
    gsap.set(".magnetic", { x: 0, y: 0, rotateX: 0, rotateY: 0 });

    if (heroTimeline) {
      if (value) {
        heroTimeline.progress(1).pause();
      } else if (heroTimeline.progress() === 1) {
        heroTimeline.restart();
      }
    }
  }
};

const updateProgress = () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
  progressBar.style.width = `${Math.min(progress * 100, 100)}%`;
};

const fallbackReveal = () => {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );

  document.querySelectorAll(".reveal").forEach((item) => observer.observe(item));
};

const buildGsapAnimations = () => {
  if (!window.gsap) {
    fallbackReveal();
    return;
  }

  gsap.registerPlugin(window.ScrollTrigger);

  heroTimeline = gsap.timeline({
    defaults: { duration: 0.85, ease: "power3.out" },
    paused: true,
  });

  heroTimeline
    .from(".brand, .topbar nav a, .motion-toggle:not(.mirror)", {
      y: -18,
      opacity: 0,
      stagger: 0.05,
    })
    .from(".eyebrow, h1, .hero-copy > p:not(.eyebrow), .hero-actions .button", {
      y: 28,
      opacity: 0,
      stagger: 0.08,
    }, "-=0.45")
    .from(".stage", { scale: 0.94, opacity: 0 }, "-=0.6")
    .from(".node", { scale: 0, opacity: 0, stagger: 0.12, ease: "back.out(1.8)" }, "-=0.35");

  heroTimeline.play(0);

  ambientTweens = [
    gsap.to(".orbit-a", {
    rotate: 360,
    duration: 24,
    ease: "none",
    repeat: -1,
    transformOrigin: "50% 50%",
  }),

    gsap.to(".orbit-b", {
    rotate: -336,
    duration: 32,
    ease: "none",
    repeat: -1,
    transformOrigin: "50% 50%",
  }),

    gsap.to(".pulse-core", {
    scale: 1.08,
    duration: 1.8,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
  }),
  ];

  gsap.utils.toArray(".reveal").forEach((item) => {
    gsap.from(item, {
      y: 48,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: {
        trigger: item,
        start: "top 84%",
        toggleActions: "play none none reverse",
      },
    });
  });

  gsap.utils.toArray(".step").forEach((item, index) => {
    gsap.to(item, {
      y: index % 2 === 0 ? -28 : 28,
      scrollTrigger: {
        trigger: ".timeline",
        start: "top bottom",
        end: "bottom top",
        scrub: 0.8,
      },
    });
  });

  setMotionState(reduceMotion);
};

const bindMagneticHover = () => {
  if (!window.gsap) return;

  document.querySelectorAll(".magnetic").forEach((item) => {
    item.addEventListener("pointermove", (event) => {
      if (reduceMotion) return;

      const rect = item.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;

      gsap.to(item, {
        x: x * 0.08,
        y: y * 0.12,
        rotateX: y * -0.04,
        rotateY: x * 0.04,
        duration: 0.35,
        ease: "power2.out",
      });
    });

    item.addEventListener("pointerleave", () => {
      if (reduceMotion) return;

      gsap.to(item, {
        x: 0,
        y: 0,
        rotateX: 0,
        rotateY: 0,
        duration: 0.55,
        ease: "elastic.out(1, 0.55)",
      });
    });
  });
};

motionButtons.forEach((button) => {
  button.addEventListener("click", () => setMotionState(!reduceMotion));
});

replayButton.addEventListener("click", () => {
  if (heroTimeline && !reduceMotion) {
    heroTimeline.restart();
  }
});

prefersReduced.addEventListener("change", (event) => setMotionState(event.matches));
window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);

window.addEventListener("load", () => {
  buildGsapAnimations();
  bindMagneticHover();
  updateProgress();
});
