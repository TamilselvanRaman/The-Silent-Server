/**
 * Middleware: Logger
 * Logs the HTTP method and URL for incoming requests.
 */
const loggerMiddleware = (req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
};

module.exports = loggerMiddleware;
