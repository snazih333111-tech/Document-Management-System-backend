require("dotenv").config();
const mongoose = require("mongoose");
const path = require("path");
const generateThumbnail = require("../services/generateThumbnail");
const Document = require("../Models/Document");

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("Connected to MongoDB");

    const docs = await Document.find({
      $or: [{ previewBase64: null }, { thumbnailUrl: null }],
    });

    console.log(`Found ${docs.length} documents without thumbnail`);

    for (const doc of docs) {
      console.log(`Generating thumbnail for ${doc.name} (${doc._id})...`);

      const filePath = path.join(__dirname, "..", doc.fileUrl);
      const result = await generateThumbnail(filePath, doc.type);

      if (result) {
        doc.previewBase64 = result;
        doc.thumbnailUrl = null;
        await doc.save();
        console.log(` Thumbnail generated for ${doc.name}`);
      } else {
        doc.previewBase64 = null;
        doc.thumbnailUrl = null;
        await doc.save();
        console.log(` Failed to generate thumbnail for ${doc.name}`);
      }
    }

    console.log("All thumbnails processed!");
    process.exit(0);
  } catch (err) {
    console.error("Error generating thumbnails:", err);
    process.exit(1);
  }
}

main();
