// In-memory limiter (single server). Use a shared store if you run several.
module.exports = (max, minutes = 15) => {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now(), key = `${req.ip}:${req.params.id || ""}`;
    let h = hits.get(key);
    if (!h || h.until < now) hits.set(key, (h = { n: 0, until: now + minutes * 60000 }));
    if (++h.n > max) return res.status(429).json({ success: false, message: "Too many attempts. Try again later." });
    next();
  };
};
