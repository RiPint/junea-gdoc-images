/// <reference path="../.sst/platform/config.d.ts" />

export function setupAdminWebsite(database: sst.aws.Postgres) {
  // Deploy the admin dashboard Next.js app
  const adminWebsite = new sst.aws.Nextjs("JuneaAdminWebsite", {
    path: "../services/admin-website",
    link: [database]
  });

  return adminWebsite;
}

