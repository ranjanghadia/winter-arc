export interface GitaShloka {
  id: string;
  chapter: number;
  verse: number;
  sanskrit: string;
  transliteration: string;
  hinglishMeaning: string;
  dailyAction: string;
}

export interface ScholarshipItem {
  id: string;
  title: string;
  provider: string;
  benefit: string;
  eligibility: string;
  hinglishGuide: string;
  url: string;
  tag: 'India' | 'Global' | 'Open Source';
}

export interface FreeSubscriptionItem {
  id: string;
  name: string;
  value: string;
  category: 'AI & Cloud' | 'Dev Tools' | 'Design & Productivity';
  hinglishHowToClaim: string;
  url: string;
}

export interface EarnMoneyMethod {
  id: string;
  title: string;
  potential: string;
  difficulty: 'Beginner' | 'Intermediate';
  timeToFirstIncome: string;
  hinglishPlaybook: string;
  steps: string[];
  platformUrl: string;
  platformLabel: string;
}

export const GITA_SHLOKAS: GitaShloka[] = [
  {
    id: 'bg-2-47',
    chapter: 2,
    verse: 47,
    sanskrit: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
    transliteration: 'Karmanye vadhikaraste ma phaleshu kadachana | Ma karma-phala-hetur bhur ma te sango stvakarmani ||',
    hinglishMeaning:
      'Tumhara haq sirf apne kaam (effort aur focus) par hai, result par nahi. Isliye result ki tension chhodkar apna 100% kaam karo, aur kabhi aalas (inaction) mat karo.',
    dailyAction: 'Aaj sirf 2 ghante deep coding/study execution par focus karo bina outcome ki chinta kiye.',
  },
  {
    id: 'bg-6-5',
    chapter: 6,
    verse: 5,
    sanskrit: 'उद्धरेदात्मनात्मानं नात्मानमवसादयेत्।\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः॥',
    transliteration: 'Uddhared atmanatmanam natmanam avasadayet | Atmaiva hy atmano bandhur atmaiva ripur atmanah ||',
    hinglishMeaning:
      'Insaan ko khud hi apne aap ko upar uthana chahiye, khud ko kabhi neeche mat girao. Tumhara sabse bada dost bhi tum khud ho aur sabse bada dushman bhi tumhara apna mind hai.',
    dailyAction: 'Aaj ek buri habit (doomscrolling/procrastination) ko replace karke ek solid skill session complete karo.',
  },
  {
    id: 'bg-2-48',
    chapter: 2,
    verse: 48,
    sanskrit: 'योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय।\nसिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते॥',
    transliteration: 'Yogasthah kuru karmani sangam tyaktva dhananjaya | Siddhy-asiddhyoh samo bhutva samatvam yoga uchyate ||',
    hinglishMeaning:
      'Success aur failure dono mein apna mind balanced rakhkar kaam karo. Jeet mein over-excited aur haar mein demotivated na hona hi asli Yoga aur mental mastery hai.',
    dailyAction: 'Aaj agar koi bug ya rejection aaye, toh panic karne ke bajaye calm hokar solution par kaam karo.',
  },
  {
    id: 'bg-3-8',
    chapter: 3,
    verse: 8,
    sanskrit: 'नियतं कुरु कर्म त्वं कर्म ज्यायो ह्यकर्मणः।\nशरीरयात्रापि च ते न प्रसिद्ध्येदकर्मणः॥',
    transliteration: 'Niyatam kuru karma tvam karma jyayo hy akarmanah | Sharira-yatrapi cha te na prasiddhyed akarmanah ||',
    hinglishMeaning:
      'Apni daily fixed duties aur disciplined kaam zaroor karo, kyunki kuch na karne se kaam karna hamesha behtar hai. Bina action ke toh body aur life bhi properly nahi chal sakti.',
    dailyAction: 'Apne Winter Arc ke non-negotiable daily habits aur fitness workout aaj bina skip kiye poora karo.',
  },
  {
    id: 'bg-6-26',
    chapter: 6,
    verse: 26,
    sanskrit: 'यतो यतो निश्चरति मनश्चञ्चलमस्थिरम्।\nततस्ततो नियम्यैतदात्मन्येव वशं नयेत्॥',
    transliteration: 'Yato yato nishcharati manash chanchalam asthiram | Tatas tato niyamyaitad atmany eva vasham nayet ||',
    hinglishMeaning:
      'Jitni baar bhi tumhara chanchal mind bhatke aur idhar-udhar jaye, har baar use pyaar aur discipline se wapas apne goal par le aao.',
    dailyAction: 'Har 25 minute ke Pomodoro block mein phone door rakhkar single-task focus practice karo.',
  },
  {
    id: 'bg-4-38',
    chapter: 4,
    verse: 38,
    sanskrit: 'न हि ज्ञानेन सदृशं पवित्रमिह विद्यते।\nतत्स्वयं योगसंसिद्धः कालेनात्मनि विन्दति॥',
    transliteration: 'Na hi jnanena sadrisham pavitram iha vidyate | Tat svayam yoga-samsiddhah kalenatmani vindati ||',
    hinglishMeaning:
      'Is duniya mein sachhe knowledge (gyan) jaisa pavitra kuch bhi nahi hai. Jo lagatar practice aur discipline rakhta hai, use samay ke saath andar se clarity mil jati hai.',
    dailyAction: 'Aaj ek naya technical concept ya documentation article deeply padho aur notes banao.',
  },
  {
    id: 'bg-18-78',
    chapter: 18,
    verse: 78,
    sanskrit: 'यत्र योगेश्वरः कृष्णो यत्र पार्थो धनुर्धरः।\nतत्र श्रीर्विजयो भूतिर्ध्रुवा नीतिर्मतिर्मम॥',
    transliteration: 'Yatra yogeshvarah krishno yatra partho dhanurdharah | Tatra shrir vijayo bhutir dhruva nitir matir mama ||',
    hinglishMeaning:
      'Jahan sahi wisdom/strategy (Krishna) aur disciplined action/skill (Arjun) dono mil jaate hain, wahan wealth, victory, growth aur success 100% pakki hoti hai.',
    dailyAction: 'Aaj apni coding skill ko kisi real-world problem ya income project par apply karo.',
  },
  {
    id: 'bg-2-14',
    chapter: 2,
    verse: 14,
    sanskrit: 'मात्रास्पर्शास्तु कौन्तेय शीतोष्णसुखदुःखदाः।\nआगमापायिनोऽनित्यास्तांस्तितिक्षस्व भारत॥',
    transliteration: 'Matra-sparshas tu kaunteya shitoshna-sukha-duhkha-dah | Agamapayino nityas tams titikshasva bharata ||',
    hinglishMeaning:
      'Thand-garmi aur sukh-dukh temporary hote hain — aate hain aur chale jaate hain. Inse ghabrao mat, patience aur resilience ke saath inhe face karo.',
    dailyAction: 'Comfort zone chhodo: aaj sabse mushkil task ya tough problem sabse pehle solve karo.',
  },
  {
    id: 'bg-3-19',
    chapter: 3,
    verse: 19,
    sanskrit: 'तस्मादसक्तः सततं कार्यं कर्म समाचर।\nअसक्तो ह्याचरन्कर्म परमाप्नोति पूरुषः॥',
    transliteration: 'Tasmad asaktah satatam karyam karma samachara | Asakto hy acharan karma param apnoti purushah ||',
    hinglishMeaning:
      'Bina kisi fear ya ego ke lagatar apna best kaam karte raho. Jo bina stress aur attachment ke consistent action leta hai, wahi top level par pahunchta hai.',
    dailyAction: 'Aaj ek chhota deliverable (commit, PR, ya project feature) complete karke ship karo.',
  },
  {
    id: 'bg-17-15',
    chapter: 17,
    verse: 15,
    sanskrit: 'अनुद्वेगकरं वाक्यं सत्यं प्रियहितं च यत्।\nस्वाध्यायाभ्यसनं चैव वाङ्मयं तप उच्यते॥',
    transliteration: 'Anudvegakaram vakyam satyam priya-hitam cha yat | Svadhyayabhyasanam chaiva vangmayam tapa uchyate ||',
    hinglishMeaning:
      'Aisi baat bolna jo sach ho, helpful ho, aur kisi ko hurt na kare, aur daily self-study (swadhyaya) karna — yahi communication aur learning ka asli tap hai.',
    dailyAction: 'Aaj kisi client, teammate, ya mentor ko clear aur respectful update bhejo aur 30 min self-study karo.',
  },
  {
    id: 'bg-6-35',
    chapter: 6,
    verse: 35,
    sanskrit: 'असंशयं महाबाहो मनो दुर्निग्रहं चलम्।\nअभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते॥',
    transliteration: 'Asamshayam mahabaho mano durnigraham chalam | Abhyasena tu kaunteya vairagyena cha grihyate ||',
    hinglishMeaning:
      'Beshak mind ko control karna mushkil hai kyunki wo bahut tezi se bhagta hai, lekin lagatar practice (Abhyas) aur distractions se doori (Vairagya) se use control kiya ja sakta hai.',
    dailyAction: 'Aaj social media notifications off karke lagatar 45 minute bina break ke kaam karo.',
  },
  {
    id: 'bg-18-66',
    chapter: 18,
    verse: 66,
    sanskrit: 'योगः कर्मसु कौशलम्॥\n(तथा) समत्वम् एवं च कर्मसु कौशलं भवेत्।',
    transliteration: 'Yogah karmasu kaushalam (BG 2.50)',
    hinglishMeaning:
      'Apne kaam ko pure perfection, focus aur skill ke saath karna hi asli Yoga hai. Shortcut nahi, quality craft aur excellence hi tumhe alag banata hai.',
    dailyAction: 'Jo code ya assignment aaj likho, use clean aur well-tested banao — sirf kaam chalau mat rakho.',
  },
];

export function getTodaysGitaShloka(date: Date = new Date()): {
  shloka: GitaShloka;
  index: number;
} {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  const index = dayOfYear % GITA_SHLOKAS.length;
  return { shloka: GITA_SHLOKAS[index], index };
}

export const SCHOLARSHIP_PROGRAMS: ScholarshipItem[] = [
  {
    id: 'nsp-aicte',
    title: 'NSP & AICTE Pragati / Saksham / Central Sector Scholarships',
    provider: 'Government of India (National Scholarship Portal)',
    benefit: '₹12,000 – ₹50,000 / year tuition & maintenance support',
    eligibility: 'Indian college / B.Tech students meeting merit & family income criteria',
    hinglishGuide:
      'Har saal July–November ke beech NSP portal par apply hota hai. Apna Aadhaar, income certificate, bonafide aur marksheet ready rakho — college verification ke baad seedha bank account (DBT) mein paise aate hain.',
    url: 'https://scholarships.gov.in/',
    tag: 'India',
  },
  {
    id: 'reliance-ug',
    title: 'Reliance Foundation Undergraduate Scholarship',
    provider: 'Reliance Foundation',
    benefit: 'Up to ₹2,00,000 over the degree + alumni network',
    eligibility: '1st-year UG students across all streams including B.Tech CS/IT in India',
    hinglishGuide:
      'Merit-cum-means scholarship hai jisme ek online aptitude test dena hota hai. CS/Engineering students ke liye kaafi achha chance rehta hai — strong aptitude aur timely application zaroori hai.',
    url: 'https://www.scholarships.reliancefoundation.org/',
    tag: 'India',
  },
  {
    id: 'gsoc',
    title: 'Google Summer of Code (GSoC) Stipend',
    provider: 'Google Open Source',
    benefit: '$1,500 – $3,000+ USD (approx. ₹1.25L – ₹2.5L+) stipend',
    eligibility: 'Students & new open-source contributors (18+)',
    hinglishGuide:
      'January–March mein organisations select karke GitHub PRs bhejna start karo. Agar proposal select ho gaya toh 10–12 weeks open-source coding ke liye Google se bada stipend + resume value dono milte hain.',
    url: 'https://summerofcode.withgoogle.com/',
    tag: 'Open Source',
  },
  {
    id: 'google-gen',
    title: 'Generation Google Scholarship (APAC / Women in Tech)',
    provider: 'Google',
    benefit: '$2,500 USD financial grant',
    eligibility: 'Full-time CS/Tech undergraduate students with strong academics & leadership',
    hinglishGuide:
      'Strong academic record, essay answers aur coding projects show karne hote hain. Resume mein real deployed projects (jaise AI/web apps) add karne se selection chance badhta hai.',
    url: 'https://buildyourfuture.withgoogle.com/scholarships',
    tag: 'Global',
  },
  {
    id: 'github-campus-mlh',
    title: 'MLH Fellowship & LFX Mentorship (Linux Foundation)',
    provider: 'Major League Hacking / Linux Foundation',
    benefit: '$3,000 – $6,600 USD paid remote mentorship stipend',
    eligibility: 'College students & developers contributing to open-source / cloud / AI',
    hinglishGuide:
      'Real industry projects par senior mentors ke saath remote kaam karne ka mauka aur stipend milta hai. GitHub profile active rakho aur Kubernetes/Cloud/Web repos mein PRs contribute karo.',
    url: 'https://fellowship.mlh.io/',
    tag: 'Open Source',
  },
  {
    id: 'buddy4study',
    title: 'Buddy4Study Live Indian Corporate & Tech Scholarships Tracker',
    provider: 'Buddy4Study (Tata, Infosys, Kotak, HDFC, SBI)',
    benefit: '₹20,000 – ₹1,00,000+ across active private scholarships',
    eligibility: 'B.Tech / Engineering / Meritorious students in India',
    hinglishGuide:
      'Yahan har mahine active private scholarships (HDFC Badhte Kadam, Infosys STEM Stars, Kotak Kanya, Tata Capital Pankh) ki live deadlines milti hain — har week ek baar check karo.',
    url: 'https://www.buddy4study.com/scholarships',
    tag: 'India',
  },
];

export const FREE_SUBSCRIPTIONS: FreeSubscriptionItem[] = [
  {
    id: 'github-student-pack',
    name: 'GitHub Student Developer Pack (Copilot Pro + 50+ Tools)',
    value: 'Worth $1,000+ / yr (100% FREE with College ID)',
    category: 'Dev Tools',
    hinglishHowToClaim:
      'Apne college `.edu` email ya college ID card photo se GitHub Education par verify karo. Turant GitHub Copilot Pro, free `.me`/`.tech` domains, JetBrains IDE, MongoDB Atlas, aur cloud credits free mil jayenge.',
    url: 'https://education.github.com/pack',
  },
  {
    id: 'azure-students',
    name: 'Microsoft Azure for Students ($100 Free Cloud Credits)',
    value: '$100 Credit / yr (No Credit Card Required)',
    category: 'AI & Cloud',
    hinglishHowToClaim:
      'College email ID se sign up karo — bina credit/debit card ke $100 free cloud + AI credits milte hain jisse tum Apis, VMs, databases aur AI apps host kar sakte ho.',
    url: 'https://azure.microsoft.com/en-us/free/students/',
  },
  {
    id: 'google-ai-studio',
    name: 'Google AI Studio & Gemini API Free Tier + Firebase Spark',
    value: 'FREE API Quota + Free Hosting & Auth',
    category: 'AI & Cloud',
    hinglishHowToClaim:
      'aistudio.google.com par Google account se free Gemini API key generate karo aur Firebase Spark plan par free Auth + Firestore + Hosting ke saath apna AI SaaS prototype build karo.',
    url: 'https://aistudio.google.com/',
  },
  {
    id: 'jetbrains-edu',
    name: 'JetBrains All Products Pack (IntelliJ, PyCharm Pro, WebStorm)',
    value: 'Worth $289 / yr (FREE for Students)',
    category: 'Dev Tools',
    hinglishHowToClaim:
      'GitHub Student Pack ya college email ke through apply karo. Saare paid JetBrains Pro IDEs free mein activate ho jaate hain — yearly renew hota rehta hai jab tak college mein ho.',
    url: 'https://www.jetbrains.com/community/education/#students',
  },
  {
    id: 'figma-edu',
    name: 'Figma Professional Plan for Education',
    value: 'Worth $15/mo (FREE)',
    category: 'Design & Productivity',
    hinglishHowToClaim:
      'Figma Education page par college details verify karke unlimited files, team libraries aur FigJam Pro features bilkul free unlock kar sakte ho.',
    url: 'https://www.figma.com/education/',
  },
  {
    id: 'notion-edu',
    name: 'Notion Plus Plan (Student Discount / Free)',
    value: 'Free Plus Features with .edu Email',
    category: 'Design & Productivity',
    hinglishHowToClaim:
      'Apne Notion account mein college email link karke Education Plus plan activate karo — unlimited file uploads aur 30-day version history free milta hai.',
    url: 'https://www.notion.so/product/notion-for-education',
  },
];

export const EARN_MONEY_METHODS: EarnMoneyMethod[] = [
  {
    id: 'ai-automation-gigs',
    title: 'AI Workflow & Telegram/WhatsApp Bot Setup for Businesses',
    potential: '₹15,000 – ₹60,000 / client',
    difficulty: 'Beginner',
    timeToFirstIncome: '2–3 Weeks',
    hinglishPlaybook:
      'Local coaching centers, clinics, real-estate agents aur YouTubers ko automated lead-capture Telegram/WhatsApp bots, invoice extractors, ya AI customer-support widgets chahiye hote hain. Ek working demo banao aur LinkedIn/local outreach se ₹15k setup + monthly maintenance charge karo.',
    steps: [
      'Ek niche chuno (e.g. Coaching Institute Lead Bot ya Resume/Invoice Automator).',
      'Free Gemini API + Node/Python/Vercel se 1 live working demo host karo.',
      '20 local businesses ya founders ko short Loom video demo bhejkar pitch karo.',
    ],
    platformUrl: 'https://www.upwork.com/',
    platformLabel: 'Upwork / LinkedIn Outreach',
  },
  {
    id: 'micro-saas',
    title: 'Micro-SaaS & Paid Chrome Extensions (Recurring MRR)',
    potential: '$9 – $29/mo per user (Scalable)',
    difficulty: 'Intermediate',
    timeToFirstIncome: '3–6 Weeks',
    hinglishPlaybook:
      'Bada startup nahi, sirf ek chhoti daily problem solve karo (jaise LinkedIn job tracker, student PDF summarizer, ya Shopify/freelancer invoice tool). Free tier + ₹299/$9 Pro plan Razorpay/Gumroad/Stripe par launch karke Product Hunt & Reddit par share karo.',
    steps: [
      'Hacker News / Reddit par logo ki repeated complaints dhundo.',
      'Weekend mein single-feature MVP build karo (React + Firebase/Vercel).',
      'Gumroad ya Razorpay Payment Link lagakar pehle 10 paying users lao.',
    ],
    platformUrl: 'https://www.producthunt.com/',
    platformLabel: 'Launch on Product Hunt',
  },
  {
    id: 'oss-bounties',
    title: 'Paid Open-Source Bounties & Bug Bounties',
    potential: '$50 – $1,500+ per PR / Bug',
    difficulty: 'Intermediate',
    timeToFirstIncome: '1–4 Weeks',
    hinglishPlaybook:
      'Algora.io aur GitHub Bounties par startups apne issues fix karne ke liye $50–$500 cash reward dete hain. Agar security/testing pasand hai toh HackerOne/Bugcrowd par valid bugs report karke bhi earn kar sakte ho.',
    steps: [
      'Algora.io par TypeScript / Python / React bounty issues filter karo.',
      'Comment karke issue claim karo aur clean tested PR submit karo.',
      'PR merge hote hi seedha payout receive karo + portfolio strong banao.',
    ],
    platformUrl: 'https://algora.io/bounties',
    platformLabel: 'Explore Algora Bounties',
  },
  {
    id: 'hackathons-prizes',
    title: 'Tech Hackathons & AI Building Contests',
    potential: '₹25,000 – ₹5,00,000 prize pools',
    difficulty: 'Beginner',
    timeToFirstIncome: '1–2 Weeks',
    hinglishPlaybook:
      'Devfolio, Unstop aur DoraHacks par har weekend online/offline AI & Web3 hackathons chalte hain. 2–3 doston ki team banakar clean UI + live working prototype submit karo — prize money ke saath internship offers bhi milte hain.',
    steps: [
      'Unstop aur Devfolio par upcoming weekend AI hackathons register karo.',
      'Re-usable React + Tailwind + Gemini starter kit ready rakho.',
      '2-minute crisp demo video aur live deployed URL submit karo.',
    ],
    platformUrl: 'https://devfolio.co/hackathons',
    platformLabel: 'Devfolio Hackathons',
  },
  {
    id: 'digital-templates',
    title: 'Sell Code Starter Kits, Notion Systems & Study Packs',
    potential: '₹5,000 – ₹40,000 / month passive',
    difficulty: 'Beginner',
    timeToFirstIncome: '1–2 Weeks',
    hinglishPlaybook:
      'Jo cheezein tum khud bana rahe ho (jaise Winter Arc tracker, Placement DSA Notion tracker, React SaaS boilerplate, ya semester lab/interview prep sheets), unhe polish karke Gumroad / Topmate par ₹199–₹999 mein sell karo.',
    steps: [
      'Ek high-demand student/dev template ya starter kit package karo.',
      'Demo screenshots + short reel/LinkedIn post banakar value dikhao.',
      'Gumroad ya Topmate par instant download link setup karo.',
    ],
    platformUrl: 'https://gumroad.com/',
    platformLabel: 'Sell on Gumroad',
  },
];

function cleanHeadlineCore(title: string): string {
  // Remove trailing " - Publisher Name" added by Google News RSS
  return title.replace(/\s+[-|]\s+[^-|]{2,45}$/, '').trim() || title.trim();
}

function cleanSnippetText(snippet?: string, coreTitle?: string): string {
  if (!snippet) return '';
  const cleaned = snippet
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  // Skip snippets that just repeat the headline or say "Points: ..." boilerplate
  if (coreTitle && cleaned.toLowerCase().startsWith(coreTitle.toLowerCase().slice(0, 28))) {
    return '';
  }
  if (/^Points:\s*\d+\s*\|\s*Comments:/i.test(cleaned)) {
    return '';
  }
  return cleaned.length > 150 ? `${cleaned.slice(0, 147)}...` : cleaned;
}

export function buildHinglishNewsTakeaway(
  title: string,
  category: 'IT & Tech' | 'Scholarship' | 'Career & Earn',
  sourceLabel: string,
  snippet?: string
): string {
  const coreTitle = cleanHeadlineCore(title);
  const extraDetail = cleanSnippetText(snippet, coreTitle);
  const lower = coreTitle.toLowerCase();

  if (category === 'Scholarship') {
    return `Is news ka matlab hai ki students ke liye '${coreTitle}' se judi nayi scholarship ya fellowship update aayi hai. Link kholkar apni eligibility, required documents aur last date turant check kar lo.`;
  }

  if (/(acquires|acquired|buys|bought|merger|merge|takes over|deal)/.test(lower)) {
    return `Simple words mein: '${coreTitle}' — yaani ek badi company ne doosre tech startup ya team ko kharid kar apne saath mila liya hai. Isse pata chalta hai ki market mein is technology ki demand kitni fast badh rahi hai.`;
  }

  if (/(shuts down|shut down|closing|layoff|layoffs|job cuts|cuts jobs|fires|fired)/.test(lower)) {
    return `Simple words mein: '${coreTitle}' — market mein fast changes aur AI competition ki wajah se companies apni teams ya products restructure kar rahi hain. Isliye updated coding aur AI skills rakhna bahut zaroori hai.`;
  }

  if (/(raises|raised|funding|backing|backed|invests|investment|billion|million|ipo|valuation)/.test(lower)) {
    return `Simple words mein: '${coreTitle}' — is tech field mein investors bada paisa laga rahe hain. Jahan funding aati hai, wahan naye tools, internships aur jobs bhi tezi se badhti hain.`;
  }

  if (/(launches|launched|releases|released|introduces|unveils|announces|rolls out|open-sources|open source)/.test(lower)) {
    return `Simple words mein: Ek naya tech tool ya feature launch hua hai — '${coreTitle}'.${extraDetail ? ` Detail: ${extraDetail}` : ''} Isko try karne se tumhare projects aur resume dono strong honge.`;
  }

  if (/(breach|hack|hacked|vulnerability|flaw|outage|down|scam|security|warning)/.test(lower)) {
    return `Simple words mein: '${coreTitle}' — ye ek security ya system alert hai. Apne accounts, API keys aur code projects mein security checks update rakhna zaroori hai.`;
  }

  if (/(hiring|jobs|intern|internship|salary|placement|career|skills|developer)/.test(lower)) {
    return `Simple words mein: '${coreTitle}' — ye seedha tech jobs aur skills trend se judi khabar hai.${extraDetail ? ` ${extraDetail}` : ''} Iske hisab se apni skills aur portfolio align rakho.`;
  }

  if (/(how to|why |guide|vs |tutorial|trending github|built|making)/.test(lower)) {
    return `Easy explanation: Ye post '${coreTitle}' ko detail mein samjhati hai.${extraDetail ? ` (${extraDetail})` : ''} Isko padhne se tumhara practical coding aur real-world engineering concept clear hoga.`;
  }

  return `Easy explanation: '${coreTitle}' — ${
    extraDetail || `${sourceLabel} ki ye taaza khabar batati hai ki IT aur AI industry abhi kis naye trend ki taraf badh rahi hai.`
  }`;
}
