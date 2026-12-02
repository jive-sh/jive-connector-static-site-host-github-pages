# jive-connector-static-site-host-github-pages

Install the Convex component from `jive-connector-static-site-host-github-pages/convex.config.js`. The GitHub Pages connector declares a server-side device sign-in and holds its own sealed authorization. The existing `githubPagesSites` library export is still available.

GitHub Pages as a [Jive](https://github.com/jive-sh/jive) static site host: the code of the `site` resource type that
[jive-abstract-connector-static-site-host](https://github.com/jive-sh/jive-abstract-connector-static-site-host) declares.
It publishes a site by writing the repository's `gh-pages` branch through GitHub's API, so a deploy job hands over the
files it built and holds no credential that can push.

It is a library, not a Convex component of its own. A GitHub sign-in belongs to one component
([jive-connector-git-host-github](https://github.com/jive-sh/jive-connector-git-host-github)), and Convex components can't
read each other's tables, so that component exposes this code and one sign-in serves both.

## Using it

```ts
import { githubPagesSites } from "jive-connector-static-site-host-github-pages";

// In the GitHub connector's system, beside its other resource types:
const site = githubPagesSites<GitHubToken>({ accessToken: (token) => token.accessToken });
```

`accessToken` takes what GitHub's `authorization` header carries out of the connector's own token. The component checks
the caller's grant and the connection's reach before any of this runs. The token goes to GitHub's API alone, never to
the archive's address, into an answer or into a failure's reason.

| Call | What it does |
| --- | --- |
| `create` | Makes the repository's Pages site, served from `gh-pages` at `/`, making the branch when there is none. Corrects a source that is wrong and changes nothing on a site that is right. |
| `get`, `list` | The site, its address, its domain and the commit `gh-pages` is at. |
| `update` | Sets or clears the site's own domain. |
| `remove` | Removes the Pages site. |
| `publish` | Makes `gh-pages` hold exactly the files of the gzipped tar at `archiveUrl`, in one commit on the head it read. |
| `publication` | Whether GitHub has built that commit: `building`, `served` or `failed` with its reason. |

Every call finds the repository by name. A grant pinned to an immutable id is refused before the token is read or
anything is asked of GitHub, because GitHub's Pages and Git Data calls take a name and can't hold one to an id.

## What `publish` refuses

Before anything is written:
- a repository without a Pages site (`missing`), or whose source isn't `gh-pages` at `/`.

Before the branch moves:
- an archive that isn't one gzipped tar of plain files: links, devices, a path given twice, one outside the site, or one
  under `.git` or `.github`;
- an archive without `index.html` or `.nojekyll` at its root;
- an archive whose `CNAME` isn't the site's domain. Changing a domain takes `administer`, not `publish`;
- a branch that moved since it was read. Nothing is overwritten and deploying again publishes on top.

A site the branch already holds is answered with its commit when GitHub has built it or is building it. When that build
failed or never ran, the same site is committed again, which starts one.

## Limits

| | At most | Why |
| --- | --- | --- |
| The archive | 20 MiB | A Convex action has 64 MiB of memory. |
| One file | 8 MiB | It is held whole, as text or base64, while GitHub is given it. |
| Every file unpacked | 100 MiB | A small archive could otherwise inflate without end. |
| Files | 5000 | Each is an entry of one tree request. |

The archive is inflated as it is read, so what is in memory is one file and the next 16 KiB of the archive.

## How it is tested

`bun run jive:cicd:audit` type-checks and runs every test, against a fake GitHub with git's own semantics over real HTTP
and real archives. Nothing reaches GitHub. What only a real deploy shows: GitHub's own limits and throttling on a large
site, and how long a build takes.
