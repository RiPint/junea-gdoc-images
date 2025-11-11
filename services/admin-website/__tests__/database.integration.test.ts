import {
  closeVerifiedDatabaseConnection,
  verifyDatabaseConnection,
} from "@junea/database";

describe("admin website database integration", () => {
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

  it("connects to the shared database layer", async () => {
    await expect(verifyDatabaseConnection()).resolves.toBeUndefined();
  });
});

