import type { ConnectorIdentity } from "jive-abstract-connector";

export * from "../index";
export const githubPagesIdentity = {
  system: "github-pages", name: "GitHub Pages", connectHosts: [],
  connect: { inputs: [], steps: [{ kind: "device-code" }, { kind: "done" }] },
} as const satisfies ConnectorIdentity & { readonly connectHosts: ReadonlyArray<string> };
