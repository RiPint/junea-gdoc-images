/// <reference path="../.sst/platform/config.d.ts" />

export function setupWebsite(database: sst.aws.Postgres) {
  // Deploy the public-facing Next.js website
  const website = new sst.aws.Nextjs("JuneaWebsite", {
    path: "../services/website",
    link: [database]
  });

  return website;
}

