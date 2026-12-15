# Offline speech on the phone (the main hackathon task)

The web demo uses the browser's speech recognition. Chrome on Android does not support on-device
recognition, so **voice input there needs internet**. Do not claim otherwise in the pitch.

Offline route: a native Android app running AI4Bharat IndicConformer through sherpa-onnx,
loading one language at a time.

- Third-party int8 packs (check languages, licence and checksums yourself):
  https://huggingface.co/mobilebytesensei/betterflow-indicconformer-ctc (about 140 MB per language)
- Upstream models: AI4Bharat IndicConformer
- Runtime: https://github.com/k2-fsa/sherpa-onnx
- Prior art, so know how you differ: https://github.com/ashb155/uktam (offline Indic speech and translation)

Then reuse `web/parse.js`: load the web app in a WebView and pass it the recognised text,
or port the parser to Kotlin and keep the same test cases.

Measure on a real phone: peak memory, cold start, time per answer, field accuracy.
