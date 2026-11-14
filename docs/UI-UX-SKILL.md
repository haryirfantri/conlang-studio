# UI UX Pro Max development guidance

UI UX Pro Max is installed in the cloud environment, outside this repository:

`/workspace/environment-skills/.agents/skills/ui-ux-pro-max/SKILL.md`

It was moved byte-for-byte from the former repository copy, installed using
`ui-ux-pro-max-cli@2.15.0`. The environment copy retains its MIT license, Python
search engine and reference data. Upstream:
https://github.com/nextlevelbuilder/ui-ux-pro-max-skill

Environment startup instructions reference this path for UI/UX work across its
repositories. The path is specific to this environment, not an account-wide
installation or a prerequisite for building or running Conlang Studio. Other
machines may use their own installation, or follow the project guidance directly.

Example in this cloud environment:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 \
  /workspace/environment-skills/.agents/skills/ui-ux-pro-max/scripts/search.py \
  "accessible data table keyboard navigation" --stack react
```

Preserve Conlang Studio's workspace recovery, IPA character coverage and source/
build boundaries when applying recommendations. The skill does not automatically
redesign the app. Keep environment tooling outside the deployed dist directory.

The environment records installation provenance and file hashes in
`/workspace/environment-skills/ui-ux-pro-max-provenance.json`. Review updates in
that environment library, retain the license and validate its searches. Do not
copy skill updates into this repository merely to refresh shared tooling.
