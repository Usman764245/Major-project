const User = require("../models/user");

module.exports.signupRender = (req, res) => {
  res.render("users/signup.ejs");
};

module.exports.createSignup = async (req, res) => {
  try {
    let { username, email, password } = req.body;
    const newUser = new User({ username, email });
    const registerUser = await User.register(newUser, password);
    req.login(registerUser, (err) => {
      if (err) {
        next(err);
      }
      req.flash("success", "Welcome to wonderlust");
      res.redirect("/listings");
    });
  } catch (e) {
    req.flash("error", "username is already registered");
    res.redirect("/signup");
  }
};
module.exports.signinRender = (req, res) => {
  res.render("users/login.ejs");
};

module.exports.login = async (req, res) => {
  req.flash("success", "welcome to wonderlust");
  let redirecturl = res.locals.redirectUrl || "/listings";
  delete req.session.redirectUrl;
  res.redirect(redirecturl);
};

module.exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash("success", "you have been logout");
    res.redirect("/listings");
  });
};
