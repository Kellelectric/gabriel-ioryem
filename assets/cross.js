// Moving between pages: the picture you tap grows into the page it opens, and shrinks back when you return.
// Loaded in the head because the browser asks for the names before it draws the new page.
(() => {
  const path = url => { try { return new URL(url).pathname; } catch { return ""; } };
  const study = p => /^\/projects\/[^/]+\/$/.test(p);
  const picture = other => {
    if (!study(other)) return study(location.pathname) ? document.querySelector(".study-top") : null;
    const seen = [...document.querySelectorAll(`a[href="${other}"]`)].filter(a => a.querySelector("img")).map(a => ({ a, r: a.getBoundingClientRect() })).filter(x => x.r.width && x.r.bottom > 0 && x.r.top < innerHeight);
    return seen[0]?.a || (study(location.pathname) ? document.querySelector(".study-top") : null);
  };
  const name = (event, other) => {
    const el = event.viewTransition && picture(other); if (!el) return;
    el.style.viewTransitionName = "picture";
    event.viewTransition.finished.finally(() => { el.style.viewTransitionName = ""; });
  };
  addEventListener("pageswap", e => name(e, path(e.activation?.entry?.url)));
  // On a study the arriving picture is always its own opening picture.
  addEventListener("pagereveal", e => { const from = path(window.navigation?.activation?.from?.url); name(e, study(location.pathname) ? "" : from); });
})();
