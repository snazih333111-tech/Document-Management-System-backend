const documentService = require("../services/documentService");
const Document = require("../Models/Document");
const generateThumbnail = require("../services/generateThumbnail");
const path = require("path");
const fs = require("fs");
const { getThumbnailPath } = require("../services/documentService");
const Workspace = require("../Models/Workspace");

exports.getThumbnail = async (req, res) => {
  try {
    const filePath = await getThumbnailPath(req.params.id);
    res.sendFile(filePath);
  } catch (err) {
    console.error(err);
    res
      .status(err.message === "Thumbnail not found" ? 404 : 500)
      .send(err.message);
  }
};

exports.getDocumentThumbnail = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc || !doc.thumbnailUrl)
      return res.status(404).send("Thumbnail not found");

    const filePath = path.join(
      __dirname,
      "..",
      "uploads",
      path.basename(doc.thumbnailUrl)
    );
    res.sendFile(filePath);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
};
exports.searchDocuments = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    const { q } = req.query;

    const results = await documentService.searchDocuments(workspaceId, q);
    res.status(200).json(results);
  } catch (err) {
    console.error("Error in searchDocuments:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.uploadDocument = async (req, res) => {
  try {
    const { name, type, workspaceId, tags } = req.body;
    const ownerNID = req.user?.nationalId;

    const tagsArray = Array.isArray(tags) ? tags : tags ? [tags] : [];

    const file = req.file;
    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    let thumbData = null;
    try {
      thumbData = await generateThumbnail(file.path, type, file.filename);
    } catch (err) {
      console.error("Thumbnail generation failed:", err);
      thumbData = { base64: null, path: null };
    }

    const doc = new Document({
      name,
      type,
      fileUrl: `/uploads/${file.filename}`,
      thumbnailUrl: thumbData?.path || null,
      previewBase64: thumbData?.base64 || null,
      workspaceId,
      ownerNID,
      tags: tagsArray,
    });

    await doc.save();

    await Workspace.findByIdAndUpdate(workspaceId, {
      $push: { documents: doc._id },
    });

    return res.status(200).json({
      message: "Document uploaded successfully",
      document: doc,
    });
  } catch (err) {
    console.error("Upload failed:", err);
    return res.status(500).json({
      message: "Upload failed",
      error: err.message,
    });
  }
};

exports.getDocumentsByWorkspace = async (req, res) => {
  try {
    const workspaceId = req.params.workspaceId;
    console.log("Fetching documents for workspace:", workspaceId);

    const docs = await Document.find({ workspaceId, isDeleted: false });
    console.log("Documents found:", docs.length);

    res.status(200).json(docs);
  } catch (err) {
    console.error("Error in getDocumentsByWorkspace:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.updateDocument = async (req, res) => {
  try {
    const result = await documentService.updateDocument(
      req.params.id,
      req.body,
      req.user
    );
    res.status(200).json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.softDeleteDocument = async (req, res) => {
  try {
    const result = await documentService.softDeleteDocument(
      req.params.id,
      req.user
    );
    res.status(200).json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.restoreDocument = async (req, res) => {
  try {
    const result = await documentService.restoreDocument(req.params.id);
    res.status(200).json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.permanentDeleteDocument = async (req, res) => {
  try {
    const result = await documentService.permanentDeleteDocument(req.params.id);
    res.status(200).json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.renameDocument = async (req, res) => {
  try {
    const doc = await documentService.renameDocument(
      req.params.id,
      req.body.name,
      req.user
    );
    res.status(200).json({ message: "Document renamed successfully", doc });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.getWorkspacePreviews = async (req, res) => {
  try {
    const previews = await documentService.getWorkspacePreviews(
      req.params.workspaceId
    );
    res.status(200).json(previews);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.getDocumentPreview = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Document not found" });

    const filePath = path.join(
      __dirname,
      "..",
      "uploads",
      path.basename(doc.fileUrl)
    );

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "File not found" });
    }

    const ext = path.extname(filePath).toLowerCase();
    const fileBuffer = fs.readFileSync(filePath);

    let dataUrl;

    if (ext === ".pdf") {
      dataUrl = `data:application/pdf;base64,${fileBuffer.toString("base64")}`;
    } else if ([".png", ".jpg", ".jpeg", ".gif"].includes(ext)) {
      dataUrl = `data:image/${ext.slice(1)};base64,${fileBuffer.toString(
        "base64"
      )}`;
    } else {
      dataUrl = `data:application/octet-stream;base64,${fileBuffer.toString(
        "base64"
      )}`;
    }

    res.status(200).send(dataUrl);
  } catch (err) {
    console.error("Error loading document preview:", err);
    res.status(500).json({ message: "Error loading document" });
  }
};
