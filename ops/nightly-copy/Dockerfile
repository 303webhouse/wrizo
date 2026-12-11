# The nightly copy job. It is uploaded by itself (`railway up ops/nightly-copy --path-as-root`), so nothing else in the repo takes part.
# PG_VERSION is the old job's own variable name: set it on Railway only if the database is newer than 16.
FROM alpine:3.23
ARG PG_VERSION=16
RUN apk add --no-cache "postgresql${PG_VERSION}-client" age aws-cli
WORKDIR /app
COPY run.sh copy.sh ./
# a Windows checkout may hand these over with Windows line endings
RUN sed -i 's/\r$//' run.sh copy.sh && chmod +x run.sh copy.sh
CMD ["/app/run.sh"]
