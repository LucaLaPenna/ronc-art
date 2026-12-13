#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/contact
npx --no-install tsc --target ES2022 --module NodeNext --moduleResolution NodeNext --strict --skipLibCheck --rootDir . --outDir build/contact backend/contactHandler.ts backend/enquiryReference.ts src/lib/enquiryValidation.ts
cp backend/index.mjs build/contact/backend/index.mjs
printf '{"type":"module"}\n' > build/contact/package.json
(cd build/contact && zip -q -r ../contact.zip .)
