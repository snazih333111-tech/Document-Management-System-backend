const Workspace = require("../Models/Workspace");
const Document = require("../Models/Document");

exports.createWorkspace = async (user, body) => {
  const tagsArray = Array.isArray(body.tags)
    ? body.tags
    : typeof body.tags === "string"
    ? body.tags.split(",").map((t) => t.trim())
    : [];

  const newWorkspace = new Workspace({
    name: body.name,
    type: body.type,
    nationalId: user.nationalId,
    tags: tagsArray,
  });
  await newWorkspace.save();
  return { message: "Workspace created!", workspace: newWorkspace };
};

exports.getWorkspaces = async (user, search = "") => {
  const nid = user.nationalId.toString();

  const query = {
    $expr: { $eq: [{ $toString: "$nationalId" }, nid] },
    isDeleted: { $ne: true },
  };

  if (search.trim() !== "") {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { type: { $regex: search, $options: "i" } },
      { tags: { $regex: search, $options: "i" } },
    ];
  }

  return await Workspace.find(query).sort({ createdAt: -1 });
};

exports.updateWorkspace = async (id, body, user) => {
  try {
    const workspace = await Workspace.findById(id);
    if (!workspace) throw new Error("Workspace not found");

    if (workspace.nationalId.toString() !== user.nationalId.toString()) {
      throw new Error("Not authorized");
    }

    if (body.name) workspace.name = body.name;
    if (body.type) workspace.type = body.type;

    if (body.tags) {
      const tagsArray = Array.isArray(body.tags)
        ? body.tags
        : typeof body.tags === "string"
        ? body.tags.split(",").map((t) => t.trim())
        : [];
      workspace.tags = tagsArray;
    }

    await workspace.save();

    return { message: "Workspace updated!", workspace };
  } catch (err) {
    console.error(err);
    throw err;
  }
};

exports.deleteWorkspace = async (id, user) => {
  const workspace = await Workspace.findById(id);
  if (!workspace) throw new Error("Workspace not found");
  if (workspace.nationalId !== user.nationalId)
    throw new Error("Not authorized");

  await Document.deleteMany({ workspaceId: workspace._id });
  await Workspace.findByIdAndDelete(id);

  return { message: "Workspace and all its documents deleted!" };
};
exports.softDeleteWorkspace = async (id, user) => {
  try {
    const workspace = await Workspace.findById(id);
    if (!workspace) throw new Error("Workspace not found");

    console.log("Workspace found:", workspace);
    console.log("User nationalId:", user.nationalId);

    if (workspace.nationalId.toString() !== user.nationalId.toString()) {
      throw new Error("Not authorized");
    }

    workspace.isDeleted = true;
    await workspace.save();

    console.log("Workspace after soft delete:", workspace);

    return workspace;
  } catch (err) {
    console.error("Error in softDeleteWorkspace:", err);
    throw err;
  }
};
