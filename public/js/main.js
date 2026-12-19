(function () {
  const header = document.getElementById("header");
  const mobileBtn = document.querySelector(".mobile-menu-btn");
  const nav = document.getElementById("main-nav");
  const overlay = document.getElementById("mobile-overlay");

  function closeMobileMenu() {
    if (!nav) return;
    nav.classList.remove("open");
    overlay?.classList.remove("active");
    overlay?.setAttribute("hidden", "");
    mobileBtn?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");
  }

  function openMobileMenu() {
    if (!nav) return;
    nav.classList.add("open");
    overlay?.classList.add("active");
    overlay?.removeAttribute("hidden");
    mobileBtn?.setAttribute("aria-expanded", "true");
    document.body.classList.add("no-scroll");
  }

  if (header) {
    const onScroll = () => {
      header.classList.toggle("header-scrolled", window.scrollY > 50);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  if (mobileBtn && nav) {
    mobileBtn.addEventListener("click", () => {
      if (nav.classList.contains("open")) closeMobileMenu();
      else openMobileMenu();
    });
  }

  overlay?.addEventListener("click", closeMobileMenu);

  nav?.querySelectorAll("a.nav-item, .nav-dropdown__menu a, .mobile-cta a").forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth <= 1080) closeMobileMenu();
    });
  });

  // Mobile dropdown toggle (Private Client menu)
  document.querySelectorAll(".nav-dropdown > .nav-item").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      if (window.innerWidth > 1080) return;
      e.preventDefault();
      btn.parentElement.classList.toggle("open");
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMobileMenu();
  });

  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-item").forEach((link) => {
    const href = link.getAttribute("href");
    if (!href || href.startsWith("#")) return;
    const isActive =
      href === currentPath ||
      (currentPath === "index.html" && (href === "/" || href === "index.html"));
    if (isActive) link.classList.add("active");
  });

  // Scroll reveal animation
  const revealEls = document.querySelectorAll("[data-reveal]");
  if (revealEls.length) {
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      revealEls.forEach((el) => io.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }
  }
})();
