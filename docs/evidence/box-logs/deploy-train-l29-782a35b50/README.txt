Train L29 deploy, Dec 2 2026 (chat 1), 2:11 am MT
git 782a35b502fce05e80c9673a0a9f268a04683faa (train-l29-2 = train-l29-1 8d4cb2b66 + chat1/l29-mend)
railway 7e625ef0-b9a4-4296-95ec-d0af1e6556f3  bundle index-C9U257Qh
pre: L28 live (563b7a76), healthz 200, status.railway.com Fully Operational, smoke 6/6
post: smoke 6/6 (smoke.txt); signed-out tutor chat / sprint-prompt / card-held / account export / account delete -> 401; /auth/reset with a junk token -> 400; /m/ 200
served files vs apps/desktop/dist-web: 457 compared, 0 differ
boot.txt: container starts and listens, no error; read again after the account purge's one-minute mark: nothing logged
migration: TRUST T5's three users columns are "add column if not exists" and log nothing; login (smoke) reads users and passes. The No-AI gate prints nothing.
roll-back: L28 6be825036f1bf7231cd27bc92cad7fcdd5ad7fdb / railway 563b7a76-4ddb-47d4-a866-4416c528a535
