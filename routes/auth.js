const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/User");

const router = express.Router();

// HOME
router.get("/", (req, res) => {
  res.render("index");
});

// AUTH PAGE
router.get("/auth", (req, res) => {
  res.render("auth");
});

// SIGN UP
router.post("/signup", async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;

  // Check passwords match
  if (password !== confirmPassword) {
    req.flash("error", "Passwords do not match");
    return res.redirect("/auth");
  }

  // Check if email exists
  const exist = await User.findOne({ email });
  if (exist) {
    req.flash("error", "Email already exists");
    return res.redirect("/auth");
  }

  // Hash password and create user
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
  });

  // Store session
  req.session.userId = user._id;
  req.flash("success", "Account created successfully");
  res.redirect("/products");
});

// SIGN IN
router.post("/signin", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    req.flash("error", "Invalid email or password");
    return res.redirect("/auth");
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    req.flash("error", "Invalid email or password");
    return res.redirect("/auth");
  }

  // Store session
  req.session.userId = user._id;
  req.flash("success", "Welcome back 👋");
  res.redirect("/products");
});

// LOGOUT
router.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/");
});

module.exports = router;
