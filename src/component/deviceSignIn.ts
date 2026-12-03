import { v } from "convex/values";
import { query } from "./_generated/server";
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

/** Recent states only. The organization can diagnose a sign-in without opening its code or credential. */
export const diagnostics = query({
  args: { organization: v.string() },
  handler: async (ctx, { organization }) => (await ctx.db.query("deviceSignIns")
    .filter((q) => q.eq(q.field("organization"), organization)).order("desc").take(20)).map(({ _creationTime, expiresAt, state }) => ({
      createdAt: _creationTime, expiresAt, state: state.status,
      result: state.status === "finished" ? state.result.status : null,
      pollAt: state.status === "waiting" ? state.pollAt : null,
      intervalMs: state.status === "waiting" ? state.intervalMs : null,
    })),
});
