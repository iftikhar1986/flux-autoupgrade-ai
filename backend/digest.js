const { createHash } = require("node:crypto");
module.exports = (value) => createHash("sha256").update(value).digest("hex");
