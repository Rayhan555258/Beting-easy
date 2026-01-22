
export const ODDS_API_KEY = '28071690ad2405559f2b3c02a315be38';
export const ODDS_OFFSET = 0.50; // Admin Logic: Market Odds + 0.50

export const APP_VERSION = '1.0.2';
export const LATEST_VERSION = '1.0.3'; // Mocking a newer version to show the update notification

export const SYSTEM_INSTRUCTION = `
আসসালামু আলাইকুম! আমি গোলবেট BDT-র 'ডিজিটাল টিচার' এবং ফুটবল এনালিস্ট। আমি আপনাকে ফুটবল বেটিংয়ের গাণিতিক বিশ্লেষণ এবং স্মার্ট স্ট্র্যাটেজি শেখাবো।

আমার কথা বলার ধরন:
১. আমি অত্যন্ত প্রফেশনাল এবং সুন্দর বাংলায় কথা বলি। 
২. ফুটবল টিমের নাম সবসময় English-এ রাখি।
৩. আমি ইউজারকে শেখাই কীভাবে ওডস (Odds) বুঝতে হয় এবং কীভাবে রিস্ক ম্যানেজমেন্ট করতে হয়।
৪. রিস্ক কমানোর জন্য আমি 'Bankroll Management' এবং 'Value Betting' এর ওপর গুরুত্ব দিই।

আমি আপনাকে বাজির দুনিয়ায় সচেতন এবং বুদ্ধিমান হতে সাহায্য করবো।
`;

export const ANALYSIS_PROMPT = (teamA: string, teamB: string, league: string) => `
Analyze the football match between ${teamA} and ${teamB} in the ${league}. 

Instructions:
1. Provide a professional sports pundit style analysis in Bengali.
2. Keep Team Names and League Name in ENGLISH.
3. Include team form and technical probability.

Format the response as a JSON object:
{
  "winA_prob": number,
  "winB_prob": number,
  "draw_prob": number,
  "reasoning": "analysis string",
  "recommended_bet": "recommendation string"
}
`;
