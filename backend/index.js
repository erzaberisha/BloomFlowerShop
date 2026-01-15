require("dotenv").config();

require("dotenv").config();
console.log("JWT_SECRET loaded?", !!process.env.JWT_SECRET);


const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");
const path = require("path");

// ROUTES
const auth = require("./routes/auth");
const users = require("./routes/users");
const products = require("./routes/products");
const orders = require("./routes/orders");

const app = express();

// CORS fix (lejon Authorization header nga Go Live)
app.use(
  cors({
    origin: ["http://127.0.0.1:5500", "http://localhost:5500"],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// handle preflight requests
app.options("*", cors());

app.use(express.json());

// Serve images folders
app.use(
  "/picsForBouquets",
  express.static(path.join(__dirname, "..", "picsForBouquets"))
);

app.use("/pic", express.static(path.join(__dirname, "..", "pic")));

// API routes
app.use("/api/auth", auth);
app.use("/api/users", users);
app.use("/api/products", products);
app.use("/api/orders", orders);

app.get("/health", (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 5000;

// Connect to MongoDB and start server
MongoClient.connect(process.env.DB_CONNECTION)
  .then((client) => {
    const db = client.db(process.env.DB_NAME);
    app.set("db", db);

    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });
