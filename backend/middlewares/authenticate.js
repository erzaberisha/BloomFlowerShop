const jwt = require("jsonwebtoken");

module.exports = function authenticate(req, res, next) {
  console.log("AUTH HEADER:", req.headers.authorization);
  console.log(process.env.JWT_SECRET)
  try {
    const token = req.headers.authorization || "";
    
    if (!token) {
      return res.status(401).json({ errors: { global: "Unauthorized" } });
    }
  
    const newToken = token.split(' ')[1];
    const payload = jwt.verify(newToken, process.env.JWT_SECRET);

    // normalize userId (gjithe string)
    const userId =
      (payload.userId && payload.userId.toString && payload.userId.toString()) ||
      payload.userId;

    if (!userId) {
      return res.status(401).json({ errors: { global: "Unauthorized" } });
    }

    req.user = { ...payload, userId };
    next();
  } catch (err) {
    console.log(err)
  return res.status(401).json({ errors: { global: "Invalid token" } });
}

};
