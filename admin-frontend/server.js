require("dotenv").config();
const express = require("express");
const path = require("path");
const session = require("express-session");
const flash = require("connect-flash");
const expressLayouts = require("express-ejs-layouts");

const adminRoutes = require("./src/routes/adminRoutes");
const productsRoutes = require("./src/routes/productsRoutes");
const brandsRoutes = require("./src/routes/brandsRoutes");
const categoriesRoutes = require("./src/routes/categoriesRoutes");
const membershipsRoutes = require("./src/routes/membershipsRoutes");
const usersRoutes = require("./src/routes/usersRoutes");
const ordersRoutes = require("./src/routes/ordersRoutes");

const app = express();

//VIEW ENGINE 
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(expressLayouts);
app.set("layout", "layouts/main");

//MIDDLEWARE
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

//SESSION
app.use(
  session({
    secret: process.env.SESSION_SECRET || "devsessionsecret",
    resave: false,
    saveUninitialized: false,
  })
);

app.use(flash());

//LOCALS
app.use((req, res, next) => {
  res.locals.flashMessage = req.flash("error");
  res.locals.successMessage = req.flash("success");
  res.locals.token = req.session?.token || null;
  next();
});

//ROUTES
app.use("/", adminRoutes);
app.use("/", productsRoutes);
app.use("/", brandsRoutes);
app.use("/", categoriesRoutes);
app.use("/", membershipsRoutes);
app.use("/", usersRoutes);
app.use("/", ordersRoutes);

//SAFE FALLBACK
app.use((req, res) => {
  if (!req.session || !req.session.token) {
    return res.redirect("/login");
  }
  return res.redirect("/dashboard");
});

//start server 
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Admin frontend running on port ${PORT}`);
});
