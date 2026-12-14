# Verify a Bijou prerelease

Use the [release procedure in the design archive](book/chapters/11-release-history-and-migration/0274-release.tex)
and the versioned packet under `docs/releases`. Check the live milestone and
all lower release milestones before tagging. Record the exact merge commit,
tests, human reviews and outstanding risks in the release evidence.

Run [Release Dry Run](../.github/workflows/release-dry-run.yml) on the
candidate. Compare its publish matrix with [Publish](../.github/workflows/publish.yml).
A dry run tests packaging. It cannot establish registry publishing authority.
Check each package and publisher configuration before pushing a tag.

Run the sealed verification and release readiness commands in the packet.
A missing receipt, open tracker item or pending required human review blocks
tagging. Preserve the release workflow URL and check every published version
and dist-tag before installing the release in a consumer.
