const User = require("../Models/User");
const jwt = require("jsonwebtoken");

exports.getProfile = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT name, email, national_id FROM users WHERE id = ?",
      [req.userId]
    );

    if (rows.length === 0)
      return res.status(404).json({ message: "User not found" });

    const user = rows[0];
    res.json({
      name: user.name,
      email: user.email,
      nationalId: user.national_id,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
