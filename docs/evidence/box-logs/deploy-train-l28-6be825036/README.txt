Train L28 deploy, Dec 1 2026 (chat 1), 8:48 pm MT
git 6be825036f1bf7231cd27bc92cad7fcdd5ad7fdb (train-l28-2 = train-l28-1 614798dcd + chat1/l28-mend)
railway 563b7a76-4ddb-47d4-a866-4416c528a535  bundle index-FJLK8S4J
pre: L27 live (643dd63e), healthz 200, status.railway.com Fully Operational, smoke 6/6
post: smoke 6/6 (smoke.txt); signed-out tutor chat / sprint-prompt / card-held / account export / account delete -> 401; /m/ 200
served files vs apps/desktop/dist-web: 455 compared, 0 differ
boot.txt: container starts and listens, no error; read again after the account purge's one-minute mark: nothing logged (the purge logs a count only when it removes an account)
migration: users.account_deleted_at is an "add column if not exists" and logs nothing; login (smoke) reads the users table and passes
roll-back: L27 785842642 / railway 643dd63e-84df-43f8-b12f-37803d69679f
