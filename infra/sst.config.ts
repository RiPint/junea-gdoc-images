import type { SSTConfig } from "sst";
import { CoreStack } from "./stacks/CoreStack";

const config: SSTConfig = {
  config(_input) {
    return {
      name: "junea",
      region: "us-east-1"
    };
  },
  stacks(app) {
    app.stack(CoreStack);
  }
};

export default config;
