const Store = {
  save(data) { localStorage.setItem("sentimentResults", JSON.stringify(data)); },
  load() {
    try { return JSON.parse(localStorage.getItem("sentimentResults")); }
    catch (e) { return null; }
  }
};