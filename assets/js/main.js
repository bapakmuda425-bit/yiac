/* Main interactions — Yayasan Islam An-Nur Cilawu */
(() => {
  "use strict";

  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".primary-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Tutup navigasi" : "Buka navigasi");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Buka navigasi");
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    const updateBackToTop = () => {
      backToTop.classList.toggle("visible", window.scrollY > 420);
    };
    window.addEventListener("scroll", updateBackToTop, { passive: true });
    updateBackToTop();
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // News search: filters the sample article cards in the browser.
  const searchInput = document.getElementById("news-search");
  const newsCards = [...document.querySelectorAll(".news-card")];
  const emptyState = document.getElementById("empty-state");
  if (searchInput && newsCards.length) {
    searchInput.addEventListener("input", () => {
      const query = searchInput.value.trim().toLocaleLowerCase("id");
      let visibleCount = 0;
      newsCards.forEach((card) => {
        const haystack = `${card.dataset.search || ""} ${card.textContent}`.toLocaleLowerCase("id");
        const match = haystack.includes(query);
        card.hidden = !match;
        if (match) visibleCount += 1;
      });
      if (emptyState) emptyState.hidden = visibleCount !== 0;
    });
  }

  // Contact form validation. It creates an email draft; it does not send/store data.
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const feedback = document.getElementById("form-feedback");
      const formData = new FormData(contactForm);
      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const subject = String(formData.get("subject") || "").trim();
      const message = String(formData.get("message") || "").trim();

      if (!name || name.length < 2 || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
          !subject || message.length < 10) {
        feedback.textContent = "Periksa kembali formulir. Lengkapi semua kolom dan gunakan email yang valid.";
        feedback.classList.add("error");
        return;
      }

      feedback.classList.remove("error");
      // Pesan disimpan lokal pada browser pengunjung. Ini hanya demonstrasi frontend,
      // bukan inbox terpusat. Gunakan backend untuk menerima pesan lintas perangkat.
      const key = "annur_cms_v1";
      try {
        const current = JSON.parse(localStorage.getItem(key) || "null") || {};
        current.settings = current.settings || {};
        current.programs = Array.isArray(current.programs) ? current.programs : [];
        current.news = Array.isArray(current.news) ? current.news : [];
        current.gallery = Array.isArray(current.gallery) ? current.gallery : [];
        current.messages = Array.isArray(current.messages) ? current.messages : [];
        current.messages.push({
          id: `msg-${Date.now()}`,
          name, email, subject, message,
          date: new Date().toISOString().slice(0, 10)
        });
        localStorage.setItem(key, JSON.stringify(current));
        feedback.textContent = "Pesan tersimpan pada browser ini. Untuk inbox terpusat, website perlu dihubungkan ke backend.";
        contactForm.reset();
      } catch (error) {
        feedback.textContent = "Pesan tidak dapat disimpan pada browser. Silakan hubungi yayasan melalui kontak resmi.";
        feedback.classList.add("error");
      }
    });
  }
})();