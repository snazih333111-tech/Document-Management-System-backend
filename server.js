const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");

const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();
const authMiddleware = require("./Middleware/authMiddleware");
const multer = require("multer");
const upload = multer({ dest: "uploads/" });
const workspaceRoutes = require("./Routes/workspaceRoutes");
const documentRoutes = require("./Routes/documentRoutes");

const app = express();
const trashRoutes = require("./Routes/trashRoutes");
app.use(bodyParser.json());

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/workspaces", workspaceRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/trash", trashRoutes);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log(" Connected to MongoDB"))
  .catch((err) => console.error(" MongoDB connection error:", err));

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

db.connect((err) => {
  if (err) {
    console.error(" Database connection failed:", err);
    return;
  }
  console.log(" Connected to MySQL database!");
});

app.post("/register", async (req, res) => {
  try {
    const { name, email, password, nationalId } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const sql =
      "INSERT INTO Users (name, email, password, national_id) VALUES (?, ?, ?, ?)";
    db.query(sql, [name, email, hashedPassword, nationalId], (err) => {
      if (err) {
        console.error("Database error:", err);
        return res.status(500).json({ message: "Database error" });
      }
      res.status(200).json({ message: "Successfully registered" });
    });
  } catch (err) {
    console.error(" Registration error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/login", (req, res) => {
  const sql = "SELECT * FROM Users WHERE email = ?";
  db.query(sql, [req.body.email], async (err, data) => {
    if (err) {
      console.error(" Database error:", err);
      return res.status(500).json({ message: "Database error" });
    }

    if (data.length > 0) {
      const user = data[0];
      const isPasswordCorrect = await bcrypt.compare(
        req.body.password,
        user.password
      );

      if (isPasswordCorrect) {
        const token = jwt.sign(
          { id: user.id, nationalId: user.national_id },
          process.env.JWT_SECRET,
          { expiresIn: "20d" }
        );
        return res.status(200).json({
          message: "Login successful",
          token: token,
        });
      } else {
        return res.status(401).json({ message: "Invalid email or password" });
      }
    } else {
      return res.status(401).json({ message: "Invalid email or password" });
    }
  });
});
app.get("/api/profile", authMiddleware, (req, res) => {
  const sql =
    "SELECT name, email, national_id, profile_image FROM Users WHERE id = ?";
  db.query(sql, [req.user.id], (err, data) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ message: "Database error" });
    }

    if (data.length === 0)
      return res.status(404).json({ message: "User not found" });

    const user = data[0];
    res.status(200).json({
      name: user.name,
      email: user.email,
      nationalId: user.national_id,
      profileImage: user.profile_image,
    });
  });
});

app.post("/documents/upload", upload.single("file"), async (req, res) => {
  try {
    console.log(req.file);
    console.log(req.body);

    res.status(200).json({ message: "Uploaded successfully", file: req.file });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});
app.put("/api/profile", authMiddleware, (req, res) => {
  const { name, email, profileImage } = req.body;

  const sql = `
    UPDATE Users 
    SET name = ?, email = ?, profile_image = ?
    WHERE id = ?
  `;

  db.query(sql, [name, email, profileImage, req.user.id], (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ message: "Database error" });
    }
    res.status(200).json({ message: "Profile updated successfully" });
  });
});

const PORT = process.env.PORT || 8081;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
