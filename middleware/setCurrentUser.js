// middleware/setCurrentUser.js
// Makes the logged-in user and the current path available to every EJS view.

function setCurrentUser(req, res, next) {
  res.locals.currentUser = req.session.userId
    ? { id: req.session.userId, name: req.session.userName }
    : null;
  res.locals.currentPath = req.path;
  next();
}

module.exports = setCurrentUser;
