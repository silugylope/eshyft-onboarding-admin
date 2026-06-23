/* State flow detail (Maryland builder): accordion stages + row actions. */
(function () {
  "use strict";

  /* ---- Accordion ----------------------------------------------------- */
  function setStage(stage, open) {
    stage.classList.toggle("is-open", open);
    stage.querySelector(".stage__header").setAttribute("aria-expanded", String(open));
    // Collapsed panel is fully removed from layout + tab order + AT via `hidden`.
    var panel = stage.querySelector(".stage__panel");
    if (panel) panel.hidden = !open;
  }
  document.querySelectorAll(".stage__header").forEach(function (header) {
    header.addEventListener("click", function () {
      var stage = header.closest(".stage");
      setStage(stage, !stage.classList.contains("is-open"));
    });
  });
  // Deep-link: exactly #open expands every stage on load.
  if (window.location.hash === "#open") {
    document.querySelectorAll(".stage").forEach(function (s) { setStage(s, true); });
  }

  /* ---- Inject requirement kebab menus -------------------------------- */
  var kebabTemplate =
    '<div class="dropdown" data-dropdown>' +
    '<button class="icon-btn icon-btn--sm" data-menu-trigger aria-haspopup="menu" aria-expanded="false" aria-label="Requirement actions">' +
    '<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/></svg>' +
    "</button>" +
    '<div class="menu menu--end" role="menu">' +
    '<button class="menu__item" role="menuitem" data-req-action="edit">' +
    '<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>Edit requirement</button>' +
    '<button class="menu__item" role="menuitem" data-req-action="duplicate">' +
    '<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>Duplicate</button>' +
    "</div></div>";

  document.querySelectorAll(".req__kebab").forEach(function (slot) {
    slot.innerHTML = kebabTemplate;
  });

  /* ---- Requirement menu actions -------------------------------------- */
  document.addEventListener("click", function (e) {
    var item = e.target.closest("[data-req-action]");
    if (!item) return;
    e.stopPropagation();
    if (window.UI) window.UI.closeAllMenus();
    var req = item.closest(".req");
    var title = req ? req.querySelector(".req__title").textContent : "requirement";
    var action = item.getAttribute("data-req-action");
    var verb = action === "edit" ? "Editing" : "Duplicating";
    window.showToast(verb + " “" + title + "” isn’t available in this prototype.");
  });

  /* ---- Edit licences ------------------------------------------------- */
  var editLic = document.getElementById("edit-licenses");
  if (editLic) {
    editLic.addEventListener("click", function () {
      window.showToast("Editing licences isn’t available in this prototype.");
    });
  }
})();
