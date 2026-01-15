const express = require("express");
const bcrypt = require("bcrypt");
const isEmail = require("validator/lib/isEmail");

const router = express.Router();

/**
 * VALIDATION
 */
async function validate(user, db) {
  const errors = {};

  try {
    const existingUser = await db
      .collection("users")
      .findOne({ email: user.email });

    if (existingUser) errors.email = "User with such email already exists";
    if (!user.email) errors.email = "Can't be blank";
    if (!isEmail(user.email)) errors.email = "Invalid email address";
    if (!user.password) errors.password = "Can't be blank";
    if (user.password !== user.passwordConfirmation) {
      errors.passwordConfirmation = "Passwords must match";
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  } catch (err) {
    return {
      isValid: false,
      errors: { global: `Database error: ${err.message}` },
    };
  }
}

/**
 * REGISTER USER
 */
router.post("/", async (req, res) => {
  try {
    const db = req.app.get("db");
    const userData = req.body.user;

    const { isValid, errors } = await validate(userData, db);

    if (!isValid) {
      return res.status(400).json({ errors });
    }

    const user = {
      email: userData.email,
      password: bcrypt.hashSync(userData.password, 10),
      role: "user",
    };

    await db.collection("users").insertOne(user);

    res.json({});
  } catch (err) {
    res.status(500).json({ errors: { global: err.message } });
  }
});

module.exports = router;
