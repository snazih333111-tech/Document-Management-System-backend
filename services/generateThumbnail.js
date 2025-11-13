const fs = require("fs");
const path = require("path");
const util = require("util");
const sharp = require("sharp");
const exec = util.promisify(require("child_process").exec);

async function generatePDFThumbnail(filePath, outputDir) {
  const fileName = path.basename(filePath, path.extname(filePath));
  const thumbnailPath = path.join(outputDir, `${fileName}.png`);
  await exec(
    `convert -density 150 "${filePath}[0]" -quality 80 "${thumbnailPath}"`
  );
  return thumbnailPath;
}

async function generateImageThumbnail(filePath, outputDir) {
  const fileName = path.basename(filePath);
  const thumbnailPath = path.join(outputDir, `${fileName}`); // بدون prefix
  await sharp(filePath).resize(300).toFile(thumbnailPath);
  return thumbnailPath;
}

async function generateThumbnail(filePath, outputDir, type) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".pdf") {
    return await generatePDFThumbnail(filePath, outputDir);
  } else if ([".png", ".jpg", ".jpeg", ".gif"].includes(ext)) {
    return await generateImageThumbnail(filePath, outputDir);
  } else {
    throw new Error("Unsupported file type");
  }
}

module.exports = { generateThumbnail };
