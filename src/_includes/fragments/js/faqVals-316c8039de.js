const faqVals = (self, v, key, n) => {
  const open = self.state[key] === undefined ? 0 : self.state[key];
  for (let i = 0; i < n; i++) {
    v[key + i] = open === i ? "true" : "false";
    v[key + "Go" + i] = () => self.setState({ [key]: open === i ? -1 : i });
  }
};
