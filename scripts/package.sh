#!/usr/bin/env bash
# Builds the extension for the given version and creates the release assets:
#   svg-screenshots-chrome.zip  (load unpacked in Chrome)
#   svg-screenshots-firefox.xpi (signed through AMO if AMO_JWT_ISSUER/AMO_JWT_SECRET are set, otherwise unsigned)
set -euo pipefail
version=${1:?usage: scripts/package.sh <version>}

EXTENSION_VERSION="$version" npm run build
rm -f svg-screenshots-chrome.zip svg-screenshots-firefox.xpi
npx web-ext build --source-dir dist/chrome --artifacts-dir . --filename svg-screenshots-chrome.zip --overwrite-dest

if [[ -n "${AMO_JWT_ISSUER:-}" && -n "${AMO_JWT_SECRET:-}" ]]; then
	# Unlisted signing is free and produces an XPI that can be installed from GitHub.
	rm -rf web-ext-artifacts
	npx web-ext sign --source-dir dist/firefox --channel unlisted \
		--api-key "$AMO_JWT_ISSUER" --api-secret "$AMO_JWT_SECRET" --artifacts-dir web-ext-artifacts
	mv web-ext-artifacts/*.xpi svg-screenshots-firefox.xpi
else
	echo "AMO credentials not set, creating unsigned Firefox XPI"
	npx web-ext build --source-dir dist/firefox --artifacts-dir . --filename svg-screenshots-firefox.xpi --overwrite-dest
fi
