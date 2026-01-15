const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const router = express.Router();

/**
 * LOGIN
 * POST /api/auth
 * body: { credentials: { email, password } }
 */
router.post("/", async (req, res) => {
  try {
    const db = req.app.get("db");
    const creds = req.body && req.body.credentials ? req.body.credentials : {};

    const email = (creds.email || "").trim();
    const password = creds.password || "";

    if (!email || !password) {
      return res
        .status(400)
        .json({ errors: { global: "Email and password are required" } });
    }

    const user = await db.collection("users").findOne({ email });

    if (!user) {
      return res.status(401).json({ errors: { global: "Unauthorized" } });
    }

    const ok = bcrypt.compareSync(password, user.password);
    if (!ok) {
      return res.status(401).json({ errors: { global: "Unauthorized" } });
    }

    // IMPORTANT: userId e kom bo string
    const token = jwt.sign(
      {
        userId: user._id.toString(),
        email: user.email,
        role: user.role || "user",
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({ token });
  } catch (err) {
    return res.status(500).json({ errors: { global: err.message } });
  }
});

module.exports = router;
