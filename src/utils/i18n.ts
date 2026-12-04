export type SupportedLocale = "en" | "hi";

const dictionary = {
  en: {
    brand: "SkillGraph AI",
    navDashboard: "Dashboard",
    navCareers: "Careers",
    navSkillGap: "Skill Gap",
    navRoadmap: "Roadmap",
    navResume: "Resume AI",
    navDevProfiles: "Dev Profiles",
    navOpportunities: "Opportunities",
    navNotifications: "Notifications",
    navProfile: "Profile",
    navSettings: "Settings",
    navMentor: "Mentor View",
    dashboardHeading: "Readiness Overview",
    skillGapHeading: "Explainable Skill Gap Analysis",
    roadmapHeading: "Personalized Learning Roadmap",
    resumeHeading: "AI Resume Analyzer",
    fairnessBadge: "Fairness-audited scoring",
    aiDisclaimer: "AI-generated. Verify before acting.",
    demoDataLabel: "Demo data",
    liveApiLabel: "Live API",
  },
  hi: {
    brand: "SkillGraph AI",
    navDashboard: "डैशबोर्ड",
    navCareers: "करियर पथ",
    navSkillGap: "स्किल गैप",
    navRoadmap: "लर्निंग रोडमैप",
    navResume: "रिज्यूमे विश्लेषण",
    navDevProfiles: "डेवलपर प्रोफ़ाइल",
    navOpportunities: "नौकरी और इंटर्नशिप",
    navNotifications: "सूचनाएं",
    navProfile: "प्रोफ़ाइल",
    navSettings: "सेटिंग्स",
    navMentor: "मेंटर कंसोल",
    dashboardHeading: "तैयारी का अवलोकन",
    skillGapHeading: "स्पष्ट स्किल गैप विश्लेषण",
    roadmapHeading: "व्यक्तिगत लर्निंग रोडमैप",
    resumeHeading: "एआई रिज्यूमे विश्लेषक",
    fairnessBadge: "निष्पक्ष स्कोरिंग सत्यापित",
    aiDisclaimer: "AI द्वारा निर्मित। उपयोग से पहले सत्यापित करें।",
    demoDataLabel: "डेमो डेटा",
    liveApiLabel: "लाइव API",
  },
} as const;

export type TranslationKey = keyof typeof dictionary.en;

export function t(locale: SupportedLocale, key: TranslationKey): string {
  return dictionary[locale][key] ?? dictionary.en[key];
}
