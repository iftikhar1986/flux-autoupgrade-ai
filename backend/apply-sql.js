const fs = require("node:fs"),
  path = require("node:path");
module.exports = (q, file) =>
  q.sequelize.transaction((t) =>
    q.sequelize.query(
      fs.readFileSync(path.join(__dirname, "sql", file), "utf8"),
      { transaction: t },
    ),
  );
