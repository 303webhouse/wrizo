Train L31 deploy, Dec 2 2026 (chat 1), 4:05 pm MT
git f36156fddea00b9aa1319e561bd4f7fd2b750555 (train-l31-2 = train-l31-1 7af89e274 + chat1/l31-mends, read by Fable 4:02 pm)
railway 0a546b5a-377c-499e-84e2-50c47f249240  bundle index-C6JDanpY
pre: L30 live (b0e52210), healthz 200, status.railway.com Fully Operational, smoke 6/6; no server change since L30
post: smoke 6/6 (smoke.txt); signed-out tutor chat / sprint-prompt / card-held / account export / account delete -> 401; /m/ 200; healthz 200 (postdeploy.txt)
served files vs apps/desktop/dist-web: 457 compared, 0 differ
boot.txt: container starts and listens, no error
roll-back: L30 e45903cad21c6e374911c7993fbeb18bc33e099d / railway b0e52210-7bc7-47c7-8877-9f6c88f9e100
