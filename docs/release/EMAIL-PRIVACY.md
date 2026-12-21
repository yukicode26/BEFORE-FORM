# Commit-email privacy review

The authenticated GitHub account was checked without printing personal email addresses or credentials. Repository-local `user.email` is set to its GitHub ID-based noreply address. Global settings and other repositories are unchanged. The format follows [GitHub's email reference](https://docs.github.com/en/account-and-profile/reference/email-addresses-reference).

After fetching origin/tags, the MVP tip was confirmed absent from fetched remote branches/tags. Its author and committer emails both matched the previously configured personal email. Only this unpublished MVP commit is amended to use noreply for both identities; its author name/date and application files are preserved. Documentation of this privacy review is included. No new duplicate MVP commit is added.

The initial commit `37a6cc32cf3980694afbbd78e3387170e1e4db53` is already reachable from `origin/main`. Its author email matches the personal email; its committer email is different. **The published initial commit is left unchanged pending explicit approval.** No personal email value is reproduced here.

Before any push, the human must decide whether to authorize rewriting the published initial commit's personal author email. Doing so changes that commit's ID and the IDs of its descendants; any eventual remote update needs separate approval and coordination. No history rewrite of that published commit, push, force-push or deployment is performed by this review. Previously cloned repositories and unreachable local objects/reflogs may retain older metadata; rewriting a branch does not prove universal erasure.

The Git content audit remains distinct from metadata privacy: API keys, real environment files, local private records and sensitive logs stay excluded. Stage 8 real-world validation remains pending; visual/UX acceptance stays provisional.
