# CarScout checks

Scheduled checks of the live CarScout app. The app's code is in
[digitalcreatorhub/carscout](https://github.com/digitalcreatorhub/carscout); GitHub Actions stopped running there,
so its daily jobs run here. Every run takes the newest `tools/` from that repository.

| Workflow | When | What |
|---|---|---|
| `selfcheck.yml` | every day, 04:17 UTC | `tools/selfcheck.mjs`: real ss.lv / AutoScout24 / autoportaal ads through the live worker; `tools/logiccheck.mjs`: test scenarios in the live app in a real browser. On errors it opens an issue here (GitHub e-mails you); a clean run closes it. |
| `market.yml` | every day, 03:23 UTC | `tools/crawl.mjs`: walks popular models so CarScout memory fills up. |

| `backup.yml` | every hour, :41 | Keeps the backup copy [carscoutlv.pages.dev](https://carscoutlv.pages.dev/) up to date: when `digitalcreatorhub/carscout` has a new commit, `backup/build.mjs` builds the copy and it is published to the Cloudflare Pages project `carscoutlv`. |

All can also be started by hand: Actions → the workflow → Run workflow.

## The backup copy

The copy is the same app, with one difference: the page talks to the server through its own address
`https://carscoutlv.pages.dev/w/` (`backup/functions/w/[[path]].js` passes the requests on to the CarScout worker),
because the worker lets browsers read its answers only from `digitalcreatorhub.github.io`. Nothing in the app repository
or the worker has to change for it.

It needs two secrets in this repository (Settings → Secrets and variables → Actions), from the Cloudflare account that
holds the `carscoutlv` project: `CLOUDFLARE_API_TOKEN` (a token with the permission Cloudflare Pages: Edit) and
`CLOUDFLARE_ACCOUNT_ID`.

Known limit: the worker counts requests per visitor address, and requests through the backup reach it from Cloudflare's
own address, so all backup visitors share one budget (120 reads a minute). Fine as a backup; if the backup becomes the
main address, the worker should be taught to trust the visitor address the backup passes on.

The daily check (`selfcheck.yml`) also checks the copy: it opens, is built from the newest app commit, is the same
version as the main site, and its `/w/` address reaches the worker.

Telegram alerts and phone notifications do not run here: the CarScout worker on Cloudflare sends them itself (its cron).
