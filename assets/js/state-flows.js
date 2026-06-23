/* State flows list: data-driven table with search, status filter and sort. */
(function () {
  "use strict";

  /* ---- Data ---------------------------------------------------------
     One fully-configured Active flow (Maryland) plus the remaining US
     states as drafts, with a couple of inactive flows for filter variety.
     Mirrors the Figma "all statuses" frame. ------------------------- */
  var MD_LICENSES = [
    { label: "CNA-I", type: "cna" },
    { label: "LPN", type: "lpn" },
    { label: "RN", type: "rn" }
  ];

  var rawStates = [
    ["AL", "Alabama", 125], ["AK", "Alaska", 125], ["AZ", "Arizona", 125],
    ["AR", "Arkansas", 125], ["CA", "California", 412], ["CO", "Colorado", 125],
    ["CT", "Connecticut", 125], ["DE", "Delaware", 63], ["FL", "Florida", 47],
    ["GA", "Georgia", 130], ["HI", "Hawaii", 38], ["ID", "Idaho", 71],
    ["IL", "Illinois", 168], ["IN", "Indiana", 142], ["IA", "Iowa", 96],
    ["KS", "Kansas", 88], ["KY", "Kentucky", 104], ["LA", "Louisiana", 119],
    ["ME", "Maine", 52], ["MA", "Massachusetts", 187], ["MI", "Michigan", 156],
    ["MN", "Minnesota", 133], ["MS", "Mississippi", 77], ["MO", "Missouri", 121],
    ["MT", "Montana", 41], ["NE", "Nebraska", 69], ["NH", "New Hampshire", 58],
    ["NJ", "New Jersey", 201], ["NM", "New Mexico", 83], ["NY", "New York", 389],
    ["NC", "North Carolina", 174], ["ND", "North Dakota", 33], ["OH", "Ohio", 162],
    ["OK", "Oklahoma", 97], ["OR", "Oregon", 110], ["PA", "Pennsylvania", 195],
    ["RI", "Rhode Island", 44], ["SC", "South Carolina", 128], ["SD", "South Dakota", 36],
    ["TN", "Tennessee", 139], ["TX", "Texas", 366], ["UT", "Utah", 92],
    ["VT", "Vermont", 29], ["VA", "Virginia", 151], ["WA", "Washington", 143],
    ["WV", "West Virginia", 61], ["WI", "Wisconsin", 124], ["WY", "Wyoming", 31]
  ];

  var flows = [{
    code: "MD", name: "Maryland", status: "active",
    licenses: MD_LICENSES, stages: 2, requirements: 8,
    activeNurses: 6198, inProgress: 345,
    lastEditedTs: Date.parse("2026-05-12T00:06:00"),
    lastEditedLabel: "05/12/2026, 12:06am", editedBy: "Katy T.",
    href: "state-flow.html"
  }];

  var inactiveSet = { NV: 1, WY: 1 }; // a couple of inactive flows
  // (Nevada is not in rawStates above; add it explicitly so the set is real)
  rawStates.push(["NV", "Nevada", 0]);

  rawStates.forEach(function (s) {
    var code = s[0];
    var inactive = !!inactiveSet[code];
    flows.push({
      code: code, name: s[1],
      status: inactive ? "inactive" : "draft",
      licenses: [], stages: null, requirements: null,
      activeNurses: null, inProgress: s[2] || null,
      lastEditedTs: inactive ? Date.parse("2025-11-02T09:00:00") : null,
      lastEditedLabel: inactive ? "11/02/2025, 9:00am" : null,
      editedBy: inactive ? "System" : null,
      href: null
    });
  });

  /* ---- State --------------------------------------------------------- */
  var state = { search: "", status: "all", sort: "edited" };

  var STATUS_LABEL = { active: "Active", draft: "Draft", inactive: "Inactive", all: "All statuses" };
  var SORT_LABEL = { edited: "Last edited", az: "Alphabetically: A-Z", za: "Alphabetically: Z-A" };

  /* ---- DOM ----------------------------------------------------------- */
  var tbody = document.getElementById("flow-rows");
  var emptyState = document.getElementById("empty-state");
  var searchInput = document.getElementById("search");
  var clearBtn = document.getElementById("clear-all");

  /* ---- Helpers ------------------------------------------------------- */
  function fmt(n) {
    if (n === null || n === undefined) return null;
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  function esc(str) {
    var d = document.createElement("div");
    d.textContent = str;
    return d.innerHTML;
  }
  function licensesHtml(list) {
    if (!list.length) return '<span class="muted">—</span>';
    return '<span class="licenses">' + list.map(function (l) {
      return '<span class="lic lic--' + l.type + '">' + esc(l.label) + "</span>";
    }).join("") + "</span>";
  }
  function cell(value, label, extraClass) {
    var v = (value === null || value === undefined) ? '<span class="muted">—</span>' : value;
    return '<td data-label="' + label + '"' + (extraClass ? ' class="' + extraClass + '"' : "") + ">" + v + "</td>";
  }

  /* ---- Filter + sort ------------------------------------------------- */
  function getVisible() {
    var q = state.search.trim().toLowerCase();
    var list = flows.filter(function (f) {
      if (state.status !== "all" && f.status !== state.status) return false;
      if (q && f.name.toLowerCase().indexOf(q) === -1 && f.code.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    list.sort(function (a, b) {
      if (state.sort === "az") return a.name.localeCompare(b.name);
      if (state.sort === "za") return b.name.localeCompare(a.name);
      // edited: most recent first, undated flows after (alphabetical)
      var ta = a.lastEditedTs, tb = b.lastEditedTs;
      if (ta && tb) return tb - ta;
      if (ta) return -1;
      if (tb) return 1;
      return a.name.localeCompare(b.name);
    });
    return list;
  }

  /* ---- Render -------------------------------------------------------- */
  function render() {
    var list = getVisible();
    tbody.innerHTML = list.map(function (f) {
      var statusCls = "status status--" + f.status;
      var nameCtl = f.href
        ? '<a class="flow-name__text" href="' + f.href + '">' + esc(f.name) + "</a>"
        : '<button type="button" class="flow-name__text" data-noflow data-code="' + f.code + '" style="border:none;background:none;padding:0;font:inherit;color:inherit;cursor:pointer;text-align:left;">' + esc(f.name) + "</button>";

      var edited = f.lastEditedLabel
        ? '<span class="edited"><span>' + esc(f.lastEditedLabel) + '</span><span class="edited__by">by ' + esc(f.editedBy) + "</span></span>"
        : '<span class="muted">—</span>';

      return '<tr data-code="' + f.code + '" data-status="' + f.status + '"' + (f.href ? ' data-href="' + f.href + '"' : "") + '>' +
        '<td class="flow-cell" data-label="State flow"><span class="flow-name"><span class="state-badge" aria-hidden="true">' + f.code + "</span>" + nameCtl + "</span></td>" +
        '<td data-label="Status"><span class="' + statusCls + '">' + STATUS_LABEL[f.status] + "</span></td>" +
        cell(licensesHtml(f.licenses), "Licences") +
        cell(fmt(f.stages), "Stages", "num") +
        cell(fmt(f.requirements), "Requirements", "num") +
        cell(fmt(f.activeNurses), "Active nurses", "num") +
        cell(fmt(f.inProgress), "In progress", "num") +
        cell(edited, "Last edited") +
        '<td class="col-actions">' + kebab(f) + "</td>" +
        "</tr>";
    }).join("");

    emptyState.hidden = list.length > 0;
    document.getElementById("flows-table").style.display = list.length ? "" : "none";
    updateClear();
  }

  function kebab(f) {
    return '<div class="dropdown" data-dropdown>' +
      '<button class="icon-btn icon-btn--sm" data-menu-trigger aria-haspopup="menu" aria-expanded="false" aria-label="Actions for ' + esc(f.name) + '">' +
      '<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/></svg>' +
      "</button>" +
      '<div class="menu menu--end" role="menu">' +
      '<button class="menu__item" role="menuitem" data-action="view" data-code="' + f.code + '">' +
      '<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>' +
      "View</button>" +
      "</div></div>";
  }

  /* ---- Interactions -------------------------------------------------- */
  function openFlow(code) {
    var f = flows.find(function (x) { return x.code === code; });
    if (!f) return;
    if (f.href) { window.location.href = f.href; return; }
    window.showToast(f.status === "inactive"
      ? f.name + " is inactive — reactivate it to configure."
      : f.name + " is a draft — open to start configuring.");
  }

  // Row / name click
  tbody.addEventListener("click", function (e) {
    if (e.target.closest(".col-actions")) return;          // kebab handles itself
    var noFlow = e.target.closest("[data-noflow]");
    if (noFlow) { e.preventDefault(); openFlow(noFlow.getAttribute("data-code")); return; }
    if (e.target.closest("a.flow-name__text")) return;     // native link
    var row = e.target.closest("tr");
    if (row) openFlow(row.getAttribute("data-code"));
  });

  // Kebab "View"
  tbody.addEventListener("click", function (e) {
    var item = e.target.closest('[data-action="view"]');
    if (!item) return;
    e.stopPropagation();
    window.UI.closeAllMenus();
    openFlow(item.getAttribute("data-code"));
  });

  // Search
  searchInput.addEventListener("input", function () {
    state.search = searchInput.value;
    render();
  });

  // Dropdown selection (status + sort)
  function wireMenu(menuId, key, valueElId, labelMap) {
    var menu = document.getElementById(menuId);
    menu.addEventListener("click", function (e) {
      var item = e.target.closest(".menu__item");
      if (!item) return;
      var val = item.getAttribute("data-value");
      state[key] = val;
      // update checked state
      menu.querySelectorAll(".menu__item").forEach(function (mi) {
        mi.setAttribute("aria-checked", String(mi === item));
      });
      document.getElementById(valueElId).textContent = labelMap[val];
      window.UI.closeAllMenus();
      render();
    });
  }
  wireMenu("status-menu", "status", "status-value", STATUS_LABEL);
  wireMenu("sort-menu", "sort", "sort-value", SORT_LABEL);

  // Clear all
  function updateClear() {
    var dirty = state.search.trim() !== "" || state.status !== "all" || state.sort !== "edited";
    clearBtn.hidden = !dirty;
  }
  clearBtn.addEventListener("click", function () {
    state = { search: "", status: "all", sort: "edited" };
    searchInput.value = "";
    document.getElementById("status-value").textContent = STATUS_LABEL.all;
    document.getElementById("sort-value").textContent = SORT_LABEL.edited;
    setSelected("status-menu", "all");
    setSelected("sort-menu", "edited");
    render();
  });
  function setSelected(menuId, val) {
    document.getElementById(menuId).querySelectorAll(".menu__item").forEach(function (mi) {
      mi.setAttribute("aria-checked", String(mi.getAttribute("data-value") === val));
    });
  }

  render();
})();
