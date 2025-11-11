const { createJestConfig } = require("../../jest.config.base.cjs");

module.exports = createJestConfig({
  displayName: "database",
  packageDir: "shared/database",
});

