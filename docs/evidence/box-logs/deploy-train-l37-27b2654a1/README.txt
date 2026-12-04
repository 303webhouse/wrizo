Train L37 deploy, Dec 3 2026 (chat 1), 4:21 pm MT
git 27b2654a106514abd74633ef5fe026d29cd5283e (train-l37-2)
railway 8b3646c7-e2f9-4003-9b10-975d22e0f9f9  bundle index-im_eoYDf.js
pre: L36 live (d9fa55ba), healthz 200, status.railway.com Fully Operational, smoke 6/6
first checks, 6 s after SUCCESS: smoke FAILED (GET /auth/me 404), account delete 404, 92 of 469 files 404 (smoke-first-at-switchover.txt, postdeploy-first-at-switchover.txt)
the same, rerun about 20 s later: smoke 6/6 (smoke.txt); signed-out tutor chat / sprint-prompt / card-held / account export / account delete -> 401; /m/ and healthz 200
served files vs apps/desktop/dist-web: 469 compared, 0 differ (postdeploy.txt); second-look.txt: the same again a little later
boot.txt: the container starts and listens
server change: none (client only)
roll-back: L36 4a5d927b3a75fdb2b351939c344a40162a3be9b2 / railway d9fa55ba-e385-4449-b30c-afa1e1435bc5
