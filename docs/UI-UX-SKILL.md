# UI UX Pro Max for Conlang Studio

Project-local Codex skill: `.agents/skills/ui-ux-pro-max/SKILL.md`.

Installed from `ui-ux-pro-max-cli@2.15.0` using `uipro init --ai codex`.
Upstream: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
The installer also bundles unrelated skills; only ui-ux-pro-max is retained.
The upstream MIT license is included in the skill directory as LICENSE.txt.

These files support development; they are not application runtime dependencies
and are outside the deployed dist directory. Python 3 is required for searches;
no additional Python packages or API keys are required. Start a new Codex session
if the skill is not automatically discovered, or explicitly reference SKILL.md.

Example from the repository root:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 .agents/skills/ui-ux-pro-max/scripts/search.py \
  "accessible data table keyboard navigation" --stack react
```

Use recommendations to inform project-specific decisions. Installing this skill
does not redesign the app. Preserve local workspace recovery, IPA character
coverage and the existing source/build layout when implementing design changes.

For updates, install a selected CLI version in a temporary directory, inspect the
generated files, and replace only this skill after reviewing the diff. Retain
the license and run the local search and project validation before committing.
