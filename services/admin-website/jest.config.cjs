const { createJestConfig } = require("../../jest.config.base.cjs");

module.exports = createJestConfig({
  displayName: "admin-website",
  packageDir: "services/admin-website",
});

