Kagadha
Speak your loan form in your own language. Get it filled in English.

The problem
Crop-loan, KYC and insurance forms at village bank branches and cooperative societies are printed in English. A farmer who cannot read English has two options: pay someone to fill the form in, or sign what they cannot read.
Both are costly. A helper charges a fee and may enter a wrong value. A single mistake in land area, survey number or loan amount can send the application back, and the farmer has to travel to the branch again, often with weak or no mobile network on the way.
The people affected are first-time borrowers and small farmers who speak Hindi, Kannada, Tamil or Telugu, and the branch staff who spend time correcting forms.

How it works
1. The phone asks. Each form question is shown and spoken aloud in the farmer's language, one at a time.
2. The farmer answers by voice. The microphone captures the answer and speech recognition turns it into text in that language.
3. The app converts it to the English form value. The app knows which field it asked for, so it uses rules for that field type instead of a general translation model:
   - numbers and amounts: "ಐವತ್ತು ಸಾವಿರ" becomes `50000`
   - land area with units: "ಎರಡೂವರೆ ಎಕರೆ" becomes `2.5 acres`
   - phone and survey numbers: spoken digit by digit
   - crops: matched against a list (`Paddy`, `Wheat`, ...)
   - names: transliterated into English letters, not translated
4. The farmer confirms. The English value is shown and read back aloud. If the app does not understand an answer, it asks again instead of guessing. Nothing is saved until the farmer confirms.
5. The form is stored safely. The finished form is encrypted and saved on the phone.
6. It is sent exactly once. When the network returns, the phone uploads the form. Every form has a unique key, so a retry after a dropped connection never creates a duplicate application at the bank.

speech → text → field rules → read back & confirm → encrypted outbox → upload once

What the phone provides: microphone (input), speaker (read-back), local storage (outbox), and network only for the final upload.
