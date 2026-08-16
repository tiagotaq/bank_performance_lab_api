const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
function gradualLatency(req, res, next) { const rate = req.arrivalRate; const delay = rate <= 50 ? 50 : rate <= 100 ? 150 : rate <= 150 ? 500 : 1500; wait(delay).then(next).catch(next); }
function abruptLatency(req, res, next) { wait(req.arrivalRate <= 100 ? 50 : 1500).then(next).catch(next); }
function gradualErrors(req, res, next) { const rate = req.arrivalRate; const chance = rate <= 50 ? 0 : rate <= 100 ? 0.1 : rate <= 150 ? 0.2 : 0.5; if (Math.random() < chance) return res.status(503).json({ error: 'Service temporarily unavailable' }); return next(); }
module.exports = { gradualLatency, abruptLatency, gradualErrors };
