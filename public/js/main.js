(function () {
  const header = document.getElementById("header");
  const mobileBtn = document.querySelector(".mobile-menu-btn");
  const nav = document.getElementById("main-nav");
  const overlay = document.getElementById("mobile-overlay");

  function closeMobileMenu() {
    if (!nav) return;
    const isSiteNav = nav.classList.contains("site-nav");
    const isLegacyNav = nav.classList.contains("nav");
    nav.classList.remove("open");
    if (isSiteNav) {
      nav.style.transform = window.innerWidth <= 1080 ? "translateX(105%)" : "";
      nav.style.visibility = window.innerWidth <= 1080 ? "hidden" : "";
    } else if (isLegacyNav) {
      nav.style.transform = window.innerWidth <= 768 ? "translateY(-120%)" : "";
      nav.style.visibility = window.innerWidth <= 768 ? "hidden" : "";
    }
    overlay?.classList.remove("active");
    overlay?.setAttribute("hidden", "");
    if (overlay) overlay.style.display = "none";
    mobileBtn?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");
  }

  function openMobileMenu() {
    if (!nav) return;
    const isSiteNav = nav.classList.contains("site-nav");
    const isLegacyNav = nav.classList.contains("nav");
    nav.classList.add("open");
    if (isSiteNav) {
      nav.style.transform = "none";
      nav.style.visibility = "visible";
    } else if (isLegacyNav) {
      nav.style.transform = "none";
      nav.style.visibility = "visible";
    }
    overlay?.classList.add("active");
    overlay?.removeAttribute("hidden");
    if (overlay) overlay.style.display = "block";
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
    if (link.matches(".nav-dropdown > .nav-item")) return;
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
