# CarScout checks

Scheduled checks of the live CarScout app. The app's code is in
[digitalcreatorhub/carscout](https://github.com/digitalcreatorhub/carscout); GitHub Actions stopped running there,
so its daily jobs run here. Every run takes the newest `tools/` from that repository.

| Workflow | When | What |
|---|---|---|
| `selfcheck.yml` | every day, 04:17 UTC | `tools/selfcheck.mjs`: real ss.lv / AutoScout24 / autoportaal ads through the live worker; `tools/logiccheck.mjs`: test scenarios in the live app in a real browser. On errors it opens an issue here (GitHub e-mails you); a clean run closes it. |
| `market.yml` | every day, 03:23 UTC | `tools/crawl.mjs`: walks popular models so CarScout memory fills up. |

Both can also be started by hand: Actions → the workflow → Run workflow.

Telegram alerts and phone notifications do not run here: the CarScout worker on Cloudflare sends them itself (its cron).
