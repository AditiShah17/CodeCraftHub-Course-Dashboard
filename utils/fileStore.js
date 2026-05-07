const fs = require("fs").promises;
const path = require("path");

const dataPath = path.join(__dirname, "..", "data", "courses.json");
const dataDir = path.dirname(dataPath);

async function readData() {
  try {
    const contents = await fs.readFile(dataPath, "utf8");
    return JSON.parse(contents || "[]");
  } catch (error) {
    if (error.code === "ENOENT") {
      // File does not exist yet, return an empty array.
      return [];
    }

    if (error instanceof SyntaxError) {
      throw new Error(`Saved course data is not valid JSON: ${error.message}`);
    }

    throw new Error(`Unable to read course data: ${error.message}`);
  }
}

async function writeData(data) {
  try {
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(dataPath, JSON.stringify(data, null, 2), "utf8");
  } catch (error) {
    throw new Error(`Unable to save course data: ${error.message}`);
  }
}

module.exports = {
  readData,
  writeData,
};
