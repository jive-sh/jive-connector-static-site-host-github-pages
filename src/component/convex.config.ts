import { defineComponent } from "convex/server";
import { v } from "convex/values";

export default defineComponent("staticSiteHostGithubPages", {
  env: {
    CONNECTION_KEY: v.optional(v.string()),
    REQUIRE_ACCOUNT_ACTIVATION: v.optional(v.literal("true")),
    GITHUB_API_URL: v.optional(v.string()),
    GITHUB_WEB_URL: v.optional(v.string()),
  },
});
