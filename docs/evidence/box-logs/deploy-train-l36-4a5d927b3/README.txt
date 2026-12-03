Train L36 deploy, Dec 3 2026 (chat 1), 2:09 pm MT
git 4a5d927b3a75fdb2b351939c344a40162a3be9b2 (train-l36-2)
railway d9fa55ba-e385-4449-b30c-afa1e1435bc5  bundle index-B1oxc_JB.js
pre: L35 live (d68928a7), healthz 200, status.railway.com Fully Operational, smoke 6/6
post: smoke 6/6 (smoke.txt); signed-out tutor chat / sprint-prompt / card-held / account export / account delete -> 401; /m/ and healthz 200
served files vs apps/desktop/dist-web: 463 compared, 0 differ
l36-calls.txt: POST /auth/logout with no session -> 204 with Clear-Site-Data: "cache"; signed-out GET / DELETE / PUT /api/file/<id> -> 401
boot.txt: container starts and listens (migrations run before it listens); nothing from the daily sweep at its first run a minute later (it prints only a count above zero or an error code)
server change: the file store (new table stored_files), the sweep, the sign-out header. FILES_TOTAL_MAX_MB is optional (2000 unless set); nothing was set.
roll-back: L35 cf2fc4b7733770a848f83005b0ed50c43a92108c / railway d68928a7-a380-408a-aa7d-7ae863797c3a (it does not read the new table)
