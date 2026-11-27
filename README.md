# Paradise Games public showcase

The site is served directly from GitHub Pages. Run these checks from the showcase checkout after editing the launcher catalogue:

```sh
node scripts/sync-catalogue.mjs
node scripts/sync-catalogue.mjs --check
node --test scripts/sync-catalogue.test.mjs
```

The sync reads `../paradisegames/UnityProject/WebGames/Library.json` by default. Pass `--library PATH` when the launcher checkout is elsewhere. Commit the generated sections of `index.html` with any metadata changes so the static site works without a build step.

Set `released: true` on a launcher entry to feature it. Keep its `folder` and corresponding public `id` stable so shared detail links survive title changes. The standalone Carpet entry lives in `catalogue-metadata.json` because the launcher manages it separately.

Add `windowsInstallerUrl` to a folder’s public metadata only after the production installer URL is approved. The sync requires HTTPS and displays the link for released titles. Missing URLs show **Public launcher download pending**. Checkout is managed separately by the account site.
