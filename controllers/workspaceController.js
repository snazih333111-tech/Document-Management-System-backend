const workspaceService = require("../services/workspaceService");

exports.createWorkspace = async (req, res) => {
  try {
    const result = await workspaceService.createWorkspace(req.user, req.body);
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getWorkspaces = async (req, res) => {
  try {
    const search = req.query.search || "";
    const workspaces = await workspaceService.getWorkspaces(req.user, search);
    res.json(workspaces);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateWorkspace = async (req, res) => {
  try {
    const result = await workspaceService.updateWorkspace(
      req.params.id,
      req.body,
      req.user
    );
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.softDeleteWorkspaceController = async (req, res) => {
  try {
    const workspace = await workspaceService.softDeleteWorkspace(
      req.params.id,
      req.user
    );
    res.json({ message: "Workspace moved to trash", workspace });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.getWorkspacePreviews = async (req, res) => {
  try {
    const workspaceId = req.query.workspaceId;
    const previews = await workspaceService.getWorkspacePreviews(workspaceId);
    res.status(200).json(previews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
