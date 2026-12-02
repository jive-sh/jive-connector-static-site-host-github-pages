import { Effect, Result } from "effect";
import { defineDeviceSignIn, type DeviceSignInAttempt } from "jive-abstract-connector";
import { githubDeviceRefusals, githubDeviceVerificationUrl } from "jive-connector-git-host-github";
import { api } from "./_generated/api";
import { github } from "./connector";

const deviceSignIn = defineDeviceSignIn({
  system: "github-pages",
  name: "GitHub Pages",
  verificationUrl: githubDeviceVerificationUrl,
  sealingKey: () => process.env["CONNECTION_KEY"],
  begin: async () => {
    const answer = await Effect.runPromise(Effect.result(github.startDevice()));
    return Result.isSuccess(answer) ? answer.success : null;
  },
  approve: async (ctx, { owner, uses, deviceCode }): Promise<DeviceSignInAttempt> => {
    const answer = await ctx.runAction(api.connection.connectShared, { owner, uses, blob: JSON.stringify({ deviceCode }) });
    if (answer.status === "connected") return { status: "connected", account: answer.account.name, connectionId: answer.connection };
    switch (answer.reason) {
      case `connecting failed: ${githubDeviceRefusals.pending}`: return { status: "retry", extraMs: 0 };
      case `connecting failed: ${githubDeviceRefusals.slowDown}`: return { status: "retry", extraMs: 5000 };
      case `connecting failed: ${githubDeviceRefusals.denied}`: return { status: "denied", reason: githubDeviceRefusals.denied };
      case `connecting failed: ${githubDeviceRefusals.expired}`: return { status: "expired" };
      default: return answer;
    }
  },
});

export const { start, reserve, cancelStart, activate, poll, claim, finishPoll, present } = deviceSignIn;
