// Use the caller's scoped reader so each access layer keeps its filters.
module.exports = (all) => async (n, w = {}, lock = false) =>
  (await all(n, w, { limit: 1, lock }))[0];
