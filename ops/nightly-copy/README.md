# The nightly copy

Every night: the whole database, locked with a public key before it touches a disk, uploaded to the bucket. Only the private key opens a copy, and only Nick holds it.
Nothing here is switched on until the steps below are done by hand. No address, key or password belongs in this repo.

## Switching it on (once)

1. In the old backup service on Railway, read the variable **names** (never copy a value anywhere). The job expects the stock ones: `BACKUP_DATABASE_URL`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET`, `AWS_S3_REGION`, `AWS_S3_ENDPOINT` and, if set, `BACKUP_CRON_SCHEDULE`, `SINGLE_SHOT_MODE`, `RUN_ON_STARTUP`, `BACKUP_FILE_PREFIX`, `BUCKET_SUBFOLDER`, `PG_VERSION`. A different name is changed in the marked block at the top of `copy.sh`.
   `PG_VERSION` is the major version of the Postgres tools the job is built with: **18 unless it is set** (18 also reads older databases). If the service already has `PG_VERSION` set to a lower number than the database's own, as I understand it Railway hands it to the build and the job refuses in plain words ("older than the database") instead of making a copy: take the variable out or set it to 18 or more. Not tried against Railway.
2. On Nick's PC: `winget install --id FiloSottile.age`, then in a new window `age-keygen -o wrizo-backup-key.txt`. The file goes to the password manager and a USB stick. **Without it no copy can ever be opened.**
3. On the backup service: new variable `BACKUP_PUBLIC_KEY`, the `age1…` line the command showed. (It can only lock.)
4. From the repo folder, with the Railway command already signed in: `railway up ops/nightly-copy --path-as-root --service <the backup service's name>`
   Do this after step 3: without the public key the job makes no copy at all.
5. To see one copy straight away: add `RUN_ON_STARTUP` = `true`, let it redeploy, look in the bucket for a file ending `.dump.age`, then take the variable out again.

## The test restore

Railway → New → Database → PostgreSQL (a throwaway). Download the newest `.dump.age` from the bucket, then:

```
node ops/nightly-copy/test-restore.mjs <the downloaded file> <the key file>
```

Paste the throwaway's **public** address when asked. It prints counts only. Then delete the throwaway.

## After it passes

- Cloudflare: a lifecycle rule on the bucket that deletes objects after 30 days. It also removes copies already older than that, for good.
- The older unlocked copies (`.tar.gz`): delete them by hand, or wait for the rule. The privacy notice's "scrambled" is true only once they are gone.

## A real restore, if the database is ever lost

1. **First, if the old database still opens at all,** save the list of account ids it has (`select id from users;`). It is the only record of who is still there.
2. Restore the newest good copy into a new, empty database with the command above.
3. **Delete again whoever deleted their account since that copy:** any account in the copy and not in the list from step 1. Accounts that had already asked when the copy was made are removed by the app itself after their 14 days.
4. If the old database is gone entirely, nothing records who deleted since the copy. Say so to the writers rather than guess.

Run this check before changing anything here: `node ops/nightly-copy/check.mjs` (Linux with Docker; TRUST's check branch runs it on GitHub). It uses only things it makes itself.
