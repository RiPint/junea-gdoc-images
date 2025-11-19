const { createJestConfig } = require("../../jest.config.base.cjs");

module.exports = createJestConfig({
  displayName: "website",
  packageDir: "services/website",
  testPathIgnorePatterns: ["<rootDir>/e2e/"],
});

