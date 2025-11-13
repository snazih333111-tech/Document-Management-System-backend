const Document = require("../Models/Document");
const Workspace = require("../Models/Workspace");

exports.getAllTrashedItems = async (user, searchTerm = "") => {
  const nid = user.nationalId.toString();
  const regex = new RegExp(searchTerm, "i");

  const trashedDocs = await Document.find({
    ownerNID: nid,
    isDeleted: true,
    $or: [{ name: regex }, { type: regex }, { tags: regex }],
  })
    .populate({
      path: "workspaceId",
      select: "name",
    })
    .lean();

  const documentsWithWorkspace = trashedDocs.map((doc) => ({
    _id: doc._id,
    name: doc.name,
    type: doc.type,
    tags: doc.tags,
    workspaceId: doc.workspaceId?._id,
    workspaceName: doc.workspaceId?.name || "Unknown Workspace",
  }));

  const trashedWorkspaces = await Workspace.find({
    nationalId: nid,
    isDeleted: true,
    name: regex,
  });

  return { documents: documentsWithWorkspace, workspaces: trashedWorkspaces };
};

exports.restoreItem = async (id, type, user) => {
  if (type === "document") {
    const doc = await Document.findById(id);
    if (!doc) throw new Error("Document not found");
    if (doc.ownerNID.toString() !== user.nationalId.toString())
      throw new Error("Not authorized");

    doc.isDeleted = false;
    await doc.save();
    return doc;
  }

  if (type === "workspace") {
    const ws = await Workspace.findById(id);
    if (!ws) throw new Error("Workspace not found");
    if (ws.nationalId.toString() !== user.nationalId.toString())
      throw new Error("Not authorized");

    ws.isDeleted = false;
    await ws.save();
    return ws;
  }

  throw new Error("Invalid type");
};

exports.permanentDeleteItem = async (id, type, user) => {
  if (type === "document") {
    const doc = await Document.findById(id);
    if (!doc) throw new Error("Document not found");
    if (doc.ownerNID.toString() !== user.nationalId.toString())
      throw new Error("Not authorized");

    await Document.findByIdAndDelete(id);
    return { message: "Document deleted permanently" };
  }

  if (type === "workspace") {
    const ws = await Workspace.findById(id);
    if (!ws) throw new Error("Workspace not found");
    if (ws.nationalId.toString() !== user.nationalId.toString())
      throw new Error("Not authorized");

    await Document.deleteMany({ workspaceId: ws._id });
    await Workspace.findByIdAndDelete(id);

    return { message: "Workspace deleted permanently" };
  }

  throw new Error("Invalid type");
};
