(() => {
  const routes = {
    "#/": {
      title: "Home",
      render: window.FiascoViews.renderHomeView,
    },
    "#/setup": {
      title: "Setup",
      render: window.FiascoViews.renderSetupView,
    },
    "#/board": {
      title: "Board",
      render: window.FiascoViews.renderBoardView,
    },
    "#/tilt": {
      title: "Tilt",
      render: window.FiascoViews.renderTiltView,
    },
    "#/aftermath": {
      title: "Aftermath",
      render: window.FiascoViews.renderAftermathView,
    },
  };

  function initRouter(root) {
    if (!root) {
      return;
    }

    window.addEventListener("hashchange", () => renderRoute(root));
    renderRoute(root);
  }

  function renderRoute(root) {
    const route = getCurrentRoute();
    const view = routes[route] ?? routes["#/"];

    root.innerHTML = "";
    root.append(view.render());
    document.title = `${view.title} | Fiasco Companion`;
    updateActiveNavigation(route);
  }

  function getCurrentRoute() {
    if (!window.location.hash) {
      window.location.hash = "#/";
      return "#/";
    }

    return window.location.hash;
  }

  function updateActiveNavigation(route) {
    const links = document.querySelectorAll("[data-route]");

    links.forEach((link) => {
      const isActive = link.dataset.route === route;
      link.toggleAttribute("aria-current", isActive);
    });
  }

  window.FiascoRouter = {
    initRouter,
  };
})();
