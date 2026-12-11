// middleware/errorHandler.js
// Last stop for any error passed with next(error) or thrown in a route.

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error("Unhandled error:", err);

  const status = err.status || 500;
  const message =
    status === 500
      ? "Something went wrong on our side. Please try again in a moment."
      : err.message;

  res.status(status).render("pages/error", {
    title: "Something went wrong",
    status,
    message,
  });
}

module.exports = errorHandler;