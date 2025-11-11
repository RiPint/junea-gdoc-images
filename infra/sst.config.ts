/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "junea",
      home: "aws",
      removal: input?.stage === "production" ? "retain" : "remove"
    };
  },
  async run() {
    // Import the database configuration
    const database = await import("./stacks/database");
    const db = database.setupDatabase();

    // Import Next.js apps
    const website = await import("./stacks/website");
    const adminWebsite = await import("./stacks/admin-website");

    // Setup the Next.js applications
    const publicSite = website.setupWebsite(db);
    const adminSite = adminWebsite.setupAdminWebsite(db);

    return {
      database: db.id,
      website: publicSite.url,
      adminWebsite: adminSite.url
    };
  }
});
