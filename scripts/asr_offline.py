"""Offline speech-to-text on a laptop. NOT yet run against a real model: verify before relying on it.

pip install sherpa-onnx soundfile
Download one language's model.int8.onnx and tokens.txt (see docs/offline-asr.md), then:
python scripts/asr_offline.py model.int8.onnx tokens.txt answer.wav   (16 kHz mono WAV)
"""
import sys

import sherpa_onnx
import soundfile as sf

model, tokens, wav = sys.argv[1:4]
recognizer = sherpa_onnx.OfflineRecognizer.from_nemo_ctc(model=model, tokens=tokens, num_threads=2)
audio, rate = sf.read(wav, dtype="float32")
stream = recognizer.create_stream()
stream.accept_waveform(rate, audio)
recognizer.decode_stream(stream)
print(stream.result.text)
