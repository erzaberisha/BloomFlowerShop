const express = require("express");
const mongodb = require("mongodb");

const router = express.Router();

const validate = data => {
  const errors = {};

  if (!data.name) errors.name = "Name field can't be blank";
  if (!data.description) errors.description = "Description field can't be blank";
  if (!data.price) errors.price = "Price field can't be blank";
  if (!data.image) errors.image = "Image field can't be blank";
  if (data.price <= 0) errors.price = "Wrong price";

  return errors;
};

router.get("/", async (req, res) => {
  try {
    const db = req.app.get("db");
    const products = await db.collection("products").find({}).toArray();
    res.json({ products });
  } catch (err) {
    res.status(500).json({ errors: { global: err.message } });
  }
});

router.get("/:_id", async (req, res) => {
  try {
    const db = req.app.get("db");
    const product = await db.collection("products").findOne({
      _id: new mongodb.ObjectId(req.params._id),
    });

    res.json({ product });
  } catch (err) {
    res.status(500).json({ errors: { global: err.message } });
  }
});

router.post("/", async (req, res) => {
  try {
    const db = req.app.get("db");
    const errors = validate(req.body.product);

    if (Object.keys(errors).length !== 0) {
      return res.status(400).json({ errors });
    }

    const result = await db.collection("products").insertOne(req.body.product);

    res.json({
      product: { ...req.body.product, _id: result.insertedId },
    });
  } catch (err) {
    res.status(500).json({ errors: { global: err.message } });
  }
});

router.put("/:_id", async (req, res) => {
  try {
    const db = req.app.get("db");
    const { _id, ...productData } = req.body.product;
    const errors = validate(productData);

    if (Object.keys(errors).length !== 0) {
      return res.status(400).json({ errors });
    }

    const result = await db.collection("products").findOneAndUpdate(
      { _id: new mongodb.ObjectId(req.params._id) },
      { $set: productData },
      { returnDocument: "after" }
    );

    res.json({ product: result.value });
  } catch (err) {
    res.status(500).json({ errors: { global: err.message } });
  }
});

router.delete("/:_id", async (req, res) => {
  try {
    const db = req.app.get("db");
    await db.collection("products").deleteOne({
      _id: new mongodb.ObjectId(req.params._id),
    });

    res.json({});
  } catch (err) {
    res.status(500).json({ errors: { global: err.message } });
  }
});

module.exports = router;
