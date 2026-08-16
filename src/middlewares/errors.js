function notFound(req, res) { res.status(404).json({ error: 'Route not found' }); }
function errorHandler(error, req, res, next) { console.error(`[error] ${error.message}`); res.status(error.status || 500).json({ error: error.message || 'Internal server error' }); }
module.exports = { notFound, errorHandler };
