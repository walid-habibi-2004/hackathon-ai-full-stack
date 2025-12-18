function isAuthenticated(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  } else {
    req.flash("error", "Please login to access this page");
    res.redirect("/auth");
  }
}

module.exports = isAuthenticated;
