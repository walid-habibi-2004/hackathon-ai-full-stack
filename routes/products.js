const express = require("express");
const Product = require("../models/Product");

const router = express.Router();

// middleware auth
function isAuthenticated(req, res, next) {
  if (req.session.userId) return next();
  req.flash("error", "Login first");
  res.redirect("/auth");
}

// ADD PRODUCT PAGE
router.get("/products/add", isAuthenticated, (req, res) => {
  res.render("add-product");
});

// ADD PRODUCT POST
router.post("/products/add", isAuthenticated, async (req, res) => {
  try {
    await Product.create(req.body);
    res.redirect("/products");
  } catch (err) {
    console.log(err);
    res.redirect("/products/add");
  }
});

// PRODUCTS LIST
router.get("/products", isAuthenticated, async (req, res) => {
  try {
    const { name, category, color } = req.query;
    let filter = {};

    if (name) {
      filter.name = { $regex: name, $options: "i" }; // case-insensitive
    }

    if (category) filter.category = category;
    if (color) filter.color = color;

    const products = await Product.find(filter);
    res.render("products", { products, query: req.query });
  } catch (err) {
    console.log(err);
    req.flash("error", "Cannot fetch products");
    res.redirect("/");
  }
});

// PRODUCT DETAILS
router.get("/products/:id", isAuthenticated, async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.redirect("/products");
  res.render("product-details", { product });
});

// DELETE
router.post('/delete/:id', async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.redirect('/products');
})

module.exports = router;
