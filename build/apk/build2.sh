set -e
cd ~/apk; BT=$HOME/sdk/build-tools/33.0.2; AJ=$HOME/sdk/platforms/android-33/android.jar; JH=$(echo $HOME/jdk-17*)
test -f ~/keys/weights-release.p12
rm -rf out assets_enc && mkdir -p out/res out/cls out/gen assets_enc
$JH/bin/keytool -exportcert -keystore ~/keys/weights-release.p12 -storetype PKCS12 -alias weights -storepass:file ~/keys/storepass.txt -file out/cert.der >/dev/null 2>&1
python3 tools-enc/enc.py out/cert.der assets/index.html assets_enc/a.bin assets/shim.js assets_enc/s.bin
rm -f out/cert.der
$BT/aapt2 compile --dir res -o out/res.zip
$BT/aapt2 link -o out/base.apk -I $AJ --manifest AndroidManifest.xml -A assets_enc --java out/gen --min-sdk-version 26 --target-sdk-version 33 out/res.zip
$JH/bin/javac -encoding UTF-8 -nowarn --release 8 -cp $AJ -d out/cls src/com/ahmedadel/weights/*.java out/gen/com/ahmedadel/weights/R.java 2>&1 | grep -v '^Note' || true
cat > out/rules.pro <<'EOR'
-keep class com.ahmedadel.weights.MainActivity { *; }
-keepclassmembers class com.ahmedadel.weights.MainActivity$Bridge { @android.webkit.JavascriptInterface <methods>; }
-keepattributes *Annotation*
-dontwarn **
EOR
if $JH/bin/java -cp $BT/lib/d8.jar com.android.tools.r8.R8 --release --min-api 26 --lib $AJ --pg-conf out/rules.pro --output out $(find out/cls -name '*.class') >out/r8.log 2>&1; then echo R8-ok; else echo R8-failed; tail -5 out/r8.log; $BT/d8 --lib $AJ --min-api 26 --output out $(find out/cls -name '*.class'); fi
cp out/base.apk out/unsigned.apk; (cd out && zip -q -j unsigned.apk classes.dex)
$BT/zipalign -f -p 4 out/unsigned.apk out/aligned.apk
$BT/apksigner sign --ks ~/keys/weights-release.p12 --ks-key-alias weights --ks-pass file:$HOME/keys/storepass.txt --out out/weights-v18.2.apk out/aligned.apk
$BT/apksigner verify --verbose --print-certs out/weights-v18.2.apk | head -8
$BT/aapt2 dump badging out/weights-v18.2.apk | head -3
unzip -l out/weights-v18.2.apk | grep -E "assets|dex"
