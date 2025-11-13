const express = require("express");
const router = express.Router();
const auth = require("../Middleware/authMiddleware");
const workspaceController = require("../controllers/workspaceController");

router.get("/", auth, workspaceController.getWorkspaces);
router.post("/", auth, workspaceController.createWorkspace);
router.put("/:id", auth, workspaceController.updateWorkspace);
router.get("/previews", auth, workspaceController.getWorkspacePreviews);
router.put(
  "/:id/soft-delete",
  auth,
  workspaceController.softDeleteWorkspaceController
);

module.exports = router;
