// Edit this file to support a different form. Prompts need review by native speakers.
export const FIELDS = [
  { id: 'applicant_name', label: 'Applicant name', type: 'name',
    ask: { hi: 'आपका नाम क्या है?', kn: 'ನಿಮ್ಮ ಹೆಸರು ಏನು?', ta: 'உங்கள் பெயர் என்ன?', te: 'మీ పేరు ఏమిటి?' } },
  { id: 'village', label: 'Village', type: 'name',
    ask: { hi: 'आपके गांव का नाम क्या है?', kn: 'ನಿಮ್ಮ ಊರಿನ ಹೆಸರು ಏನು?', ta: 'உங்கள் ஊரின் பெயர் என்ன?', te: 'మీ ఊరి పేరు ఏమిటి?' } },
  { id: 'mobile', label: 'Mobile number', type: 'phone',
    ask: { hi: 'अपना मोबाइल नंबर एक-एक अंक बोलिए।', kn: 'ನಿಮ್ಮ ಮೊಬೈಲ್ ನಂಬರ್ ಒಂದೊಂದೇ ಅಂಕಿ ಹೇಳಿ.', ta: 'உங்கள் மொபைல் எண்ணை ஒவ்வொரு இலக்கமாகச் சொல்லுங்கள்.', te: 'మీ మొబైల్ నంబర్ ఒక్కో అంకె చెప్పండి.' } },
  { id: 'survey_number', label: 'Survey number', type: 'survey',
    ask: { hi: 'सर्वे नंबर बताइए।', kn: 'ಸರ್ವೆ ನಂಬರ್ ಹೇಳಿ.', ta: 'சர்வே எண்ணைச் சொல்லுங்கள்.', te: 'సర్వే నంబర్ చెప్పండి.' } },
  { id: 'land_area', label: 'Land area', type: 'area',
    ask: { hi: 'कितनी ज़मीन है?', kn: 'ಎಷ್ಟು ಜಮೀನು ಇದೆ?', ta: 'எவ்வளவு நிலம் உள்ளது?', te: 'ఎంత భూమి ఉంది?' } },
  { id: 'crop', label: 'Crop', type: 'crop',
    ask: { hi: 'कौन सी फसल है?', kn: 'ಯಾವ ಬೆಳೆ?', ta: 'என்ன பயிர்?', te: 'ఏ పంట?' } },
  { id: 'loan_amount', label: 'Loan amount (₹)', type: 'amount',
    ask: { hi: 'कितना कर्ज़ चाहिए?', kn: 'ಎಷ್ಟು ಸಾಲ ಬೇಕು?', ta: 'எவ்வளவு கடன் வேண்டும்?', te: 'ఎంత అప్పు కావాలి?' } },
];
