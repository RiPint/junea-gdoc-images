const fs = require("node:fs");
const path = require("node:path");
const { pathsToModuleNameMapper } = require("ts-jest");

const workspaceRoot = __dirname;

const tsconfigBase = JSON.parse(
  fs.readFileSync(path.join(workspaceRoot, "tsconfig.base.json"), "utf8")
);

/**
 * @param {{ displayName: string; packageDir: string; setupFilesAfterEnv?: string[]; moduleNameMapper?: Record<string, string>; }} options
 * @returns {import("jest").Config}
 */
function createJestConfig(options) {
  const {
    displayName,
    packageDir,
    setupFilesAfterEnv = [],
    moduleNameMapper = {},
    testPathIgnorePatterns = [],
  } = options;

  const rootDir = path.join(workspaceRoot, packageDir);

  const resolvedModuleNameMapper = {
    ...pathsToModuleNameMapper(tsconfigBase.compilerOptions?.paths ?? {}, {
      prefix: `${workspaceRoot}/`,
    }),
    ...moduleNameMapper,
  };

  return {
    displayName,
    rootDir,
    preset: "ts-jest/presets/default-esm",
    testEnvironment: "node",
    extensionsToTreatAsEsm: [".ts", ".tsx"],
    moduleNameMapper: resolvedModuleNameMapper,
    setupFilesAfterEnv: [
      path.join(workspaceRoot, "jest.setup-env.ts"),
      ...setupFilesAfterEnv,
    ],
    testMatch: [
      "<rootDir>/**/__tests__/**/*.(spec|test).[jt]s?(x)",
      "<rootDir>/**/*.(spec|test).[jt]s?(x)",
    ],
    globals: {
      "ts-jest": {
        useESM: true,
        tsconfig: path.join(rootDir, "tsconfig.jest.json"),
      },
    },
    moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json"],
    testPathIgnorePatterns,
  };
}

module.exports = {
  createJestConfig,
  workspaceRoot,
};

