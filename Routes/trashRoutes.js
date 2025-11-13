const express = require("express");
const router = express.Router();
const auth = require("../Middleware/authMiddleware");
const trashController = require("../controllers/trashController");

router.get("/trashed/all", auth, trashController.getAllTrashedItems);
router.put("/:type/:id/restore", auth, trashController.restoreItem);
router.delete(
  "/:type/:id/permanent",
  auth,
  trashController.permanentDeleteItem
);

module.exports = router;
