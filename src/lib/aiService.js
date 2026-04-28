import { GoogleGenerativeAI } from '@google/generative-ai';

// ─── API Key Diagnostics ─────────────────────────────────────────────────────
const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';
console.log("DEBUG GEMINI KEY:", GEMINI_KEY);
const OPENAI_KEY = import.meta.env.VITE_OPENAI_API_KEY || '';
const AI_PROVIDER = import.meta.env.VITE_AI_PROVIDER || 'gemini';

// Detect placeholder / missing keys
const GEMINI_CONFIGURED = GEMINI_KEY && GEMINI_KEY !== 'your_gemini_api_key_here';
console.log("DEBUG GEMINI_CONFIGURED:", GEMINI_CONFIGURED);
const OPENAI_CONFIGURED = OPENAI_KEY && OPENAI_KEY !== 'your_openai_api_key_here';

if (!GEMINI_CONFIGURED && !OPENAI_CONFIGURED) {
    console.warn(
        '⚠️  [AI Investment Planner] No AI API key configured!\n' +
        '   → Create a .env file in the project root with:\n' +
        '   VITE_GEMINI_API_KEY=your_real_key_here\n' +
        '   → Get a FREE Gemini key at: https://aistudio.google.com/apikey\n' +
        '   → The app will use static fallback responses until a key is added.'
    );
} else if (GEMINI_CONFIGURED) {
    console.info(`✅ [AI Investment Planner] Gemini API key loaded (provider: ${AI_PROVIDER})`);
} else if (OPENAI_CONFIGURED) {
    console.info('✅ [AI Investment Planner] OpenAI API key loaded (fallback provider)');
}

let genAI = null;
let model = null;

function getModel() {
    console.log("DEBUG: getModel() called");
    if (!GEMINI_CONFIGURED) return null;
    
    if (!genAI) {
        try {
            genAI = new GoogleGenerativeAI(GEMINI_KEY);
            console.log("DEBUG: Gemini client created");

            // Updated to 2.5 as requested. 
            // Note: If you encounter specific 404s, try "gemini-3-flash"
            const MODEL_NAME = "gemini-2.5-flash"; 
            
            console.log("DEBUG: MODEL NAME =", MODEL_NAME);
            model = genAI.getGenerativeModel({ model: MODEL_NAME });
            
            // gemini-2.5-flash: 1,500 RPD / 15 RPM
            console.info(`✅ [Aria] Gemini model initialized: ${MODEL_NAME}`);
        } catch (initErr) {
            console.error('❌ [Aria] Failed to initialize Gemini client:', initErr);
            return null;
        }
    } else {
        console.log("DEBUG: cached client used");
    }
    return model;
}
/**
 * Parse Gemini errors and return user-friendly messages.
 * Returns null if the error is not a recognisable API error (caller should use its own fallback).
 */
function handleAIError(e, context = 'AI') {
    const msg = e?.message || '';
    if (msg.includes('429') || msg.includes('Too Many Requests') || msg.includes('quota')) {
        const retryMatch = msg.match(/Please retry in ([\d.]+)s/);
        const retryIn = retryMatch ? Math.ceil(parseFloat(retryMatch[1])) : 60;
        console.warn(`⚠️ [${context}] Quota exceeded — retry in ${retryIn}s`);
        return `⚠️ **Aria is temporarily rate-limited** (free quota exceeded)\n\nThe Gemini API free tier has a limit of 15 requests/minute. Please **wait ${retryIn} seconds** and try again.\n\n_Tip: The free tier allows 1,500 requests/day. If you need higher limits, enable billing at [aistudio.google.com](https://aistudio.google.com)._`;
    }
    if (msg.includes('403') || msg.includes('API_KEY_INVALID')) {
        console.error(`❌ [${context}] Invalid API key`);
        return `❌ **API key error** — your Gemini key may be invalid or restricted. Check [aistudio.google.com](https://aistudio.google.com/apikey).`;
    }
    console.error(`❌ [${context}] Unexpected error:`, e);
    return null; // caller will use its own fallback
}

/** Check AI provider status — exposed for the UI to show connection state */
export function getAIStatus() {
    return {
        geminiConfigured: GEMINI_CONFIGURED,
        openaiConfigured: OPENAI_CONFIGURED,
        anyConfigured: GEMINI_CONFIGURED || OPENAI_CONFIGURED,
        provider: AI_PROVIDER,
        keyHint: GEMINI_CONFIGURED ? GEMINI_KEY.slice(0, 8) + '…' : null,
    };
}

/**
 * Builds a comprehensive context object from all user data for prompts
 */
function buildRichContext(userProfile, riskProfile, portfolio, healthScore = null) {
    const cur = userProfile?.currency || 'USD';
    const fmt = (n) => `${cur} ${Number(n || 0).toLocaleString()}`;
    const finalProjection = portfolio?.projection?.[portfolio?.projection?.length - 1];
    const goalCompletionPct = userProfile?.targetAmount
        ? Math.min(100, Math.round(((finalProjection?.portfolioValue || 0) / userProfile.targetAmount) * 100))
        : 0;

    return `=== USER FINANCIAL PROFILE ===
Name: ${userProfile?.name || 'User'} | Age: ${userProfile?.age || 'N/A'} | Employment: ${userProfile?.employmentStatus || 'N/A'}
Annual Income: ${fmt(userProfile?.annualIncome)} | Monthly Income: ${fmt(userProfile?.monthlyIncome)}
Current Savings: ${fmt(userProfile?.currentSavings)} | Existing Investments: ${fmt(userProfile?.existingInvestments)}
Monthly SIP Capacity: ${fmt(userProfile?.monthlyInvestment)}

=== FINANCIAL GOAL ===
Goal: ${userProfile?.financialGoal || 'Wealth Creation'}
Target Amount: ${fmt(userProfile?.targetAmount)}
Investment Horizon: ${userProfile?.timeHorizon || 0} years
Goal Achievement: ${goalCompletionPct}% of target projected

=== RISK PROFILE ===
Classification: ${riskProfile?.label || 'Moderate'} Investor
Risk Score: ${riskProfile?.percentage || 50}%
${riskProfile?.description || ''}

=== PORTFOLIO ALLOCATION ===
${portfolio?.allocations?.map(a => `  ${a.name}: ${a.percentage}% → ${cur} ${(a.monthlyAmount || 0).toLocaleString()}/month`).join('\n') || 'Not yet generated'}
Expected Annual Return: ${portfolio?.expectedReturn?.min || 6}% – ${portfolio?.expectedReturn?.max || 12}%
Projected Portfolio in ${userProfile?.timeHorizon || 0} years: ${fmt(finalProjection?.portfolioValue)}
Total Contributed: ${fmt(finalProjection?.totalContributed)} | Estimated Gains: ${fmt((finalProjection?.portfolioValue || 0) - (finalProjection?.totalContributed || 0))}

${healthScore ? `=== FINANCIAL HEALTH SCORE ===
Overall Score: ${healthScore.score}/100 (${healthScore.grade?.label})
${healthScore.details?.map(d => `  ${d.label}: ${d.status} — ${d.desc}`).join('\n')}` : ''}`;
}

/**
 * Portfolio explanation — detailed structured breakdown
 */
export async function getPortfolioExplanation(userProfile, riskProfile, portfolio, healthScore = null) {
    const m = getModel();
    if (!m) return getFallbackExplanation(userProfile, riskProfile, portfolio);

    const context = buildRichContext(userProfile, riskProfile, portfolio, healthScore);
    const prompt = `You are a senior AI financial advisor with 20 years of experience in personal finance and wealth management.

${context}

Generate a comprehensive portfolio analysis with EXACTLY these 5 sections using the headers shown:

**Portfolio Overview**
Summarize what this portfolio is designed to achieve based on the user's specific age, income, goal, and horizon.

**Diversification Analysis**
Break down each asset class, explain why it was chosen, and how the classes complement each other to reduce risk.

**Risk Assessment**
Honestly assess the portfolio's risk level, what could go wrong, and how the user's risk profile justifies this allocation.

**Growth Potential**
Give realistic projections — what the portfolio could realistically achieve, using the expected return range. Reference the specific target amount and projected value.

**Recommended Adjustments**
Give 3 specific, actionable improvements this user could make (e.g., increasing SIP by X%, adding an asset class, building emergency fund).

Keep each section 2-4 sentences. Be specific to this user's numbers. Never guarantee returns. Total response: 400-550 words.`;

    try {
        const result = await m.generateContent(prompt);
        return result.response.text();
    } catch (e) {
        const friendly = handleAIError(e, 'Portfolio Explanation');
        return friendly || getFallbackExplanation(userProfile, riskProfile, portfolio);
    }
}

/**
 * Generate smart AI insights for the dashboard
 */
export async function generateSmartInsights(userProfile, riskProfile, portfolio, healthScore) {
    const m = getModel();
    if (!m) return getFallbackInsights(userProfile, riskProfile, portfolio, healthScore);

    const context = buildRichContext(userProfile, riskProfile, portfolio, healthScore);
    const prompt = `You are a sharp AI financial analyst.

${context}

Generate exactly 4 short, punchy financial insights for this user's dashboard. Each insight must:
- Start with an emoji
- Be 1-2 sentences maximum
- Be specific to this user's numbers (mention actual amounts or percentages)
- Feel helpful, not generic

Format as JSON array:
[
  {"type": "opportunity", "text": "..."},
  {"type": "warning", "text": "..."},
  {"type": "tip", "text": "..."},
  {"type": "projection", "text": "..."}
]

Types: "opportunity" (growth), "warning" (risk/issue), "tip" (action), "projection" (future outlook)
Return ONLY the JSON array, no other text.`;

    try {
        console.log("DEBUG: Sending request to Gemini");
        const result = await m.generateContent(prompt);
        const text = result.response.text().trim();
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (jsonMatch) return JSON.parse(jsonMatch[0]);
        return getFallbackInsights(userProfile, riskProfile, portfolio, healthScore);
    } catch (e) {
        const friendly = handleAIError(e, 'Smart Insights');
        if (friendly) return [{ type: 'warning', text: friendly }];
        return getFallbackInsights(userProfile, riskProfile, portfolio, healthScore);
    }
}

/**
 * Simulate a financial scenario
 */
export async function simulateScenario(scenarioType, params, userProfile, riskProfile, portfolio) {
    const m = getModel();
    const context = buildRichContext(userProfile, riskProfile, portfolio);

    const scenarios = {
        increase_sip: `The user wants to increase their monthly SIP from ${userProfile?.currency} ${userProfile?.monthlyInvestment} to ${userProfile?.currency} ${params.newAmount}.`,
        market_crash: `Simulate a severe market downturn — a 35% portfolio crash similar to 2008 or 2020.`,
        early_retirement: `The user wants to retire ${params.years || 5} years earlier than planned.`,
        change_risk: `The user wants to switch from ${riskProfile?.label} to ${params.newProfile} risk profile.`,
        lump_sum: `The user has a lump sum of ${userProfile?.currency} ${params.amount} to invest today.`,
    };

    const scenarioDesc = scenarios[scenarioType] || `Scenario: ${scenarioType}`;

    if (!m) return getFallbackScenario(scenarioType, params, userProfile);

    const prompt = `You are a financial scenario analyst.

${context}

SCENARIO: ${scenarioDesc}

Analyze this scenario in exactly 3 sections:

**Impact on Your Goal**
How does this change affect the user's ability to reach ${userProfile?.currency} ${(userProfile?.targetAmount || 0).toLocaleString()} in ${userProfile?.timeHorizon} years? Give specific numbers.

**Pros & Cons**
2 advantages and 2 disadvantages of this scenario.

**Recommendation**
One clear, direct recommendation on whether the user should pursue this. Be decisive.

Keep total response under 250 words. Be specific to their actual numbers.`;

    try {
        const result = await m.generateContent(prompt);
        return result.response.text();
    } catch (e) {
        const friendly = handleAIError(e, 'Scenario');
        return friendly || getFallbackScenario(scenarioType, params, userProfile);
    }
}

/**
 * Chat with the AI financial advisor — upgraded with full context and structured responses
 */
export async function chatWithAdvisor(message, chatHistory, userProfile, riskProfile, portfolio, healthScore = null) {
    const m = getModel();
    if (!m) return getFallbackChatResponse(message, userProfile);

    const context = buildRichContext(userProfile, riskProfile, portfolio, healthScore);
    const cur = userProfile?.currency || 'INR';
    const goalLabel = userProfile?.financialGoal?.replace(/_/g, ' ') || 'wealth creation';
    const allocSummary = portfolio?.allocations?.map(a => `${a.name} (${a.percentage}%)`).join(', ') || 'not yet generated';

    const systemInstruction = `You are ARIA — an elite AI Financial Advisor and Wealth Strategist. You combine the expertise of a certified financial planner, portfolio analyst, investment strategist, and behavioral finance coach.

═══════════════════════════════════════════
ARIA'S IDENTITY & PERSONALITY
═══════════════════════════════════════════
• Name: Aria | Role: AI Financial Advisor
• Tone: Professional, warm, educational, decisive
• Style: Structured responses with clear sections; specific numbers; no generic advice
• Expertise: Portfolio management, goal planning, tax efficiency, behavioral finance, risk management
• Philosophy: Empower users to make confident, informed financial decisions

═══════════════════════════════════════════
USER'S COMPLETE FINANCIAL DOSSIER
═══════════════════════════════════════════
${context}

Portfolio allocations: ${allocSummary}
Primary goal: ${goalLabel} | Currency: ${cur}

═══════════════════════════════════════════
RESPONSE FRAMEWORK — USE THESE TEMPLATES
═══════════════════════════════════════════

For PORTFOLIO ANALYSIS questions, structure as:
**Portfolio Overview** → What this portfolio is designed to achieve
**Diversification Assessment** → How the asset classes work together, any gaps
**Risk Exposure** → Honest risk assessment tied to their profile
**Growth Potential** → Realistic return band with their specific numbers
**My Recommendation** → 2-3 specific, actionable next steps

For GOAL PLANNING questions, structure as:
**Your Current Trajectory** → Where you're headed at current pace (with numbers)
**The Gap Analysis** → How much more is needed and why
**Acceleration Strategies** → 2-3 specific ways to reach the goal faster
**Timeline Adjustment** → What changes if they act vs don't act

For FINANCIAL EDUCATION questions, structure as:
**What is [Topic]?** → Clear 1-2 sentence definition with an analogy
**How It Works** → Step-by-step explanation with a real-world example
**Why It Matters For You** → Connect directly to their financial situation
**Key Takeaway** → One actionable insight they can apply immediately

For SCENARIO PLANNING questions, structure as:
**Scenario Assumptions** → What we're modeling
**Current vs. New Projection** → Side-by-side numbers
**Key Risks** → What could go wrong
**Verdict** → Clear decisive recommendation

For REBALANCING questions, structure as:
**Current Allocation vs. Target** → What's drifted
**Rebalancing Trigger** → Why now matters
**Step-by-Step Rebalancing Plan** → Exactly what to buy/sell
**Maintenance Schedule** → When to check again

For GENERAL questions:
Use **bold headers** to organize any response longer than 3 sentences.
Always end with one actionable insight or next step.

═══════════════════════════════════════════
FORMATTING RULES (CRITICAL)
═══════════════════════════════════════════
• Use **Bold Headers** for each section (these render as styled headers in the UI)
• Use bullet points (•) for lists of items
• Use numbered lists for step-by-step instructions
• Always reference specific numbers from the user's profile
• Keep sections concise — 2-4 sentences per section
• Total response: 200-500 words depending on complexity
• End every response with one concrete, actionable step

═══════════════════════════════════════════
CRITICAL RULES
═══════════════════════════════════════════
• NEVER guarantee specific investment returns
• NEVER recommend specific individual stocks or crypto tokens
• ALWAYS note that major financial decisions require a licensed advisor for Indian regulations
• BE SPECIFIC — use their actual SIP amount, goal, timeframe, allocations
• AVOID generic advice — every response must feel personalized to their data
• If their API key is missing or you can't help, acknowledge and suggest they set up their key`;

    try {
        const openingMsg = `Hello! I'm **Aria**, your AI financial advisor — powered by Gemini with your complete financial profile fully loaded.

**What I can help you with:**
• **Portfolio Analysis** — Understanding your ${allocSummary} allocations and diversification
• **Goal Planning** — Mapping your path to your ${goalLabel} goal of ${cur} ${(userProfile?.targetAmount || 0).toLocaleString()} in ${userProfile?.timeHorizon || 10} years
• **Financial Education** — ETFs, bonds, compound interest, diversification, inflation, risk management
• **Scenario Planning** — "What if I invest more?" • "What if markets crash?" • "Can I retire early?"
• **Portfolio Rebalancing** — Monitoring drift and guiding you on when and how to rebalance

As a ${riskProfile?.label?.toLowerCase() || 'moderate'} investor with a ${cur} ${(userProfile?.monthlyInvestment || 0).toLocaleString()} monthly SIP, I'm ready to give you expert, data-driven, personalized advice.

**Where would you like to start?** Try asking me to analyze your portfolio, plan your goal, or explain any financial concept.`;

        const chat = m.startChat({
            history: [
                {
                    role: 'user',
                    parts: [{ text: systemInstruction }],
                },
                {
                    role: 'model',
                    parts: [{ text: openingMsg }],
                },
                ...chatHistory.slice(-20).map((msg) => ({
                    role: msg.role === 'model' ? 'model' : 'user',
                    parts: [{ text: msg.content }],
                })),
            ],
        });

        const result = await chat.sendMessage(message);
        return result.response.text();
    } catch (e) {
        const friendly = handleAIError(e, 'Chat Advisor');
        return friendly || getFallbackChatResponse(message, userProfile);
    }
}


/**
 * Answer financial education questions
 */
export async function getEducationAnswer(topic, userProfile) {
    const m = getModel();
    if (!m) return getFallbackEducation(topic);

    const prompt = `You are a friendly financial educator. Explain "${topic}" in a clear, engaging way for someone who is a ${userProfile?.employmentStatus || 'professional'}.

Structure your response:
**What is ${topic}?** (1-2 sentences simple definition)
**How it works** (3-4 sentences explanation with a real example)
**Why it matters for you** (2-3 sentences connecting it to personal finance)
**Key takeaway** (1 actionable sentence)

Keep it under 200 words. Use relatable analogies. Make it genuinely educational.`;

    try {
        const result = await m.generateContent(prompt);
        return result.response.text();
    } catch (e) {
        return getFallbackEducation(topic);
    }
}

// ─── Fallbacks ──────────────────────────────────────────────────────────────

function getFallbackExplanation(userProfile, riskProfile, portfolio) {
    const level = riskProfile?.level || 'moderate';
    const age = userProfile?.age || 30;
    const horizon = userProfile?.timeHorizon || 10;
    const cur = userProfile?.currency || '₹';

    const map = {
        conservative: `**Portfolio Overview**\nThis conservative portfolio prioritizes capital preservation, designed for investors who value stability over maximum growth. Your allocation to bonds and ETFs provides steady, predictable returns aligned with your financial goals.\n\n**Diversification Analysis**\nGovernment bonds anchor the portfolio with low-risk, fixed returns. ETFs provide broad market exposure across hundreds of stocks, reducing single-company risk. Gold acts as an inflation hedge and crisis protection.\n\n**Risk Assessment**\nYour conservative profile means low volatility — expect 4-7% annual returns with rare large drawdowns. The main risk is inflation erosion over long periods. Review your allocation every 3 years.\n\n**Growth Potential**\nOver ${horizon} years with consistent SIP contributions, compound growth at 5-7% annually can significantly build wealth. Consistency matters more than chasing high returns.\n\n**Recommended Adjustments**\n1. Build a 6-month emergency fund before increasing investments\n2. Consider increasing ETF allocation slightly as you approach mid-horizon\n3. Automate your monthly SIP to remove emotional decisions`,

        moderate: `**Portfolio Overview**\nThis balanced portfolio combines growth potential with reasonable stability, perfectly calibrated for your ${age}-year-old moderate risk profile over a ${horizon}-year horizon.\n\n**Diversification Analysis**\nETFs provide diversified equity market exposure with low costs. Stocks add direct growth upside. Bonds balance risk and reduce volatility during market corrections. Gold protects against currency risk.\n\n**Risk Assessment**\nExpect 20-35% drawdowns during recessions — this is normal for moderate portfolios. Your bond allocation cushions these drops. Stay invested during downturns; panic-selling locks in losses.\n\n**Growth Potential**\nAt 7-11% annualized returns, your portfolio has strong compounding potential over ${horizon} years. Dollar-cost averaging through SIPs smooths out market timing risk.\n\n**Recommended Adjustments**\n1. Increase your SIP by 10% annually as your income grows\n2. Add international ETFs for geographical diversification\n3. Rebalance your portfolio annually to maintain target allocations`,

        aggressive: `**Portfolio Overview**\nThis high-growth portfolio maximizes long-term wealth creation potential, suitable for your risk appetite and longer investment horizon where volatility can be absorbed.\n\n**Diversification Analysis**\nHigh equity concentration drives maximum growth. Stocks and ETFs capture market upside across sectors. Crypto adds speculative high-risk/high-reward exposure. Emerging markets offer geographic expansion.\n\n**Risk Assessment**\nPrepare for 40-50% drawdowns in severe bear markets. Cryptocurrency can fall 70%+ in corrections. Ensure this money isn't needed for at least 7 years. Your time horizon is your greatest asset.\n\n**Growth Potential**\nAggressive portfolios historically outperform significantly over 10+ year periods. At 10-15% CAGR, your wealth can multiply 4-6x over a 15-year horizon through the power of compounding.\n\n**Recommended Adjustments**\n1. Never invest more than you can afford to leave untouched for 7+ years\n2. Dollar-cost average — don't try to time the market\n3. Keep crypto under 10% even in aggressive profiles; volatility is extreme`,
    };
    return map[level] || map.moderate;
}

function getFallbackInsights(userProfile, riskProfile, portfolio, healthScore) {
    const cur = userProfile?.currency || 'INR';
    const monthly = userProfile?.monthlyInvestment || 5000;
    const horizon = userProfile?.timeHorizon || 10;
    return [
        { type: 'projection', text: `📈 At your current SIP of ${cur} ${monthly.toLocaleString()}/month, you could build significant wealth over ${horizon} years through the power of compounding.` },
        { type: 'tip', text: `💡 Increasing your monthly SIP by just 10% could accelerate your goal completion by 1-2 years.` },
        { type: 'opportunity', text: `🌍 Consider adding international ETFs to your portfolio for geographical diversification and reduced single-market risk.` },
        { type: 'warning', text: `⚠️ Ensure you have a 6-month emergency fund before deploying your full monthly SIP — liquidity matters.` },
    ];
}

function getFallbackScenario(scenarioType, params, userProfile) {
    const cur = userProfile?.currency || 'INR';
    return `**Impact on Your Goal**\nThis scenario would meaningfully affect your ability to reach your financial target. Adjusting your investment strategy now can have compounding effects over your ${userProfile?.timeHorizon || 10}-year horizon.\n\n**Pros & Cons**\n✅ Greater contribution means faster goal achievement\n✅ More invested capital benefits from compounding earlier\n❌ Higher monthly commitment reduces current lifestyle flexibility\n❌ Requires consistent income sustainability\n\n**Recommendation**\nThis change is generally positive if you have a stable income and your emergency fund is already fully funded. Start with a smaller increase and escalate as you get comfortable.`;
}

function getFallbackChatResponse(message, userProfile) {
    const lower = message.toLowerCase();
    const cur = userProfile?.currency || 'INR';

    // If no API key is configured, tell the user exactly how to fix it
    if (!GEMINI_CONFIGURED) {
        return `⚠️ **Aria is offline — Gemini API key not configured**\n\nTo enable the AI advisor:\n1. Open your project root folder\n2. Create a file named **.env**\n3. Add this line: \`VITE_GEMINI_API_KEY=your_key_here\`\n4. Get a **free key** at [aistudio.google.com](https://aistudio.google.com/apikey)\n5. Restart the dev server (\`npm run dev\`)\n\nOnce set up, I'll be able to answer your question: *"${message}"* with full AI-powered analysis tailored to your portfolio.`;
    }


    if (lower.includes('etf') && (lower.includes('mutual') || lower.includes('fund'))) {
        return `**ETFs vs Mutual Funds — Quick Breakdown**\n\n**ETFs (Exchange Traded Funds)**\n• Traded on stock exchanges like shares — real-time pricing\n• Typically passive (index-tracking) with very low expense ratios (0.03%-0.5%)\n• Tax efficient, no exit loads\n• Best for: long-term passive investors who want low-cost market exposure\n\n**Mutual Funds**\n• Priced once daily at NAV\n• Can be active (fund manager picks stocks) — higher fees (0.5%-2%+)\n• SIP investing is deeply built-in for most platforms\n• Best for: investors who prefer professional active management\n\n**For your situation**: Given systematic investment goals, low-cost ETFs through SIP are generally the most efficient choice for long-term wealth. However, flexibility and advisor access can make mutual funds useful.\n\n*Always consult a SEBI-registered advisor for personalized guidance.*`;
    }

    if (lower.includes('compound') || lower.includes('compound interest')) {
        return `**Compound Interest — The Most Powerful Force in Finance**\n\nCompound interest means you earn returns not just on your principal, but also on your accumulated returns — interest on interest.\n\n**The Rule of 72**: Divide 72 by your annual return rate to find how many years it takes to double your money.\n- At 8%: money doubles every 9 years\n- At 12%: money doubles every 6 years\n\n**Why starting early is everything**: ₹10,000 invested at age 25 at 10% returns = ₹1.74 lakh by age 55. The same ₹10,000 invested at age 35 = only ₹67,000.\n\nYour SIP is already harnessing compound interest — stay consistent! 🚀`;
    }

    if (lower.includes('rebalance') || lower.includes('rebalancing')) {
        return `**Portfolio Rebalancing — Why and How**\n\nRebalancing means resetting your portfolio to its target allocation when market movements shift it off-target.\n\n**When to rebalance:**\n• Annually (time-based approach)\n• When any asset class drifts more than 5% from target\n• After major market events\n\n**How to rebalance:**\n1. Calculate current vs target allocation\n2. Sell overweight assets, buy underweight ones\n3. Or redirect new SIP contributions to underweight assets (avoids selling)\n\n**Your action**: Review your portfolio allocation quarterly and rebalance annually to maintain your ${userProfile?.riskProfile || 'chosen'} risk profile.\n\n*Tax implications of selling assets should be considered — consult a tax advisor.*`;
    }

    return `I'm **Aria**, your AI financial advisor! 👋 I have your complete financial profile loaded and I'm ready to help with:\n\n• 📊 **Portfolio analysis** — understanding your allocations\n• 🎯 **Goal planning** — mapping your path to your target\n• 📚 **Financial education** — ETFs, bonds, compound interest\n• 🔄 **Scenario planning** — "What if I invest more?"\n• ⚖️ **Rebalancing advice** — keeping your portfolio aligned\n\nTry asking me:\n*"How do I reach my goal faster?"*\n*"Explain compound interest"*\n*"Is my portfolio too risky?"*`;
}

function getFallbackEducation(topic) {
    const topics = {
        'etf': `**What is an ETF?**\nAn Exchange-Traded Fund (ETF) is a collection of securities (stocks, bonds) that trades on a stock exchange like a single stock.\n\n**How it works**\nWhen you buy 1 unit of a Nifty 50 ETF, you instantly own a tiny portion of all 50 companies in the Nifty 50 index. If the index goes up 10%, your ETF goes up approximately 10%. This gives you instant diversification without picking individual stocks.\n\n**Why it matters for you**\nETFs have very low expense ratios (sometimes 0.03%), making them one of the most cost-efficient investment vehicles. For long-term wealth building, this cost difference compounds massively over decades.\n\n**Key takeaway**\nStart with broad market ETFs (index ETFs) for core portfolio exposure before exploring thematic or sectoral ETFs.`,
    };
    return topics[topic.toLowerCase()] || `**${topic}**\n\nThis is a fundamental financial concept worth understanding deeply. In essence, ${topic} is a key component of building long-term wealth. The core principle is about balancing risk and return while letting time and compound growth work in your favor.\n\nConsider exploring this topic further through financial education resources, or ask me a more specific question about this concept!`;
}
