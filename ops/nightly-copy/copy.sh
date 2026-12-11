#!/bin/sh
# One copy: the database, locked with the PUBLIC key before it touches a disk, then uploaded. No public key, no copy: an unlocked copy is never made.
set -eu
set -o pipefail

# ---- THE NAMES. These are the ones Railway's stock backup template uses. If Nick's old job calls something else by another name, change it HERE and nowhere else. ----
database="${BACKUP_DATABASE_URL:-}"
bucket="${AWS_S3_BUCKET:-}"
endpoint="${AWS_S3_ENDPOINT:-}"
folder="${BUCKET_SUBFOLDER:-}"
prefix="${BACKUP_FILE_PREFIX:-backup}"
extra="${BACKUP_OPTIONS:-}"
export AWS_DEFAULT_REGION="${AWS_S3_REGION:-auto}"
# (the aws command reads AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY by those names itself)
# ---- the one new name ----
public_key="${BACKUP_PUBLIC_KEY:-}"
# ----

stop() { echo "no copy: $*" >&2; exit 1; }

case "$public_key" in
  *AGE-SECRET-KEY-*) stop "BACKUP_PUBLIC_KEY holds the PRIVATE key. Take it out of Railway now, and make a new key: this one has been somewhere it must never be." ;;
  age1*) ;;
  '') stop "BACKUP_PUBLIC_KEY is not set. Nothing was uploaded." ;;
  *) stop "BACKUP_PUBLIC_KEY is not an age public key (it starts age1). Nothing was uploaded." ;;
esac
[ -n "$database" ] || stop "BACKUP_DATABASE_URL is not set."
[ -n "$bucket" ] || stop "AWS_S3_BUCKET is not set."

[ "${AWS_S3_FORCE_PATH_STYLE:-false}" = "true" ] && aws configure set default.s3.addressing_style path
# Cloudflare R2 refuses the newer checksums the aws command adds unasked
export AWS_REQUEST_CHECKSUM_CALCULATION=when_required AWS_RESPONSE_CHECKSUM_VALIDATION=when_required

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
name="${prefix}-$(date -u +%Y-%m-%dT%H-%M-%S-000Z).dump.age"

# an error from pg_dump can quote the address it was given, password and all
quiet_address() { sed 's#//[^/@ "]*@#//(hidden)@#g; s#password=[^ "]*#password=(hidden)#g'; }

# shellcheck disable=SC2086  # BACKUP_OPTIONS is several words on purpose
if ! pg_dump --dbname="$database" --format=custom --no-password $extra 2>"$work/errors" | age -r "$public_key" -o "$work/$name"; then
  quiet_address < "$work/errors" >&2
  # tools older than the database: pg_dump refuses by itself (it never makes a partial copy), but its own last words blame nothing in particular
  if grep -q "server version mismatch" "$work/errors"; then
    tools="$(pg_dump --version | sed 's/^[^0-9]*//; s/[. ].*//')"
    stop "this job's Postgres tools (version ${tools}) are older than the database. Set PG_VERSION to the database's major version (at least that number) and deploy the job again. Nothing was uploaded."
  fi
  stop "the database could not be read. Nothing was uploaded."
fi

key="${folder:+${folder}/}${name}"
if ! aws s3 cp "$work/$name" "s3://${bucket}/${key}" ${endpoint:+--endpoint-url "$endpoint"} --only-show-errors; then
  stop "the upload failed."
fi
echo "copy uploaded: ${key}, $(wc -c < "$work/$name") bytes, locked"
