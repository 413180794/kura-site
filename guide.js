(function () {
  var root = document.documentElement;
  root.classList.add("js");

  var tabs = Array.prototype.slice.call(document.querySelectorAll(".brand-tab[data-brand]"));
  var panels = Array.prototype.slice.call(document.querySelectorAll(".brand-panel[data-brand]"));
  var validBrands = Object.create(null);
  tabs.forEach(function (btn) {
    var key = btn.getAttribute("data-brand");
    if (key) validBrands[key] = true;
  });

  function isValidBrand(brand) {
    return typeof brand === "string" && brand.length > 0 && Object.prototype.hasOwnProperty.call(validBrands, brand) && validBrands[brand] === true;
  }

  function selectBrand(brand, updateUrl, focusTab) {
    if (!isValidBrand(brand)) return;
    tabs.forEach(function (btn) {
      var active = btn.getAttribute("data-brand") === brand;
      btn.setAttribute("aria-selected", active ? "true" : "false");
      btn.setAttribute("tabindex", active ? "0" : "-1");
      if (active && focusTab) btn.focus();
    });
    panels.forEach(function (panel) {
      var active = panel.getAttribute("data-brand") === brand;
      if (active) {
        panel.removeAttribute("hidden");
      } else {
        panel.setAttribute("hidden", "");
      }
    });
    try {
      window.localStorage.setItem("kura_guide_brand", brand);
    } catch (_) {}
    if (updateUrl && window.history && window.history.replaceState) {
      try {
        var url = new URL(window.location.href);
        url.searchParams.set("brand", brand);
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      } catch (_) {}
    }
  }

  if (tabs.length && panels.length) {
    var initial = "synology";
    try {
      var params = new URLSearchParams(window.location.search);
      var fromQuery = params.get("brand");
      var fromHash = (window.location.hash || "").replace(/^#brand-/, "");
      var fromStore = "";
      try {
        fromStore = window.localStorage.getItem("kura_guide_brand") || "";
      } catch (_) {}
      if (isValidBrand(fromQuery)) initial = fromQuery;
      else if (isValidBrand(fromHash)) initial = fromHash;
      else if (isValidBrand(fromStore)) initial = fromStore;
    } catch (_) {}

    selectBrand(initial, false, false);

    tabs.forEach(function (btn, idx) {
      btn.addEventListener("click", function () {
        selectBrand(btn.getAttribute("data-brand"), true, false);
        btn.blur();
      });
      btn.addEventListener("keydown", function (e) {
        var nextIdx = -1;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          nextIdx = (idx + 1) % tabs.length;
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          nextIdx = (idx - 1 + tabs.length) % tabs.length;
        } else if (e.key === "Home") {
          nextIdx = 0;
        } else if (e.key === "End") {
          nextIdx = tabs.length - 1;
        }
        if (nextIdx >= 0) {
          e.preventDefault();
          selectBrand(tabs[nextIdx].getAttribute("data-brand"), true, true);
        }
      });
    });
  }

  // Close language dropdown when clicking outside or pressing Escape
  var langMenus = Array.prototype.slice.call(document.querySelectorAll("details.lang-menu"));
  if (langMenus.length) {
    document.addEventListener("click", function (e) {
      langMenus.forEach(function (menu) {
        if (menu.hasAttribute("open") && !menu.contains(e.target)) {
          menu.removeAttribute("open");
        }
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        langMenus.forEach(function (menu) {
          menu.removeAttribute("open");
        });
      }
    });
  }

  // Copy code snippet buttons with fallback
  var copyBtns = Array.prototype.slice.call(document.querySelectorAll(".copy-btn[data-copy-target]"));
  copyBtns.forEach(function (btn) {
    var defaultLabel = btn.textContent;
    var copiedLabel = btn.getAttribute("data-copied-label") || "Copied";
    var timer = null;

    function markCopied() {
      btn.textContent = copiedLabel;
      btn.setAttribute("data-copied", "true");
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        btn.textContent = defaultLabel;
        btn.removeAttribute("data-copied");
      }, 2000);
    }

    function fallbackCopy(text) {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        markCopied();
      } catch (_) {}
    }

    btn.addEventListener("click", function () {
      var targetId = btn.getAttribute("data-copy-target");
      var el = targetId ? document.getElementById(targetId) : null;
      if (!el) return;
      var text = el.textContent || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(markCopied, function () {
          fallbackCopy(text);
        });
      } else {
        fallbackCopy(text);
      }
    });
  });
})();
