import { Effect } from "effect";
import { defineConnector } from "jive-abstract-connector";
import { staticSiteHost } from "jive-abstract-connector-static-site-host";
import { githubAuthorization, type GitHubToken } from "jive-connector-git-host-github";
import { githubPagesSites } from "../internal/public/sites";

export const github: ReturnType<typeof githubAuthorization> = githubAuthorization(() => ({
  api: process.env["GITHUB_API_URL"] ?? "https://api.github.com",
  web: process.env["GITHUB_WEB_URL"] ?? "https://github.com",
}));

export const connector: ReturnType<typeof defineConnector<readonly [typeof staticSiteHost], GitHubToken>> = defineConnector({
  providers: [staticSiteHost],
  system: {
    ...github, system: "github-pages",
    issue: () => Effect.succeed({ status: "refused", reason: "GitHub Pages handles the site operation without giving out its credential." }),
    resources: { site: githubPagesSites({ accessToken: (token: GitHubToken) => token.accessToken }) },
  },
  requireAccountActivation: () => process.env["REQUIRE_ACCOUNT_ACTIVATION"] === "true",
});
