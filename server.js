const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const flash = require("connect-flash");
const path = require("path");

const User = require("./models/User");
const Product = require("./models/Product");
const authRoutes = require("./routes/auth");
const productsRoutes = require("./routes/products");

const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");


// Session
app.use(
  session({
    secret: "secret123",
    resave: false,
    saveUninitialized: false,
  })
);

// Flash messages
app.use(flash());

// Pass user info & flash messages to views
app.use(async (req, res, next) => {
  if (req.session.userId) {
    res.locals.user = await User.findById(req.session.userId);
  } else {
    res.locals.user = null;
  }
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  next();
});

// Routes
app.use("/", authRoutes);
app.use("/", productsRoutes);

// Database
async function seedProducts() {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany([
      { name: "Condensateur", category: "electronics", color: "black", price: 99.99, imageUrl: "/images/Condensateur.jpg" },
      { name: "Diode", category: "electronics", color: "black", price: 249.99, imageUrl: "/images/Diode.jpg" },
      { name: "Memoire", category: "clothing", color: "white", price: 29.99, imageUrl: "/images/memoire.jpg" },
      { name: "processeur", category: "clothing", color: "black", price: 199.99, imageUrl: "/images/processeur-intel.jpg" }
    ]);
    console.log("Products added to DB");
  }
}

mongoose
  .connect("mongodb://127.0.0.1:27017/ecommerceAuth")
  .then(() => {
    console.log("MongoDB connected");
    seedProducts();
  })
  .catch(err => console.log(err));

// Start server
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
