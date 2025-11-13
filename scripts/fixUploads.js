const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config();
const Document = require("../Models/Document");
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));
async function fixDocuments() {
  const uploadsDir = path.join(__dirname, "..", "uploads");

  const docs = await Document.find();
  for (let doc of docs) {
    const fileName = path.basename(doc.fileUrl || "");
    const filePath = path.join(uploadsDir, fileName);

    if (!fs.existsSync(filePath)) {
      console.log(`File not found for document ${doc._id}: ${fileName}`);
    } else {
      console.log(`File exists for document ${doc._id}`);
    }

    if (doc.thumbnailUrl) {
      const thumbName = path.basename(doc.thumbnailUrl);
      const thumbPath = path.join(uploadsDir, "previews", thumbName);
      if (!fs.existsSync(thumbPath)) {
        console.log(`Thumbnail not found for document ${doc._id}`);
      }
    }
  }

  console.log("Done!");
  mongoose.disconnect();
}

fixDocuments();
