export const currencies = {
  "North America": [
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
    { code: 'MXN', symbol: '$', name: 'Mexican Peso' },
  ],
  "Europe": [
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc' },
    { code: 'SEK', symbol: 'kr', name: 'Swedish Krona' },
  ],
  "Asia": [
    { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
    { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
    { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
    { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
    { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar' },
    { code: 'KRW', symbol: '₩', name: 'South Korean Won' },
  ],
  "South America": [
    { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
    { code: 'ARS', symbol: '$', name: 'Argentine Peso' },
  ],
  "Australia & Oceania": [
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
    { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar' },
  ],
  "Africa": [
    { code: 'ZAR', symbol: 'R', name: 'South African Rand' },
    { code: 'EGP', symbol: 'E£', name: 'Egyptian Pound' },
    { code: 'NGN', symbol: '₦', name: 'Nigerian Naira' },
  ],
};

export const allCurrencies = Object.values(currencies).flat();

export const assetClasses = [
  {
    id: 'etf',
    name: 'ETFs',
    icon: '📊',
    description: 'Diversified exchange-traded funds tracking broad market indices',
    minReturn: 7,
    maxReturn: 10,
    avgReturn: 8.5,
    riskLevel: 'Moderate',
    color: '#6366f1',
  },
  {
    id: 'stocks',
    name: 'Stocks',
    icon: '📈',
    description: 'Individual or blue-chip equity shares for higher growth potential',
    minReturn: 10,
    maxReturn: 14,
    avgReturn: 12,
    riskLevel: 'High',
    color: '#f59e0b',
  },
  {
    id: 'bonds',
    name: 'Government Bonds',
    icon: '🏛️',
    description: 'Stable fixed-income government securities with lower risk',
    minReturn: 4,
    maxReturn: 6,
    avgReturn: 5,
    riskLevel: 'Low',
    color: '#10b981',
  },
  {
    id: 'gold',
    name: 'Gold',
    icon: '🥇',
    description: 'Precious metal acting as inflation hedge and safe haven',
    minReturn: 5,
    maxReturn: 7,
    avgReturn: 6,
    riskLevel: 'Low-Moderate',
    color: '#fbbf24',
  },
  {
    id: 'mutual_funds',
    name: 'Mutual Funds',
    icon: '💼',
    description: 'Professionally managed diversified investment pools',
    minReturn: 6,
    maxReturn: 10,
    avgReturn: 8,
    riskLevel: 'Moderate',
    color: '#8b5cf6',
  },
  {
    id: 'reits',
    name: 'REITs',
    icon: '🏢',
    description: 'Real estate investment trusts for property market exposure',
    minReturn: 6,
    maxReturn: 10,
    avgReturn: 8,
    riskLevel: 'Moderate',
    color: '#ec4899',
  },
  {
    id: 'crypto',
    name: 'Cryptocurrency',
    icon: '₿',
    description: 'Digital assets with high volatility and return potential',
    minReturn: -20,
    maxReturn: 50,
    avgReturn: 15,
    riskLevel: 'Very High',
    color: '#f97316',
  },
  {
    id: 'emerging',
    name: 'Emerging Markets',
    icon: '🌏',
    description: 'High-growth developing economy equities and funds',
    minReturn: 8,
    maxReturn: 15,
    avgReturn: 11,
    riskLevel: 'High',
    color: '#14b8a6',
  },
];

export const portfolioProfiles = {
  conservative: {
    label: 'Conservative',
    description: 'Capital preservation with steady, modest growth',
    color: '#10b981',
    gradient: 'from-emerald-500 to-teal-600',
    expectedReturn: { min: 5, max: 7, avg: 6 },
    allocations: [
      { assetId: 'bonds', percentage: 60 },
      { assetId: 'etf', percentage: 20 },
      { assetId: 'gold', percentage: 15 },
      { assetId: 'mutual_funds', percentage: 5 },
    ],
  },
  moderate: {
    label: 'Moderate',
    description: 'Balanced growth with controlled risk exposure',
    color: '#6366f1',
    gradient: 'from-indigo-500 to-purple-600',
    expectedReturn: { min: 7, max: 10, avg: 8.5 },
    allocations: [
      { assetId: 'etf', percentage: 40 },
      { assetId: 'stocks', percentage: 25 },
      { assetId: 'bonds', percentage: 15 },
      { assetId: 'gold', percentage: 10 },
      { assetId: 'mutual_funds', percentage: 10 },
    ],
  },
  aggressive: {
    label: 'Aggressive',
    description: 'Maximum growth potential with higher volatility',
    color: '#f59e0b',
    gradient: 'from-amber-500 to-orange-600',
    expectedReturn: { min: 10, max: 15, avg: 12 },
    allocations: [
      { assetId: 'stocks', percentage: 50 },
      { assetId: 'etf', percentage: 20 },
      { assetId: 'emerging', percentage: 15 },
      { assetId: 'crypto', percentage: 10 },
      { assetId: 'reits', percentage: 5 },
    ],
  },
};

export const riskQuestions = [
  {
    id: 'q1',
    question: 'How would you react if your portfolio dropped 20% in value suddenly?',
    options: [
      { label: 'Sell everything immediately to stop further losses', score: 0 },
      { label: 'Feel worried but hold and wait for recovery', score: 5 },
      { label: 'Hold and consider buying more at lower prices', score: 10 },
      { label: 'Actively buy more — great opportunity to accumulate', score: 15 },
    ],
  },
  {
    id: 'q2',
    question: 'What is your investment experience level?',
    options: [
      { label: 'None — I am completely new to investing', score: 0 },
      { label: 'Basic — I have some knowledge of stocks/funds', score: 5 },
      { label: 'Intermediate — I have actively invested before', score: 10 },
      { label: 'Advanced — I manage complex portfolios regularly', score: 15 },
    ],
  },
  {
    id: 'q3',
    question: 'How long can you stay invested without needing to withdraw funds?',
    options: [
      { label: 'Less than 1 year', score: 0 },
      { label: '1–3 years', score: 5 },
      { label: '3–7 years', score: 10 },
      { label: '7+ years', score: 15 },
    ],
  },
  {
    id: 'q4',
    question: 'Which investment scenario appeals most to you?',
    options: [
      { label: 'Guaranteed 4% return with no risk', score: 0 },
      { label: 'Likely 7% return with small chance of loss', score: 5 },
      { label: 'Likely 12% return with moderate volatility', score: 10 },
      { label: 'Potential 20%+ return with high volatility', score: 15 },
    ],
  },
  {
    id: 'q5',
    question: 'What is your primary financial goal?',
    options: [
      { label: 'Capital safety — I cannot afford to lose money', score: 0 },
      { label: 'Steady income — regular returns matter most', score: 5 },
      { label: 'Long-term wealth — I want to grow my savings', score: 10 },
      { label: 'Aggressive wealth creation — maximize returns', score: 15 },
    ],
  },
  {
    id: 'q6',
    question: 'How stable is your income source?',
    options: [
      { label: 'Very unstable — freelance / irregular income', score: 0 },
      { label: 'Somewhat stable — contract based', score: 5 },
      { label: 'Stable — salaried with predictable income', score: 10 },
      { label: 'Very stable and growing — strong earning power', score: 15 },
    ],
  },
  {
    id: 'q7',
    question: 'Do you have an emergency fund covering 3–6 months of expenses?',
    options: [
      { label: 'No emergency fund at all', score: 0 },
      { label: 'Partial — covers 1–2 months', score: 5 },
      { label: 'Yes — covers 3–6 months', score: 10 },
      { label: 'Yes — covers 6+ months comfortably', score: 15 },
    ],
  },
];

export const financialGoals = [
  { id: 'retirement', label: 'Retirement Planning', icon: '🏖️' },
  { id: 'house', label: 'Buying a House', icon: '🏠' },
  { id: 'education', label: 'Education Fund', icon: '🎓' },
  { id: 'wealth', label: 'Wealth Creation', icon: '💎' },
  { id: 'passive_income', label: 'Passive Income', icon: '💰' },
  { id: 'emergency', label: 'Emergency Fund', icon: '🛡️' },
];

export const employmentStatuses = [
  'Salaried Employee',
  'Self-Employed / Business Owner',
  'Freelancer / Consultant',
  'Student',
  'Retired',
  'Unemployed / Between Jobs',
];