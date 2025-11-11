import {
  closeVerifiedDatabaseConnection,
  verifyDatabaseConnection,
} from "../src/testing";

describe("database integration", () => {
  beforeAll(() => {
    if (!process.env.DATABASE_URL) {
      throw new Error(
        "DATABASE_URL is not defined. Make sure the local database is running and the variable is set before running integration tests."
      );
    }
  });

  afterAll(async () => {
    await closeVerifiedDatabaseConnection();
  });

  it("connects to the database and runs a simple query", async () => {
    await expect(verifyDatabaseConnection()).resolves.toBeUndefined();
  });
});

