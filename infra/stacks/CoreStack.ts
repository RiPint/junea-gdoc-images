import { StackContext } from "sst/constructs";

export function CoreStack({ stack }: StackContext) {
  stack.addOutputs({
    Project: "Junea"
  });
}
