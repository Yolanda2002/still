// The first visit works with only the HTML response. Upgrade visible previews
// two at a time, retaining the embedded image if decoding fails.
(() => {
  const queue = [];
  const waiting = new Map(
    Object.entries(previewAssets).map(([url, small]) => [small, url]),
  );
  const observer = new IntersectionObserver((entries) => {
    entries.sort(
      (a, b) =>
        Number(shelfEl.contains(b.target)) - Number(shelfEl.contains(a.target)),
    );
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      const bg = entry.target.style.backgroundImage;
      for (const [small, url] of waiting) {
        if (!bg.includes(small)) continue;
        queue.push([url, small]);
        waiting.delete(small);
      }
    }
    upgrade();
  });
  function watch(root) {
    if (root.nodeType !== 1) return;
    if (root.style.backgroundImage.includes("data:image/webp"))
      observer.observe(root);
    root
      .querySelectorAll('[style*="data:image/webp"]')
      .forEach((el) => observer.observe(el));
  }
  const additions = new MutationObserver((records) => {
    if (!waiting.size) {
      additions.disconnect();
      observer.disconnect();
      return;
    }
    for (const record of records) record.addedNodes.forEach(watch);
  });
  let busy = 0;
  function upgrade() {
    while (busy < 2 && queue.length) {
      const [url, small] = queue.shift();
      const img = new Image();
      busy++;
      img.fetchPriority = "low";
      img.decoding = "async";
      img.onload = () => {
        for (const list of [pics, tapes, stamps, skins]) {
          list.forEach((v, i) => {
            if (typeof v === "string" && v.includes(small))
              list[i] = v.replaceAll(small, url);
          });
        }
        document.querySelectorAll("[style]").forEach((el) => {
          const bg = el.style.backgroundImage;
          if (bg.includes(small))
            el.style.backgroundImage = bg.replaceAll(small, url);
        });
        busy--;
        upgrade();
      };
      img.onerror = () => {
        busy--;
        upgrade();
      };
      img.src = url;
    }
  }
  window.addEventListener(
    "load",
    () =>
      setTimeout(() => {
        watch(document.body);
        additions.observe(document.body, { childList: true, subtree: true });
      }, 350),
    {
      once: true,
    },
  );
})();
const welcome = document.getElementById("arrival");
const firstShelf = new MutationObserver(() => {
  if (volumes.children.length) {
    firstShelf.disconnect();
    requestAnimationFrame(() => welcome?.remove());
  }
});
firstShelf.observe(volumes, { childList: true });
setTimeout(() => welcome?.remove(), 5000);
