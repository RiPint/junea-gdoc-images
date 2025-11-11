/// <reference path="../.sst/platform/config.d.ts" />

export function setupDatabase() {
  // Create a VPC for the database
  const vpc = new sst.aws.Vpc("JuneaVpc", {
    nat: "managed"
  });

  // Create RDS Postgres instance
  const database = new sst.aws.Postgres("JuneaDatabase", {
    vpc,
    version: "16.4",
    instance: "t4g.micro",
    storage: "20 GB"
  });

  return database;
}

