#!/bin/sh
# When to copy, the same way the stock job decides it, so no setting on Railway has to move:
#   SINGLE_SHOT_MODE=true   one copy now, then stop (for a service that has a Cron Schedule on Railway)
#   otherwise               its own timer, BACKUP_CRON_SCHEDULE (UTC; 05:00 every day if unset); RUN_ON_STARTUP=true makes one copy first
set -eu

yes() { case "${1:-}" in true|TRUE|1) return 0 ;; *) return 1 ;; esac; }

if yes "${SINGLE_SHOT_MODE:-}"; then exec /app/copy.sh; fi

schedule="${BACKUP_CRON_SCHEDULE:-0 5 * * *}"
set -f
# shellcheck disable=SC2086
fields="$(set -- $schedule; echo $#)"
set +f
if [ "$fields" != "5" ]; then
  echo "no timer: BACKUP_CRON_SCHEDULE must have five parts (minute hour day month weekday), it has ${fields}." >&2
  exit 1
fi

if yes "${RUN_ON_STARTUP:-}"; then /app/copy.sh || echo "the first copy failed; the timer still runs" >&2; fi

# the job's words go where Railway reads them: the first process's own output
printf '%s /app/copy.sh > /proc/1/fd/1 2>&1\n' "$schedule" > /etc/crontabs/root
echo "timer set: ${schedule} (UTC)"
exec crond -f -l 8
