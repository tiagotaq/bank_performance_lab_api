let windowStartedAt = Date.now(); let count = 0; let previousRate = 0;
function arrivalRate(req, res, next) { const now = Date.now(); if (now - windowStartedAt >= 1000) { previousRate = count; count = 0; windowStartedAt = now; } count += 1; req.arrivalRate = Math.max(count, previousRate); next(); }
function currentRate() { return Math.max(count, previousRate); }
module.exports = { arrivalRate, currentRate };
