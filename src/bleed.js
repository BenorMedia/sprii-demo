/*
 * Full-bleed helper: stretches `el` to the full viewport width even when it lives inside a
 * centred, max-width container (e.g. a Webflow container). Pure JS so it also works inside
 * grid/flex parents and doesn't rely on 100vw (which includes the scrollbar and would cause
 * horizontal scrolling). Ancestors must not use overflow:hidden or they would clip it.
 */
export function bleed(el, mount) {
  const apply = () => {
    el.style.width = "auto";
    el.style.marginLeft = "0";
    const left = el.getBoundingClientRect().left + (window.pageXOffset || 0);
    el.style.width = document.documentElement.clientWidth + "px";
    el.style.marginLeft = -left + "px";
  };
  const shown = () => !el.hidden;
  window.addEventListener("resize", () => { if (shown()) apply(); });
  if (window.ResizeObserver) {
    let w = mount.clientWidth;
    new ResizeObserver(() => { if (mount.clientWidth !== w) { w = mount.clientWidth; if (shown()) apply(); } }).observe(mount);
  }
  return apply;
}
