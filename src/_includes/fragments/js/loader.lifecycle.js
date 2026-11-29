/* Original DCLogic loader lifecycle; for future explicit integration. */
// loader: at least one full pass of the four shapes, longer only if the page is still loading (never past 5s)
const t0 = Date.now();
const finish = () => {
  if (this.loadedOnce) return;
  this.loadedOnce = true;
  // leave on the final circle: 3.1s into each 4s loop, the first such moment after loading finished
  const el = Date.now() - t0;
  const wait = reduce
    ? Math.max(0, 400 - el)
    : Math.ceil((el - 3100) / 4000) * 4000 + 3100 - el;
  this.loadT = setTimeout(() => {
    this.setState({ loaded: true });
    this.startT = setTimeout(
      () => {
        this.timer = setInterval(() => this.tick(), reduce ? 2600 : 1200);
      },
      reduce ? 0 : 3600,
    );
  }, wait);
};
try {
  if (document.readyState === "complete") finish();
  else window.addEventListener("load", finish, { once: true });
} catch (e) {
  finish();
}
this.loadMax = setTimeout(finish, 5000);
