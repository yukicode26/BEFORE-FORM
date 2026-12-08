# Dependency review

Reviewed 2 December 2026 (Melbourne), Node 24.22.1 / npm 11.19.1. Applies to this starter, not completed website checkouts.

## Current result

Authorised targeted update: **cross-spawn 7.0.6 → 7.1.2** under ESLint 10.15.0's existing `^7.0.6` range. Registry metadata confirms Node >=8 and unchanged dependency ranges. The [maintainer advisory](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) identifies 7.1.0 as patched; [7.1.2](https://github.com/moxystudio/node-cross-spawn/releases/tag/v7.1.2) also fixes a Windows batch-path regression. macOS spawn smoke test and `npm ls --all` passed; Windows execution was not tested.

`npm update cross-spawn --ignore-scripts --no-fund` changed exactly one lockfile package entry: version, tarball URL and integrity. No direct dependency versions or ranges changed; package.json changes only remove the Storybook-only test selector. No forced upgrade, incompatible override, audit-fix command or warning suppression was used.

Fresh full audit: **0 critical/high, 2 moderate development-package entries**; exit 1 because findings remain. Production audit (`--omit=dev`): **0 findings**, exit 0. The previous critical cross-spawn entry is resolved. Two affected entries represent three remaining advisories; glob also inherits minimatch issues. Test success does not clear them.

## Remaining findings

Dependency path: `@storybook/react-vite@10.6.8 → @joshwooding/vite-plugin-react-docgen-typescript@0.7.0 → glob@13.0.7 → minimatch@10.2.6` (minimatch nested under glob, not the separate ESLint copy).

| Package | Advisory and practical risk | Fix constraint |
| --- | --- | --- |
| glob 13.0.7 | [Ignore-pattern expansion](https://github.com/advisories/GHSA-qxr8-q827-836c) can consume excessive resources during file discovery | Patched 14.0.6 is outside docgen's `^13.0.1` |
| minimatch 10.2.6 | [Pattern amplification](https://github.com/advisories/GHSA-g3hv-75wg-m249) can exhaust resources; [escape matching](https://github.com/advisories/GHSA-c859-jr93-m5j4) can select too many/few files | Both fixed at 11.0.8; outside glob's `^10.2.2` |

The identified path processes developer/build file patterns. No browser-input attack path was established in this starter. Malicious repository configuration or patterns could still affect developer machines/CI. This is a source/dependency-path assessment, not exploit testing; production audit zero does not remove development risk. Review untrusted build configuration and do not feed user input into tool patterns.

Fresh registry checks confirm Storybook 10.6.10 still requests docgen `^0.7.0`; docgen 0.7.0 requests glob `^13.0.1`. A Storybook patch alone does not fix this chain. Docgen 0.9.1 uses tinyglobby and advertises compatible Vite/TypeScript peers, but is outside Storybook's declared range. Peer compatibility does not establish integration compatibility. Storybook 11 is a separate migration, not a targeted fix approved here.

## Follow-up condition

The project maintainer should recheck by **9 December 2026**, before the next dependency change, or sooner if an advisory's severity/reachability changes or upstream publishes a supported patched chain. Repeat full/production audits and inspect current parent ranges. If no compatible fix exists, retain the explicit unresolved record and set the next review date; do not describe the full audit as passed.

Adopt a supported in-range parent fix when available. If resolving the chain requires a major migration, obtain separate scope approval and validate React/Vite/TypeScript integration, all tests/coverage, both builds, final lint, Storybook Docs/manifests and native MCP before adoption. Check actual resolved glob/minimatch versions. Do not force versions across parent ranges or suppress findings. Frozen website designs remain outside this maintenance scope.
