const videoVals = (self, v, key, chapters, total) => {
  const id = "kv-" + key,
    st = self.state,
    t = st[key + "T"] || 0;
  if (!self["_vw" + key]) {
    self["_vw" + key] = true;
    const hook = (n) => {
      try {
        const el = document.getElementById(id);
        if (!el) {
          if (n < 40) setTimeout(() => hook(n + 1), 150);
          return;
        }
        let last = -1;
        el.addEventListener("timeupdate", () => {
          const now = Math.floor(el.currentTime * 4) / 4;
          if (now !== last) {
            last = now;
            self.setState({ [key + "T"]: el.currentTime });
          }
        });
        el.addEventListener("play", () =>
          self.setState({ [key + "Paused"]: false }),
        );
        el.addEventListener("pause", () =>
          self.setState({ [key + "Paused"]: true }),
        );
      } catch (e) {}
    };
    try {
      setTimeout(() => hook(0), 0);
    } catch (e) {}
  }
  const cur = chapters.reduce((a, c, i) => (t >= c[1] ? i : a), 0);
  v[key + "Chaps"] = chapters.map((c, i) => {
    const end = i + 1 < chapters.length ? chapters[i + 1][1] : total;
    const w =
      i < cur
        ? 100
        : i > cur
          ? 0
          : Math.max(0, Math.min(100, ((t - c[1]) / (end - c[1])) * 100));
    return {
      n: String(i + 1),
      t: c[0],
      on: i === cur ? "true" : "false",
      w: w.toFixed(1) + "%",
      go: () => {
        try {
          const el = document.getElementById(id);
          if (el) {
            el.currentTime = c[1] + 0.05;
            el.play();
          }
        } catch (e) {}
        self.setState({ [key + "T"]: c[1] });
      },
    };
  });
  const paused = !!st[key + "Paused"];
  v[key + "On"] = !paused;
  v[key + "Off"] = paused;
  v[key + "PlayLabel"] = paused ? "Play video" : "Pause video";
  v[key + "Toggle"] = () => {
    try {
      const el = document.getElementById(id);
      if (el) {
        if (el.paused) el.play();
        else el.pause();
      }
    } catch (e) {}
  };
};
