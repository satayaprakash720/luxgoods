/* ============================================================
   LUXGOODS — shared site script
   - Mobile navigation
   - Product search
   - Login state + cart (localStorage)
   - Add to cart, toasts, login prompt
   - Back-to-top button
   - Optional GSAP entrance animations
   ============================================================ */
(function () {
  "use strict";

  const CART_KEY = "luxgoods_cart";
  const CURRENCY = "Ks";
  const USD_TO_MMK = 3500;
  const USERS_KEY = "luxgoods_users";
  const CURRENT_USER_KEY = "luxgoods_current_user";
  const DEMO_ACCOUNT = { username: "admin", password: "pwd123321", email: "abc@gmail.com" };

  /* ----------------------------- Storage helpers ----------------------------- */
  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      const parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (error) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  }

  /* ----------------------------- Auth helpers ----------------------------- */
  function getUsers() {
    const users = readJSON(USERS_KEY, {});
    return users && typeof users === "object" && !Array.isArray(users) ? users : {};
  }

  function saveUsers(users) {
    return writeJSON(USERS_KEY, users);
  }

  function getCurrentUser() {
    try {
      return localStorage.getItem(CURRENT_USER_KEY) || "";
    } catch (error) {
      return "";
    }
  }

  function setCurrentUser(username) {
    try {
      if (username) localStorage.setItem(CURRENT_USER_KEY, username);
      else localStorage.removeItem(CURRENT_USER_KEY);
    } catch (error) {
      /* storage unavailable — ignore */
    }
    updateAuthUI();
  }

  function updateAuthUI() {
    const user = getCurrentUser();
    document.querySelectorAll("#login").forEach(function (link) {
      if (user) {
        link.textContent = "Logout (" + user + ")";
        link.setAttribute("href", "#");
        link.setAttribute("data-auth", "logout");
        link.setAttribute("title", "Click to log out");
      } else {
        link.textContent = "Login";
        link.setAttribute("href", "login.html");
        link.removeAttribute("data-auth");
        link.removeAttribute("title");
      }
    });
  }

  /* ----------------------------- Cart helpers ----------------------------- */
  function formatPrice(value) {
    const number = Number(value);
    const amount = isFinite(number) ? Math.round(number) : 0;
    return CURRENCY + " " + amount.toLocaleString("en-US");
  }

  function getCart() {
    const cart = readJSON(CART_KEY, []);
    if (!Array.isArray(cart)) return [];
    let migrated = false;
    const items = cart
      .filter(function (item) {
        return (
          item &&
          typeof item.name === "string" &&
          item.name.trim() !== "" &&
          typeof item.price === "number" &&
          isFinite(item.price) &&
          item.price >= 0 &&
          typeof item.qty === "number" &&
          item.qty > 0
        );
      })
      .map(function (item) {
        let price = item.price;
        // Carts saved before prices switched to MMK still hold USD amounts.
        // Convert them once so old carts show the correct totals.
        if (price > 0 && price < 1000) {
          price = Math.round(price * USD_TO_MMK);
          migrated = true;
        }
        return {
          name: item.name,
          price: price,
          image: typeof item.image === "string" ? item.image : "",
          qty: Math.floor(item.qty)
        };
      });
    if (migrated) writeJSON(CART_KEY, items);
    return items;
  }

  function saveCart(cart) {
    const ok = writeJSON(CART_KEY, Array.isArray(cart) ? cart : []);
    updateCartCount();
    return ok;
  }

  function getCartCount() {
    return getCart().reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
  }

  function updateCartCount() {
    const count = getCartCount();
    document.querySelectorAll(".cart-count").forEach(function (el) {
      el.textContent = count > 99 ? "99+" : String(count);
      el.classList.toggle("show", count > 0);
    });
  }

  /* ----------------------------- Toast + modal ----------------------------- */
  function showToast(message, type) {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      container.setAttribute("role", "status");
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = "toast" + (type === "error" ? " toast--error" : "");

    const icon = document.createElement("i");
    icon.className = type === "error" ? "ri-error-warning-line" : "ri-checkbox-circle-line";

    const text = document.createElement("span");
    text.textContent = message;

    toast.appendChild(icon);
    toast.appendChild(text);
    container.appendChild(toast);

    window.setTimeout(function () {
      toast.classList.add("hide");
      window.setTimeout(function () {
        toast.remove();
      }, 320);
    }, 2600);
  }

  function onModalKeydown(event) {
    if (event.key === "Escape") closeModal();
  }

  function closeModal() {
    const overlay = document.getElementById("lux-modal");
    if (overlay) overlay.remove();
    document.removeEventListener("keydown", onModalKeydown);
  }

  function openModal(innerHTML) {
    closeModal();
    const overlay = document.createElement("div");
    overlay.id = "lux-modal";
    overlay.className = "modal-overlay";
    overlay.innerHTML = '<div class="modal" role="dialog" aria-modal="true">' + innerHTML + "</div>";

    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) closeModal();
    });
    overlay.querySelectorAll("[data-close-modal]").forEach(function (btn) {
      btn.addEventListener("click", closeModal);
    });

    document.body.appendChild(overlay);
    document.addEventListener("keydown", onModalKeydown);

    const focusTarget = overlay.querySelector("a, button");
    if (focusTarget) focusTarget.focus();
    return overlay;
  }

  function showLoginPrompt() {
    const currentPage = (window.location.pathname.split("/").pop() || "index.html") || "index.html";
    const loginUrl = "login.html?redirect=" + encodeURIComponent(currentPage);
    openModal(
      '<div class="modal__icon"><i class="ri-lock-2-line"></i></div>' +
        "<h3>Please log in first</h3>" +
        "<p>You need to be logged in before adding items to your cart.</p>" +
        '<div class="modal__actions">' +
        '<button type="button" class="btn btn--ghost" data-close-modal>Cancel</button>' +
        '<a class="btn btn--primary" href="' + loginUrl + '"><i class="ri-login-box-line"></i> Go to Login</a>' +
        "</div>"
    );
  }

  /* ----------------------------- Add to cart ----------------------------- */
  function addToCart(button) {
    if (!button) return;

    if (!getCurrentUser()) {
      showLoginPrompt();
      return;
    }

    const card = button.closest(".product__card");
    if (!card) return;

    const nameEl = card.querySelector("h4");
    const priceEl = card.querySelector("p");
    const imgEl = card.querySelector("img");
    if (!nameEl || !priceEl) return;

    const name = nameEl.textContent.replace(/\s+/g, " ").trim();
    const rawPrice = priceEl.getAttribute("data-price") || priceEl.textContent;
    const price = parseFloat(String(rawPrice).replace(/[^0-9.]/g, ""));
    if (!name || isNaN(price)) {
      showToast("Sorry, this product could not be added.", "error");
      return;
    }

    const cart = getCart();
    const existing = cart.find(function (item) {
      return item.name === name;
    });

    if (existing) existing.qty += 1;
    else
      cart.push({
        name: name,
        price: price,
        image: imgEl ? imgEl.getAttribute("src") || "" : "",
        qty: 1
      });

    if (!saveCart(cart)) {
      showToast("Could not save your cart. Please check browser storage.", "error");
      return;
    }

    button.classList.add("clicked");
    button.disabled = true;
    window.setTimeout(function () {
      button.classList.remove("clicked");
      button.disabled = false;
    }, 700);

    showToast("“" + name + "” added to cart");
  }

  /* ----------------------------- Mobile navigation ----------------------------- */
  function initNav() {
    const menuBtn = document.getElementById("menu-btn");
    const navLinks = document.getElementById("nav-links");
    if (!menuBtn || !navLinks) return;

    const icon = menuBtn.querySelector("i");
    const desktopQuery = window.matchMedia ? window.matchMedia("(min-width: 1024px)") : null;
    const noHoverQuery = window.matchMedia ? window.matchMedia("(hover: none)") : null;

    function isDesktop() {
      return desktopQuery ? desktopQuery.matches : window.innerWidth >= 1024;
    }

    function closeMenu() {
      navLinks.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      if (icon) icon.className = "ri-menu-line";
    }

    function closeSubmenus(except) {
      navLinks.querySelectorAll("li.submenu-open").forEach(function (item) {
        if (item !== except) item.classList.remove("submenu-open");
      });
    }

    function toggleMenu() {
      const isOpen = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
      if (icon) icon.className = isOpen ? "ri-close-line" : "ri-menu-line";
    }

    menuBtn.setAttribute("role", "button");
    menuBtn.setAttribute("tabindex", "0");
    menuBtn.setAttribute("aria-label", "Toggle navigation menu");
    menuBtn.setAttribute("aria-controls", "nav-links");
    menuBtn.setAttribute("aria-expanded", "false");

    menuBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      toggleMenu();
    });

    menuBtn.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleMenu();
      }
    });

    // Touch devices cannot hover the desktop "Products" dropdown: the first tap
    // opens the submenu and the next tap follows the link.
    navLinks.querySelectorAll("li").forEach(function (item) {
      if (!item.querySelector(".cotagory_menu")) return;
      const link = item.querySelector("a");
      if (!link) return;
      link.addEventListener("click", function (event) {
        const noHover = noHoverQuery ? noHoverQuery.matches : false;
        if (!isDesktop() || !noHover) return;
        if (!item.classList.contains("submenu-open")) {
          event.preventDefault();
          closeSubmenus(item);
          item.classList.add("submenu-open");
        }
      });
    });

    document.addEventListener("click", function (event) {
      const target = event.target instanceof Node ? event.target : null;
      if (!target) return;

      if (navLinks.classList.contains("open") && !navLinks.contains(target) && !menuBtn.contains(target)) {
        closeMenu();
      }

      if (!(target instanceof Element) || !target.closest(".nav__links > li")) {
        closeSubmenus();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeMenu();
        closeSubmenus();
      }
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    window.addEventListener("resize", function () {
      if (isDesktop()) {
        closeMenu();
        closeSubmenus();
      }
    });
  }

  /* ----------------------------- Product search ----------------------------- */
  function initSearch() {
    const searchInput = document.getElementById("search-input");
    if (!searchInput) return;

    const grid = document.querySelector(".product__grid");
    if (!grid) return;

    const cards = Array.prototype.slice.call(grid.querySelectorAll(".product__card"));
    let emptyState = null;

    searchInput.addEventListener("input", function () {
      const query = searchInput.value.toLowerCase().trim();
      let visible = 0;

      cards.forEach(function (card) {
        const titleEl = card.querySelector("h4");
        const name = titleEl ? titleEl.textContent.toLowerCase() : "";
        const show = query === "" || name.indexOf(query) !== -1;
        card.style.display = show ? "" : "none";
        if (show) visible += 1;
      });

      if (!emptyState) {
        emptyState = document.createElement("div");
        emptyState.className = "empty-state search-empty";
        emptyState.innerHTML =
          '<i class="ri-search-eye-line"></i>' +
          "<h3>No products found</h3>" +
          "<p>Try a different search term.</p>";
        emptyState.hidden = true;
        grid.insertAdjacentElement("afterend", emptyState);
      }
      emptyState.hidden = visible !== 0;
    });
  }

  /* ----------------------------- Back to top ----------------------------- */
  function initToTop() {
    const button = document.getElementById("toTop");
    if (!button) return;

    function toggleButton() {
      button.classList.toggle("show", window.scrollY > 400);
    }

    button.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    window.addEventListener("scroll", toggleButton, { passive: true });
    toggleButton();
  }

  /* ----------------------------- GSAP entrance animations ----------------------------- */
  function initAnimations() {
    if (!window.gsap) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const gsap = window.gsap;

    if (window.innerWidth >= 1024 && document.querySelector(".nav__links")) {
      gsap.from(".nav__links > li", {
        y: -16,
        opacity: 0,
        duration: 0.5,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform,opacity"
      });
    }

    if (document.querySelector(".header__content > div")) {
      gsap.from(".header__content > div", {
        y: 26,
        opacity: 0,
        duration: 0.8,
        delay: 0.15,
        ease: "power2.out",
        clearProps: "transform,opacity"
      });
    }

    if (window.ScrollTrigger) {
      gsap.registerPlugin(window.ScrollTrigger);
      gsap.utils.toArray(".product__grid").forEach(function (grid) {
        const cards = grid.querySelectorAll(".product__card");
        if (!cards.length) return;
        gsap.from(cards, {
          y: 28,
          duration: 0.55,
          stagger: 0.06,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: grid,
            start: "top 92%",
            once: true
          }
        });
      });
    }
  }

  /* ----------------------------- Global listeners ----------------------------- */
  document.addEventListener("click", function (event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const logoutTrigger = target.closest('[data-auth="logout"]');
    if (logoutTrigger) {
      event.preventDefault();
      setCurrentUser("");
      showToast("You have been logged out");
      if (document.body.classList.contains("auth-page")) {
        window.location.href = "index.html";
      }
      return;
    }

    const dismiss = target.closest("[data-close-modal]");
    if (dismiss) closeModal();
  });

  /* ----------------------------- Init + public API ----------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initSearch();
    initToTop();
    initAnimations();
    updateCartCount();
    updateAuthUI();
  });

  // Public API used by page scripts and inline onclick handlers
  window.addToCart = addToCart;
  window.LuxGoods = {
    CART_KEY: CART_KEY,
    USERS_KEY: USERS_KEY,
    CURRENT_USER_KEY: CURRENT_USER_KEY,
    DEMO_ACCOUNT: DEMO_ACCOUNT,
    CURRENCY: CURRENCY,
    USD_TO_MMK: USD_TO_MMK,
    formatPrice: formatPrice,
    getCart: getCart,
    saveCart: saveCart,
    getCartCount: getCartCount,
    updateCartCount: updateCartCount,
    getUsers: getUsers,
    saveUsers: saveUsers,
    getCurrentUser: getCurrentUser,
    setCurrentUser: setCurrentUser,
    showToast: showToast,
    openModal: openModal,
    closeModal: closeModal
  };
})();
