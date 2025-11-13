const express = require("express");
const router = express.Router();
const auth = require("../Middleware/authMiddleware");
const upload = require("../Middleware/uploadMiddleware");

const documentController = require("../controllers/documentController");
router.get("/search/:workspaceId", documentController.searchDocuments);

router.get("/preview/:id", auth, documentController.getDocumentPreview);

router.post(
  "/upload",
  auth,
  upload.single("file"),
  documentController.uploadDocument
);

router.get(
  "/workspace/:workspaceId",
  auth,
  documentController.getDocumentsByWorkspace
);

router.get("/thumbnail/:id", documentController.getThumbnail);

router.put("/:id", auth, documentController.updateDocument);

router.delete("/:id", auth, documentController.softDeleteDocument);

router.put("/:id/restore", auth, documentController.restoreDocument);

router.delete(
  "/:id/permanent",
  auth,
  documentController.permanentDeleteDocument
);

router.put("/:id/rename", auth, documentController.renameDocument);

router.get(
  "/workspace/:workspaceId/previews",
  auth,
  documentController.getWorkspacePreviews
);

module.exports = router;
