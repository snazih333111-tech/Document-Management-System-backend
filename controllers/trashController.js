const trashService = require("../services/trashService");

exports.getAllTrashedItems = async (req, res) => {
  try {
    const searchTerm = req.query.search || "";
    const result = await trashService.getAllTrashedItems(req.user, searchTerm);
    res.json(result);
  } catch (error) {
    console.error("Error fetching trashed items:", error);
    res.status(500).json({ message: "Failed to fetch trashed items" });
  }
};

exports.restoreItem = async (req, res) => {
  try {
    const { id, type } = req.params;
    const result = await trashService.restoreItem(
      id,
      type.toLowerCase(),
      req.user
    );
    res.json({ message: `${type} restored successfully`, result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to restore item" });
  }
};

exports.permanentDeleteItem = async (req, res) => {
  try {
    const { id, type } = req.params;
    const result = await trashService.permanentDeleteItem(
      id,
      type.toLowerCase(),
      req.user
    );
    res.json({ message: `${type} permanently deleted`, result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete item" });
  }
};
