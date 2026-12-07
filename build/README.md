# Android build recipe (scripts only, no secrets)

Layout to rebuild: copy build/apk to ~/apk, copy ../index.html to ~/apk/assets/index.html, then add the two files kept out of the repo (see below), then run `bash ~/apk/build2.sh`. Output: out/weights-v18.2.apk (file name is historic).

Needs: Android build-tools 33.0.2 and platform android-33 under ~/sdk, JDK 17 under ~/jdk-17*, python3 with `cryptography`, and the signing key at ~/keys/weights-release.p12 with ~/keys/storepass.txt (alias `weights`; stored encrypted outside the repo).

Kept out of the repo on purpose: tools-enc/enc.py and src/com/ahmedadel/weights/Crypt.java contain the asset-encryption salt. They are in the build-private-files.tgz bundle held by the owner's assistant. Extract it inside ~/apk.

Rules: same package com.ahmedadel.weights, same signing key, versionCode above 1816 (last build: 1816 = 18.15), or the update will not install over the user's data. Bump sw.js CACHE (last: weigh-v14) on every site push.
