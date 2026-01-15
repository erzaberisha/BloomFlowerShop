const express = require("express");
const mongodb = require("mongodb");
const authenticate = require("../middlewares/authenticate");

const router = express.Router();

// GET all orders (per users te kycur)
router.get("/", authenticate, async (req, res) => {
  try {
    const db = req.app.get("db");

    const userId = req.user?.userId; // nga JWT payload
    if (!userId) {
      return res.status(401).json({ errors: { global: "Unauthorized" } });
    }

    const orders = await db
      .collection("orders")
      .find({ userId: new mongodb.ObjectId(userId) })
      .toArray();

    res.json({ orders });
  } catch (err) {
    res.status(500).json({ errors: { global: err.message } });
  }
});

// CREATE order (checkout)
router.post("/", authenticate, async (req, res) => {
  try {
    const db = req.app.get("db");

    const userId = req.user?.userId; // nga JWT payload
    if (!userId) {
      return res.status(401).json({ errors: { global: "Unauthorized" } });
    }

    // prano edhe {order:{items,total}} edhe {items,total}
    const body = req.body?.order ? req.body.order : req.body;
    const { items, total } = body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ errors: { global: "Cart is empty" } });
    }

    const orderDoc = {
      userId: new mongodb.ObjectId(userId),
      items,
      total: Number(total) || 0,
      status: "pending",
      createdAt: new Date(),
    };

    const result = await db.collection("orders").insertOne(orderDoc);

    res.json({ order: { ...orderDoc, _id: result.insertedId } });
  } catch (err) {
    res.status(500).json({ errors: { global: err.message } });
  }
});

module.exports = router;
