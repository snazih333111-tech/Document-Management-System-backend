const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const { fromPath } = require("pdf2pic");
const Document = require("../Models/Document");
const Workspace = require("../Models/Workspace");
const generateThumbnail = async (doc) => {
  const uploadsDir = path.join(__dirname, "..", "uploads");
  const filePath = path.join(uploadsDir, path.basename(doc.fileUrl));

  const ext = path.extname(filePath).toLowerCase();
  const previewPath = path.join(uploadsDir, `${doc._id}-thumbnail.jpg`);

  try {
    if (doc.type.startsWith("image/")) {
      await sharp(filePath)
        .resize(300, 400, { fit: "cover" })
        .toFile(previewPath);
    } else if (doc.type === "application/pdf") {
      const convert = fromPath(filePath, {
        width: 300,
        height: 400,
        format: "jpg",
        savePath: uploadsDir,
      });
      await convert(1);
    }

    return `/uploads/${path.basename(previewPath)}`;
  } catch (err) {
    console.error("Failed to generate thumbnail:", err);
    return null;
  }
};

const getThumbnailPath = async (docId) => {
  const doc = await Document.findById(docId);
  if (!doc || !doc.thumbnailUrl) throw new Error("Thumbnail not found");

  return path.join(__dirname, "..", doc.thumbnailUrl);
};

const renameDocument = async (id, newName, user) => {
  const doc = await Document.findById(id);
  if (!doc) throw new Error("Document not found");

  doc.name = newName.trim();
  await doc.save();

  return doc;
};

const searchDocuments = async (workspaceId, searchTerm) => {
  try {
    if (!searchTerm || !workspaceId) return [];

    const regex = new RegExp(searchTerm, "i");

    const docs = await Document.find({
      workspaceId,
      isDeleted: false,
      $or: [{ name: regex }, { type: regex }, { tags: regex }],
    });

    return docs;
  } catch (err) {
    console.error("Error in searchDocuments:", err.message);
    throw new Error("Search failed");
  }
};

const uploadDocument = async (req) => {
  const { name, type, workspaceId, tags } = req.body;
  const file = req.file;
  if (!file) throw new Error("No file uploaded");

  const ownerNID = req.user?.nationalId;
  const cleanWorkspaceId = workspaceId?.trim();

  const tagsArray = Array.isArray(tags)
    ? tags
    : typeof tags === "string"
    ? tags.split(",").map((t) => t.trim())
    : [];

  const newDoc = await Document.create({
    name,
    type,
    workspaceId: cleanWorkspaceId,
    ownerNID,
    fileUrl: `/uploads/${file.filename}`,
    tags: tagsArray,
  });

  newDoc.thumbnailUrl = await generateThumbnail(newDoc);
  await newDoc.save();

  await Workspace.findByIdAndUpdate(workspaceId, {
    $push: { documents: newDoc._id },
  });

  return { message: "Document uploaded successfully", document: newDoc };
};
const softDeleteDocument = async (id, user) => {
  const doc = await Document.findById(id);
  if (!doc) throw new Error("Document not found");

  doc.isDeleted = true;
  await doc.save();
  return { message: "Document soft-deleted successfully", doc };
};

const getDocumentPreview = async (doc) => {
  try {
    if (!doc || !doc.fileUrl) throw new Error("Document or fileUrl is missing");

    const filePath = path.join(
      __dirname,
      "..",
      "uploads",
      path.basename(doc.fileUrl)
    );
    if (!fs.existsSync(filePath))
      throw new Error(`File not found: ${filePath}`);

    const ext = path.extname(filePath).toLowerCase();

    if (ext === ".pdf") {
      const fileBuffer = fs.readFileSync(filePath);

      return `data:application/pdf;base64,${fileBuffer.toString("base64")}`;
    }

    if ([".png", ".jpg", ".jpeg", ".gif"].includes(ext)) {
      const fileBuffer = fs.readFileSync(filePath);
      return `data:image/${ext.slice(1)};base64,${fileBuffer.toString(
        "base64"
      )}`;
    }

    const fileBuffer = fs.readFileSync(filePath);
    return `data:application/octet-stream;base64,${fileBuffer.toString(
      "base64"
    )}`;
  } catch (err) {
    console.error("Error in getDocumentPreview:", err.message);
    throw new Error(`Failed to generate preview: ${err.message}`);
  }
};

module.exports = {
  uploadDocument,
  getDocumentPreview,
  searchDocuments,
  getThumbnailPath,
  renameDocument,
  softDeleteDocument,
};
