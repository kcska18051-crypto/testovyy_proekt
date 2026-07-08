(function () {
  var root = document.documentElement;
  var tabs = document.querySelectorAll(".article-tab-button");
  var panels = document.querySelectorAll(".article-tab-content");
  var tocLinks = document.querySelectorAll(".article-toc__nav a");
  var sections = document.querySelectorAll(".article-section[id]");
  var headerOffset = 110;

  function setActiveTab(name, updateUrl) {
    tabs.forEach(function (tab) {
      var active = tab.dataset.tab === name;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });

    panels.forEach(function (panel) {
      panel.classList.toggle("active", panel.dataset.tabPanel === name);
    });

    if (updateUrl) {
      var url = new URL(window.location.href);
      url.searchParams.set("tab", name);
      window.history.replaceState({}, "", url.toString());
    }
  }

  function scrollToTarget(target) {
    if (!target) return;
    var top = target.getBoundingClientRect().top + window.pageYOffset - headerOffset;
    window.scrollTo({ top: top, behavior: "smooth" });
  }

  function activateToc(id) {
    tocLinks.forEach(function (link) {
      link.classList.toggle("active", link.getAttribute("href") === "#" + id);
    });
  }

  function updateActiveByScroll() {
    var current = sections[0] ? sections[0].id : "";
    var marker = headerOffset + 36;

    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= marker) {
        current = section.id;
      }
    });

    activateToc(current);
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      setActiveTab(tab.dataset.tab, true);
    });
  });

  document.querySelectorAll("[data-open-docs]").forEach(function (button) {
    button.addEventListener("click", function () {
      setActiveTab("docs", true);
      window.setTimeout(function () {
        scrollToTarget(document.getElementById("article-tabs"));
      }, 40);
    });
  });

  tocLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      var target = document.querySelector(link.getAttribute("href"));
      if (!target) return;

      event.preventDefault();
      setActiveTab("description", true);
      activateToc(target.id);
      scrollToTarget(target);
      history.replaceState({}, "", link.getAttribute("href"));
    });
  });

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      updateActiveByScroll();
      ticking = false;
    });
  }, { passive: true });

  var toc = document.querySelector(".article-toc");
  var tocToggle = document.querySelector(".article-toc__toggle");
  if (toc && tocToggle) {
    tocToggle.addEventListener("click", function () {
      var open = toc.classList.toggle("is-open");
      tocToggle.setAttribute("aria-expanded", open ? "true" : "false");
      tocToggle.textContent = open ? "\u0421\u043a\u0440\u044b\u0442\u044c \u0441\u043e\u0434\u0435\u0440\u0436\u0430\u043d\u0438\u0435" : "\u041f\u043e\u043a\u0430\u0437\u0430\u0442\u044c \u0441\u043e\u0434\u0435\u0440\u0436\u0430\u043d\u0438\u0435";
    });
  }

  var url = new URL(window.location.href);
  var tabFromQuery = url.searchParams.get("tab");
  if (tabFromQuery === "docs") {
    setActiveTab("docs", false);
  }

  if (window.location.hash) {
    var hashTarget = document.querySelector(window.location.hash);
    if (hashTarget) {
      setActiveTab("description", false);
      window.setTimeout(function () {
        scrollToTarget(hashTarget);
      }, 80);
    }
  }

  root.style.setProperty("--sticky-top", headerOffset + "px");
  updateActiveByScroll();
})();
