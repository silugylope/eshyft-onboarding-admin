/* Shared UI behaviours: mobile drawer, dropdown menus, toasts.
   Used by state-flows.html and state-flow.html. */
(function () {
  "use strict";

  /* ---------------------------------------------------------------
     Mobile off-canvas sidebar drawer
     --------------------------------------------------------------- */
  var menuToggle = document.getElementById("menu-toggle");
  var scrim = document.getElementById("scrim");

  function openDrawer() {
    document.body.classList.add("drawer-open");
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "true");
  }
  function closeDrawer() {
    document.body.classList.remove("drawer-open");
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
  }
  if (menuToggle) {
    menuToggle.addEventListener("click", function () {
      if (document.body.classList.contains("drawer-open")) closeDrawer();
      else openDrawer();
    });
  }
  if (scrim) scrim.addEventListener("click", closeDrawer);

  /* ---------------------------------------------------------------
     Dropdown menus  — markup:
       <div class="dropdown" data-dropdown>
         <button class="dropdown__trigger" aria-haspopup="true" aria-expanded="false">…</button>
         <div class="menu" role="menu">…<button class="menu__item" role="menuitem">…</button></div>
       </div>
     --------------------------------------------------------------- */
  var openMenu = null;

  function closeAllMenus() {
    if (!openMenu) return;
    var trigger = openMenu.querySelector(".dropdown__trigger, [data-menu-trigger]");
    var menu = openMenu.querySelector(".menu");
    menu.classList.remove("is-open");
    // Undo any fixed-position overrides applied on open.
    menu.style.position = menu.style.top = menu.style.right = menu.style.left = "";
    if (trigger) trigger.setAttribute("aria-expanded", "false");
    openMenu = null;
  }

  function openDropdown(dd) {
    closeAllMenus();
    var trigger = dd.querySelector(".dropdown__trigger, [data-menu-trigger]");
    var menu = dd.querySelector(".menu");
    menu.classList.add("is-open");
    if (trigger) trigger.setAttribute("aria-expanded", "true");
    openMenu = dd;
    // Menus inside a scroll container (the table body) would be clipped —
    // pin them to the viewport with fixed positioning, aligned to the trigger.
    if (trigger && dd.closest(".table-wrap")) {
      var r = trigger.getBoundingClientRect();
      menu.style.position = "fixed";
      menu.style.top = (r.bottom + 4) + "px";
      menu.style.right = (window.innerWidth - r.right) + "px";
      menu.style.left = "auto";
    }
    // Move focus into the menu so the arrow-key handler works and the
    // role=menu contract is honoured. Prefer the checked item.
    var target = menu.querySelector('.menu__item[aria-checked="true"]') ||
                 menu.querySelector('.menu__item:not([disabled])');
    if (target) target.focus();
  }

  // A fixed-positioned menu would drift if the table scrolls or the window
  // resizes — close it instead of letting it float out of place.
  document.querySelectorAll(".table-wrap").forEach(function (w) {
    w.addEventListener("scroll", function () { closeAllMenus(); }, { passive: true });
  });
  window.addEventListener("resize", function () { closeAllMenus(); });

  function focusItem(menu, idx) {
    var items = menu.querySelectorAll('.menu__item:not([disabled])');
    if (!items.length) return;
    idx = (idx + items.length) % items.length;
    items[idx].focus();
  }

  document.addEventListener("click", function (e) {
    var trigger = e.target.closest(".dropdown__trigger, [data-menu-trigger]");
    if (trigger) {
      var dd = trigger.closest("[data-dropdown]");
      if (dd === openMenu) closeAllMenus();
      else openDropdown(dd);
      e.stopPropagation();
      return;
    }
    // Activating a menu item: after the page handler closes the menu,
    // return focus to its trigger (unless the action navigated away).
    var item = e.target.closest(".menu__item");
    if (item && openMenu) {
      var trig = openMenu.querySelector(".dropdown__trigger, [data-menu-trigger]");
      requestAnimationFrame(function () { if (trig && document.contains(trig)) trig.focus(); });
      return;
    }
    // Dead nav links in the prototype.
    var nav = e.target.closest(".nav-item");
    if (nav && nav.getAttribute("href") === "#") {
      e.preventDefault();
      if (window.showToast) window.showToast("This section isn’t available in this prototype.");
      closeDrawer();
      return;
    }
    // click elsewhere closes
    if (!e.target.closest(".menu")) closeAllMenus();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (openMenu) {
        var t = openMenu.querySelector(".dropdown__trigger, [data-menu-trigger]");
        closeAllMenus();
        if (t) t.focus();
      } else if (document.body.classList.contains("drawer-open")) {
        closeDrawer();
        if (menuToggle) menuToggle.focus();
      }
      return;
    }
    if (!openMenu) return;
    var menu = openMenu.querySelector(".menu");
    var items = Array.prototype.slice.call(menu.querySelectorAll('.menu__item:not([disabled])'));
    var current = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); focusItem(menu, current + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); focusItem(menu, current - 1); }
    else if (e.key === "Home") { e.preventDefault(); focusItem(menu, 0); }
    else if (e.key === "End") { e.preventDefault(); focusItem(menu, items.length - 1); }
  });

  // Expose to other scripts
  window.UI = {
    closeAllMenus: closeAllMenus,
    closeDrawer: closeDrawer
  };

  /* ---------------------------------------------------------------
     Toasts
     --------------------------------------------------------------- */
  var region = document.getElementById("toast-region");
  window.showToast = function (message) {
    if (!region) return;
    var el = document.createElement("div");
    el.className = "toast";
    // No role here: #toast-region is already aria-live="polite".
    el.innerHTML =
      '<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>' +
      '<span></span>';
    el.querySelector("span").textContent = message;
    region.appendChild(el);
    setTimeout(function () {
      el.style.transition = "opacity .25s ease";
      el.style.opacity = "0";
      setTimeout(function () { el.remove(); }, 250);
    }, 2600);
  };
})();
