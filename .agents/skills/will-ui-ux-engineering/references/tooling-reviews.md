# Lock-bound tooling reviews

The default audit remains conservative. `toolingReviews` in `.will-labs/ui.json`
is an optional list of project-relative review JSON files, not an allowlist of
packages. A review classifies only existing `forbidden-transitive` records in its
exact `pnpm-lock.yaml`; direct dependency/import/native-control findings are never
removed. The baseline is not changed. Reviewed records remain in `reviewedTooling`
with their original fingerprint, dependency paths, review attribution and evidence.

Each schema-1 review requires:

- `lockfile: "pnpm-lock.yaml"`, and `lockSha256` of UTF-8 content normalized to LF.
- Nonempty `reviewer`, `reason`, `issue` identifying the architectural decision.
- `roots`: exact `package`, immutable `version`, reviewed SPDX `license`, normalized
  installed `manifestSha256`. Wildcards and forbidden UI kits cannot be roots.
  A project builder may use `resolveFrom` to locate a transitive tool's manifest
  without importing/executing its JavaScript.
- `buildInputs`: project-relative `file` and normalized `sha256` of the reviewed
  build configuration/generator. Changes require a new attributed review.
- `bundleEvidence`: a current schema-1 `vite-module-graph-v1` JSON artifact with
  `sourceDigest`, `lockSha256`, nonempty `modules`, `externalImports`, derived
  `packages` and `toolingMetadata` matching the exact root/version/license/hash.

`will_ui.py provenance <project>` provides the canonical `sourceDigest` and lock
hash to the builder. After a real production web build, record all emitted chunk
module IDs and imports; derive canonical package names from node_modules paths
and external package imports. Do not infer absence from minified-text searches.
Regenerate the artifact **in CI before audit**, not only locally. The audit checks
source freshness, recomputes the package summary and rejects kits/tool roots in
the bundle. This is evidence from a reviewed build pipeline, not cryptographic
attestation against an author who can edit the pipeline/review itself.

The standard-library parser supports the resolved mapping subset of PNPM lock
version 9: importers, dependency/dev/optional edges, resolved peer suffixes,
workspace links and snapshots. Unsupported shapes or unresolved edges fail closed
when a review is enabled. With no review, legacy audit behavior is unchanged.
Every reviewed tool root must actually be reachable. A transitive UI package is
classified only if all its resolved instances are below reviewed tools and none
can be reached from any importer while those tool roots are removed. A shared
dependency, orphan instance or new bypass path therefore stays blocking.

AST checks additionally reject product imports/reexports/require/dynamic literals
of reviewed tool packages, subpaths and manifest npm aliases. Existing kit and
unresolved-import checks remain active; the bundle catches indirect wrappers and
externals. Missing/stale proof, lock/build changes or license mismatch produce an
introduced `invalid-tooling-review` finding. A valid tool review is never permission
to use its UI in a product or to delete Prisma/required packages.

Report separately: blocking UI findings and reviewed tooling records. Static UI
policy passing does not certify behavior, accessibility, visual quality, security
of the whole supply chain, or complete migration of unscanned components/styles.
The evidence gate still requires its independent functional/visual/accessibility
checks and attributed assessments.
