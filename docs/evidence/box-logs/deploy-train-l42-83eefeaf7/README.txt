Train L42 deploy, chat 1, 2026-12-04 UTC (Dec 4 MT).
Tree: 83eefeaf76a3b95c4523029e84a8b3bba1dad012 (train-l42-1). Railway: 3ba6f682-4975-4a96-bff8-f886c70eb7ae. Bundle: index-DN986mv5.
status.railway.com read "Fully Operational" at about 11:05 UTC. Roll-back: L41 449ce9aa7 / 142acc69.
Server train with one migration (three nullable users columns, alpha_events and its index). The boot log prints no SQL; the server listens only after every migration succeeds.
Files: predeploy.txt, railway-up.txt, smoke.txt (about 65 s after SUCCESS), postdeploy.txt, boot.txt, l42-calls.txt.
