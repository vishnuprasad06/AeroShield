/** Built with anti gravity By Vishnu Prasad */
import type { LanguageCode, TranslationDict } from '../types';

export const LANG_FULL_NAMES: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'Hindi',
  kn: 'Kannada',
  ta: 'Tamil',
  te: 'Telugu',
  bn: 'Bengali',
  mr: 'Marathi'
};

export const I18N: Record<LanguageCode, TranslationDict> = {
  en: {
    locale: 'en-IN',
    appSubtitle: 'Simple Everyday Clean-Air Guide',
    tabHome: 'Home', tabRoutine: 'Daily Routine', tabChoices: 'Clean Choices', tabLearn: 'Learn', tabCommunity: 'Community', tabAbout: 'About',
    mobHome: 'Home', mobRoutine: 'Routine', mobChoices: 'Choices', mobLearn: 'Learn', mobGroup: 'NGOs',
    profileHeading: 'Your Location & Home Setup', homeBtn: 'Home', liveFetchBtn: 'Check City',
    kpiOutdoor: 'Outside Air Today', kpiIndoor: 'Inside Your Home', kpiExposure: 'Pollution Cut', kpiCo2: 'Emissions Saved',
    advisorTitle: 'Clean-Air Helper', advisorSub: 'Ask everyday questions in simple words • Not medical advice', speakBtn: 'Listen', askAiBtn: 'Ask',
    chartTitle: 'Your Home Air vs. Safe Limit', timelineTitle: "Today's 24-Hour AQI Timeline",
    scheduleTitle: 'Low-Emission Daily Routine',
    hacksTitle: 'Real Indoor Air Protections (No Jugaad)', altsTitle: 'Tailored Sustainable Alternatives', impactTitle: 'Direct Impact of Your Choices',
    learnPmTitle: 'What Is PM2.5 & Why It Matters', learnInversionTitle: 'Why Smog Peaks at Night & Morning', solutionsTitle: 'What Actually Works (Not Gimmicks)', mythTitle: 'Common Myths vs. Reality (Tap to Check)', quizTitle: 'Quick 3-Question Family Check',
    commTitle: 'Neighborhood Clean-Air Impact', ngoFeedTitle: 'NGO & Citizen Clean-Air Work (X, Reddit, YouTube)', footerTag: 'Practical clean-air guidance for everyday families'
  },
  hi: {
    locale: 'hi-IN',
    appSubtitle: 'आम परिवारों के लिए सरल स्वच्छ-वायु गाइड',
    tabHome: 'होम', tabRoutine: 'दैनिक दिनचर्या', tabChoices: 'स्वच्छ विकल्प', tabLearn: 'सीखें', tabCommunity: 'समुदाय', tabAbout: 'परिचय',
    mobHome: 'होम', mobRoutine: 'दिनचर्या', mobChoices: 'विकल्प', mobLearn: 'सीखें', mobGroup: 'NGOs',
    profileHeading: 'आपका स्थान और घर प्रोफ़ाइल', homeBtn: 'होम', liveFetchBtn: 'शहर देखें',
    kpiOutdoor: 'बाहर की हवा आज', kpiIndoor: 'घर के अंदर हवा', kpiExposure: 'प्रदूषण में कमी', kpiCo2: 'उत्सर्जन बचत',
    advisorTitle: 'स्वच्छ-वायु सहायक', advisorSub: 'आसान भाषा में सवाल पूछें • डॉक्टरी सलाह नहीं', speakBtn: 'सुनें', askAiBtn: 'पूछें',
    chartTitle: 'घर की हवा बनाम सुरक्षित सीमा', timelineTitle: 'आज का 24-घंटे AQI टाइमलाइन',
    scheduleTitle: 'कम-उत्सर्जन दैनिक दिनचर्या',
    hacksTitle: 'असली इनडोर उपाय (जुगाड़ नहीं)', altsTitle: 'आपके शहर के अनुसार टिकाऊ विकल्प', impactTitle: 'आपके फैसलों का सीधा असर',
    learnPmTitle: 'PM2.5 क्या है और यह क्यों खतरनाक है', learnInversionTitle: 'रात और सुबह स्मॉग क्यों बढ़ता है', solutionsTitle: 'जो सच में काम करता है', mythTitle: 'अफवाह बनाम सच (टैप करें)', quizTitle: '3-सवाल परिवार क्विज़',
    commTitle: 'मोहल्ला स्वच्छ वायु असर', ngoFeedTitle: 'NGO और नागरिक पहल (X, Reddit, YouTube)', footerTag: 'हर परिवार के लिए सरल और विज्ञान-आधारित हवा गाइड'
  },
  kn: {
    locale: 'kn-IN',
    appSubtitle: 'ಪ್ರತಿಯೊಬ್ಬರಿಗೂ ಸರಳ ಶುದ್ಧ-ಗಾಳಿ ಮಾರ್ಗದರ್ಶಿ',
    tabHome: 'ಮುಖಪುಟ', tabRoutine: 'ದೈನಂದಿನ ವೇಳಾಪಟ್ಟಿ', tabChoices: 'ಉತ್ತಮ ಆಯ್ಕೆಗಳು', tabLearn: 'ಕಲಿಯಿರಿ', tabCommunity: 'ಸಮುದಾಯ', tabAbout: 'ಬಗ್ಗೆ',
    mobHome: 'ಮುಖಪುಟ', mobRoutine: 'ವೇಳಾಪಟ್ಟಿ', mobChoices: 'ಆಯ್ಕೆ', mobLearn: 'ಕಲಿಯಿರಿ', mobGroup: 'NGOs',
    profileHeading: 'ನಿಮ್ಮ ಸ್ಥಳ ಮತ್ತು ಮನೆ ವಿವರ', homeBtn: 'ಮುಖಪುಟ', liveFetchBtn: 'ನಗರ ನೋಡಿ',
    kpiOutdoor: 'ಇಂದಿನ ಹೊರಗಿನ ಗಾಳಿ', kpiIndoor: 'ಮನೆಯ ಒಳಗಿನ ಗಾಳಿ', kpiExposure: 'ಮಾಲಿನ್ಯ ಕಡಿತ', kpiCo2: 'ಹೊಗೆ ಉಳಿತಾಯ',
    advisorTitle: 'ಶುದ್ಧ-ಗಾಳಿ ಸಹಾಯಕ', advisorSub: 'ಸರಳ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ • ವೈದ್ಯಕೀಯ ಸಲಹೆಯಲ್ಲ', speakBtn: 'ಕೇಳಿ', askAiBtn: 'ಕೇಳಿ',
    chartTitle: 'ಮನೆಯ ಗಾಳಿ ಮತ್ತು ಸುರಕ್ಷಿತ ಮಿತಿ', timelineTitle: 'ಇಂದಿನ 24-ಗಂಟೆ AQI ಟೈಮ್‌ಲೈನ್',
    scheduleTitle: 'ಕಡಿಮೆ-ಹೊಗೆ ದೈನಂದಿನ ವೇಳಾಪಟ್ಟಿ',
    hacksTitle: 'ನಿಜವಾದ ಒಳಾಂಗಣ ಗಾಳಿ ರಕ್ಷಣೆ (ಜುಗಾಡ್ ಅಲ್ಲ)', altsTitle: 'ನಿಮ್ಮ ಊರಿಗೆ ತಕ್ಕ ಸುಸ್ಥಿರ ಆಯ್ಕೆಗಳು', impactTitle: 'ನಿಮ್ಮ ಆಯ್ಕೆಗಳ ನೇರ ಪರಿಣಾಮ',
    learnPmTitle: 'PM2.5 ಎಂದರೇನು ಮತ್ತು ಏಕೆ ಅಪಾಯಕಾರಿ', learnInversionTitle: 'ರಾತ್ರಿ ಮತ್ತು ಬೆಳಿಗ್ಗೆ ಹೊಗೆ ಏಕೆ ಹೆಚ್ಚಾಗುತ್ತದೆ', solutionsTitle: 'ನಿಜವಾಗಿ ಕೆಲಸ ಮಾಡುವ ಕ್ರಮಗಳು', mythTitle: 'ತಪ್ಪು ಕಲ್ಪನೆ ಮತ್ತು ಸತ್ಯ (ಟ್ಯಾಪ್ ಮಾಡಿ)', quizTitle: '3-ಪ್ರಶ್ನೆಗಳ ರಸಪ್ರಶ್ನೆ',
    commTitle: 'ಬಡಾವಣೆ ಶುದ್ಧ-ಗಾಳಿ ಪರಿಣಾಮ', ngoFeedTitle: 'NGO ಕೆಲಸಗಳು (X, Reddit, YouTube)', footerTag: 'ಸಾಮಾನ್ಯ ಜನರಿಗಾಗಿ ವಿಜ್ಞಾನ-ಆಧಾರಿತ ಗಾಳಿ ಮಾರ್ಗದರ್ಶಿ'
  },
  ta: {
    locale: 'ta-IN',
    appSubtitle: 'அனைவருக்கும் எளிய சுத்தமான காற்று வழிகாட்டி',
    tabHome: 'முகப்பு', tabRoutine: 'தினசரி அட்டவணை', tabChoices: 'நல்ல தேர்வுகள்', tabLearn: 'கற்க', tabCommunity: 'சமூகம்', tabAbout: 'பற்றி',
    mobHome: 'முகப்பு', mobRoutine: 'அட்டவணை', mobChoices: 'தேர்வு', mobLearn: 'கற்க', mobGroup: 'NGOs',
    profileHeading: 'உங்கள் இடம் & வீட்டு விவரம்', homeBtn: 'முகப்பு', liveFetchBtn: 'நகரம் பார்',
    kpiOutdoor: 'வெளிப்புற காற்று', kpiIndoor: 'வீட்டுக்குள் காற்று', kpiExposure: 'மாசு குறைப்பு', kpiCo2: 'புகை சேமிப்பு',
    advisorTitle: 'சுத்தமான காற்று உதவியாளர்', advisorSub: 'எளிய கேள்விகளை கேளுங்கள் • மருத்துவ ஆலோசனை அல்ல', speakBtn: 'கேள்', askAiBtn: 'கேளுங்கள்',
    chartTitle: 'வீட்டு காற்று vs பாதுகாப்பான அளவு', timelineTitle: 'இன்றைய 24-மணி நேர AQI காலவரிசை',
    scheduleTitle: 'குறைந்த உமிழ்வு தினசரி அட்டவணை',
    hacksTitle: 'உண்மையான உள்ளரங்க காற்று பாதுகாப்பு', altsTitle: 'உங்கள் ஊருக்கு ஏற்ற நிலையான மாற்றுகள்', impactTitle: 'உங்கள் தேர்வுகளின் நேரடி தாக்கம்',
    learnPmTitle: 'PM2.5 என்றால் என்ன & ஏன் ஆபத்தானது', learnInversionTitle: 'இரவு & காலையில் புகை ஏன் அதிகரிக்கிறது', solutionsTitle: 'உண்மையில் வேலை செய்யும் வழிகள்', mythTitle: 'கட்டுக்கதை எதிர் உண்மை (தட்டவும்)', quizTitle: '3-கேள்வி வினாடி வினா',
    commTitle: 'குடியிருப்பு கூட்டு தாக்கம்', ngoFeedTitle: 'NGO பணிகள் (X, Reddit, YouTube)', footerTag: 'சாதாரண குடும்பங்களுக்கான எளிய காற்று வழிகாட்டி'
  },
  te: {
    locale: 'te-IN',
    appSubtitle: 'ప్రతి కుటుంబానికి సులభమైన స్వచ్ఛమైన గాలి గైడ్',
    tabHome: 'హోమ్', tabRoutine: 'రోజువారీ షెడ్యూల్', tabChoices: 'మంచి ఎంపికలు', tabLearn: 'నేర్చుకోండి', tabCommunity: 'కమ్యూనిటీ', tabAbout: 'గురించి',
    mobHome: 'హోమ్', mobRoutine: 'షెడ్యూల్', mobChoices: 'ఎంపికలు', mobLearn: 'నేర్చుకో', mobGroup: 'NGOs',
    profileHeading: 'మీ ప్రాంతం & ఇంటి వివరాలు', homeBtn: 'హోమ్', liveFetchBtn: 'నగరం చూడండి',
    kpiOutdoor: 'బయటి గాలి నేడు', kpiIndoor: 'ఇంట్లో గాలి', kpiExposure: 'కాలుష్య తగ్గింపు', kpiCo2: 'పొగ ఆదా',
    advisorTitle: 'స్వచ్ఛమైన గాలి సహాయకుడు', advisorSub: 'సులభమైన భాషలో అడగండి • వైద్య సలహా కాదు', speakBtn: 'వినండి', askAiBtn: 'అడగండి',
    chartTitle: 'ఇంటి గాలి vs సురక్షిత పరిమితి', timelineTitle: 'నేటి 24-గంటల AQI టైమ్‌లైన్',
    scheduleTitle: 'తక్కువ-ఉద్గార రోజువారీ షెడ్యూల్',
    hacksTitle: 'నిజమైన ఇండోర్ గాలి రక్షణ (జుగాడ్ కాదు)', altsTitle: 'మీ ప్రాంతానికి తగిన స్థిరమైన ఎంపికలు', impactTitle: 'మీ ఎంపికల ప్రత్యక్ష ప్రభావం',
    learnPmTitle: 'PM2.5 అంటే ఏమిటి & ఎందుకు ప్రమాదకరం', learnInversionTitle: 'రాత్రి & ఉదయం పొగ ఎందుకు పెరుగుతుంది', solutionsTitle: 'నిజంగా పనిచేసే మార్గాలు', mythTitle: 'అపోహ vs వాస్తవం (ట్యాప్ చేయండి)', quizTitle: '3-ప్రశ్నల క్విజ్',
    commTitle: 'కమ్యూనిటీ శుభ్రమైన గాలి ప్రభావం', ngoFeedTitle: 'NGO పనులు (X, Reddit, YouTube)', footerTag: 'సామాన్య కుటుంబాల కోసం శాస్త్రీయ గాలి గైడ్'
  },
  bn: {
    locale: 'bn-IN',
    appSubtitle: 'সাধারণ পরিবারের জন্য সহজ নির্মল-বায়ু গাইড',
    tabHome: 'হোম', tabRoutine: 'দৈনিক রুটিন', tabChoices: 'পরিচ্ছন্ন পছন্দ', tabLearn: 'শিখুন', tabCommunity: 'কমিউনিটি', tabAbout: 'সম্পর্কে',
    mobHome: 'হোম', mobRoutine: 'রুটিন', mobChoices: 'পছন্দ', mobLearn: 'শিখুন', mobGroup: 'NGOs',
    profileHeading: 'আপনার অবস্থান ও বাড়ির তথ্য', homeBtn: 'হোম', liveFetchBtn: 'শহর দেখুন',
    kpiOutdoor: 'আজ বাইরের বাতাস', kpiIndoor: 'ঘরের ভেতরের বাতাস', kpiExposure: 'দূষণ হ্রাস', kpiCo2: 'নিঃসরণ সাশ্রয়',
    advisorTitle: 'নির্মল-বায়ু সহায়ক', advisorSub: 'সহজ ভাষায় প্রশ্ন করুন • চিকিৎসা পরামর্শ নয়', speakBtn: 'শুনুন', askAiBtn: 'জিজ্ঞাসা',
    chartTitle: 'ঘরের বাতাস বনাম নিরাপদ সীমা', timelineTitle: 'আজকের ২৪-ঘণ্টার AQI টাইমলাইন',
    scheduleTitle: 'কম-নিঃসরণ দৈনিক রুটিন',
    hacksTitle: 'বাস্তবসম্মত ইনডোর সুরক্ষা (জুগাড় নয়)', altsTitle: 'আপনার এলাকার জন্য টেকসই বিকল্প', impactTitle: 'আপনার পছন্দের সরাসরি প্রভাব',
    learnPmTitle: 'PM2.5 কী এবং কেন বিপজ্জনক', learnInversionTitle: 'রাত ও সকালে ধোঁয়াশা কেন বাড়ে', solutionsTitle: 'যে সমাধানগুলো সত্যিই কাজ করে', mythTitle: 'ভ্রান্ত ধারণা বনাম তথ্য (ট্যাপ করুন)', quizTitle: '৩-প্রশ্নের কুইজ',
    commTitle: 'পাড়ার সম্মিলিত প্রভাব', ngoFeedTitle: 'NGO কাজ (X, Reddit, YouTube)', footerTag: 'সাধারণ মানুষের জন্য বিজ্ঞান-ভিত্তিক বায়ু গাইড'
  },
  mr: {
    locale: 'mr-IN',
    appSubtitle: 'सामान्य कुटुंबांसाठी सोपी स्वच्छ-हवा मार्गदर्शिका',
    tabHome: 'होम', tabRoutine: 'दैनिक वेळापत्रक', tabChoices: 'स्वच्छ पर्याय', tabLearn: 'शिका', tabCommunity: 'समुदाय', tabAbout: 'माहिती',
    mobHome: 'होम', mobRoutine: 'वेळापत्रक', mobChoices: 'पर्याय', mobLearn: 'शिका', mobGroup: 'NGOs',
    profileHeading: 'तुमचे ठिकाण आणि घराची माहिती', homeBtn: 'होम', liveFetchBtn: 'शहर पहा',
    kpiOutdoor: 'आजची बाहेरील हवा', kpiIndoor: 'घरातील हवा', kpiExposure: 'प्रदूषण घट', kpiCo2: 'उत्सर्जन बचत',
    advisorTitle: 'स्वच्छ-हवा मदतनीस', advisorSub: 'सोप्या शब्दांत विचारा • वैद्यकीय सल्ला नाही', speakBtn: 'ऐका', askAiBtn: 'विचारा',
    chartTitle: 'घरातील हवा आणि सुरक्षित मर्यादा', timelineTitle: 'आजची २४-तास AQI टाइमलाइन',
    scheduleTitle: 'कमी-उत्सर्जन दैनिक वेळापत्रक',
    hacksTitle: 'खरे इनडोअर उपाय (जुगाड नाही)', altsTitle: 'तुमच्या भागासाठी शाश्वत पर्याय', impactTitle: 'तुमच्या निवडीचा थेट परिणाम',
    learnPmTitle: 'PM2.5 म्हणजे काय आणि का धोकादायक आहे', learnInversionTitle: 'रात्री आणि सकाळी धुरके का वाढते', solutionsTitle: 'प्रत्यक्षात काम करणारे उपाय', mythTitle: 'गैरसमज विरुद्ध सत्य (टॅप करा)', quizTitle: '३-प्रश्नांची चाचणी',
    commTitle: 'परिसराचा एकत्रित परिणाम', ngoFeedTitle: 'NGO उपक्रम (X, Reddit, YouTube)', footerTag: 'सामान्य नागरिकांसाठी विज्ञान-आधारित हवा मार्गदर्शिका'
  }
};
