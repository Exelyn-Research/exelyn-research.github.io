# Repository policy

This repository is maintained by Exelyn Research. The following rules apply without exception.

## Git identity

Before every commit, set:

```sh
git config --global user.name "EXELYN404"
git config --global user.email "EXELYN404@users.noreply.github.com"
git config user.name "EXELYN404"
git config user.email "EXELYN404@users.noreply.github.com"
```

All commits must be authored and committed by `EXELYN404 <EXELYN404@users.noreply.github.com>`. Co-author trailers, bot identities, and alternate maintainer addresses are prohibited.

## Prohibited references

Do not mention agent-execution platforms, AI vendors, or automated execution tooling in commits, pull requests, issues, source code, comments, or documentation. Describe work in terms of the product, the engineering decision, and the verified outcome.

## Documentation standard

Documentation must remain formal, objective, and enterprise-grade. State capabilities and evidence directly. Do not use promotional language, competitive attacks, or unverified claims.

## Verification standard

Browser-facing changes require verification at a desktop viewport and a mobile viewport. Confirm horizontal overflow, navigation behavior, language switching, and interaction state. Report the result before committing.
