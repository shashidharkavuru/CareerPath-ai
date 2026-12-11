// middleware/setCurrentUser.js
// Makes the logged-in user (if any) available to every EJS view as `currentUser`.

function setCurrentUser(req, res, next) {
  res.locals.currentUser = req.session.userId
    ? { id: req.session.userId, name: req.session.userName }
    : null;
  next();
}

module.exports = setCurrentUser;