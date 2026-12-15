# Kagadha (ಕಾಗದ)

*Kagadha is the word for "paper" in Kannada, and a close cousin in Hindi, Tamil and Telugu.*

Answer a crop-loan form by speaking Hindi, Kannada, Tamil or Telugu; get English field values.

## Problem
Many village bank, crop-loan and insurance forms are printed in English. People who cannot read
English depend on someone else to fill them in, and one wrong entry can mean rework.
*(Hypothesis: confirm with real users before pitching it as fact.)*

## What works now
- Asks one question at a time in the chosen language
- Turns answers into English values: numbers, land area, crop, phone, survey number, names
- Refuses numbers and crops it does not understand; the user confirms every field
- Encrypted on-device outbox, retry with backoff, deleted after the server confirms
- Server stores each application once (idempotency key)

## What does not work yet
- **Offline voice.** Typing works offline; browser speech recognition on Android needs internet. See `docs/offline-asr.md`
- Small vocabulary: 7 crops, limited number forms, "2 acres 10 guntas" unsupported
- Names are approximate transliterations (Tamil especially) and must be checked
- Prompts and word lists have not been reviewed by native speakers
- Screen labels and messages are in English
- Not tested with real users. The server is a demo: no login, no TLS, plain-text storage

## Run
    python server.py          # then open http://localhost:8000
On an Android phone: connect by USB with debugging on, run `adb reverse tcp:8000 tcp:8000`,
open http://localhost:8000 in Chrome. Load it once, then try airplane mode (turn it on and unplug).

## Test
    node --test tests/*.test.mjs
    python -m unittest discover -s tests -t .

## How it works
    speech -> text -> field parser (rules + word lists) -> user confirms -> encrypted outbox -> server

No translation model: the app knows which field it asked for, so rules handle numbers and crops,
and names are transliterated rather than translated.

## Roadmap
1. Offline speech on Android (IndicConformer + sherpa-onnx)
2. Native-speaker review and 50 real answers per language, with consent
3. Spoken yes/no confirmation in the UI (parser already supports it)

## Credits
Project idea adapted from "Projects That Get You Hired #02" by @typicaltechy. MIT licence.

Never enter real Aadhaar numbers or other real personal data into this demo.
