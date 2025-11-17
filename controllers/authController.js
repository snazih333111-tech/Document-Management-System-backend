const User = require("../Models/User");
const jwt = require("jsonwebtoken");
const db = require("../Config/db");

exports.getProfile = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT name, email, national_id, profile_image FROM users WHERE id = ?",
      [req.userId]
    );

    if (rows.length === 0)
      return res.status(404).json({ message: "User not found" });

    const user = rows[0];
    res.json({
      name: user.name,
      email: user.email,
      nationalId: user.national_id,
      profileImage: user.profile_image,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const { name, email, profileImage } = req.body;

    await db.query(
      "UPDATE users SET name = ?, email = ?, profile_image = ? WHERE id = ?",
      [name, email, profileImage, userId]
    );

    res.json({ message: "Profile updated successfully" });
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ message: "Failed to update profile" });
  }
};
