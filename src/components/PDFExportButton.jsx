import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, FileText, Loader2 } from 'lucide-react';

/**
 * Generates a beautiful HTML report and triggers a print/save-as-PDF dialog
 */
function generateReportHTML(userProfile, riskProfile, portfolio, healthScore) {
    const cur = userProfile?.currency || 'USD';
    const fmt = (n) => {
        try {
            return new Intl.NumberFormat(undefined, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n || 0);
        } catch {
            return `${cur} ${Number(n || 0).toLocaleString()}`;
        }
    };
    const last = portfolio?.projection?.[portfolio?.projection?.length - 1];
    const goalPct = userProfile?.targetAmount > 0
        ? Math.min(100, Math.round(((last?.portfolioValue || 0) / userProfile.targetAmount) * 100))
        : 0;
    const gains = (last?.portfolioValue || 0) - (last?.totalContributed || 0);

    const allocationRows = (portfolio?.allocations || [])
        .map(a => `
            <tr>
                <td>${a.icon || ''} ${a.name}</td>
                <td style="color:${a.color};font-weight:700">${a.percentage}%</td>
                <td>${fmt(a.monthlyAmount)}/mo</td>
                <td>${a.minReturn}–${a.maxReturn}%</td>
                <td>${a.riskLevel}</td>
            </tr>`).join('');

    const healthRows = (healthScore?.details || [])
        .map(d => `<tr><td>${d.label}</td><td style="color:${['Excellent', 'On Track', 'Long-term'].includes(d.status) ? '#10b981' :
                ['Good', 'Medium-term'].includes(d.status) ? '#6366f1' :
                    ['Fair', 'Partial'].includes(d.status) ? '#f59e0b' : '#ef4444'
            };font-weight:600">${d.status}</td><td>${d.desc}</td></tr>`).join('');

    return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<title>Investment Report — ${userProfile?.name || 'Investor'}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', Arial, sans-serif; background: #fff; color: #1a1a2e; padding: 32px; max-width: 900px; margin: 0 auto; font-size: 13px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; padding-bottom: 20px; border-bottom: 3px solid #6366f1; }
  .brand { font-size: 22px; font-weight: 800; background: linear-gradient(135deg, #6366f1, #f59e0b); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  .meta { text-align: right; color: #666; font-size: 11px; line-height: 1.6; }
  .section-title { font-size: 15px; font-weight: 700; color: #1a1a2e; margin: 24px 0 12px; padding-left: 10px; border-left: 4px solid #6366f1; }
  .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; }
  .stat-card { background: linear-gradient(135deg, #f8f9ff, #eef0ff); border-radius: 12px; padding: 14px; border: 1px solid #e0e0f0; }
  .stat-val  { font-size: 18px; font-weight: 800; color: #6366f1; margin-bottom: 4px; }
  .stat-lbl  { font-size: 10px; color: #888; text-transform: uppercase; letter-spacing: 0.5px; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 16px; }
  th { background: #f0f0ff; padding: 8px 10px; text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; color: #555; }
  td { padding: 8px 10px; border-bottom: 1px solid #f0f0f0; }
  tr:hover td { background: #fafafe; }
  .score-bar-bg { background: #e8e8f8; border-radius: 99px; height: 10px; width: 100%; overflow: hidden; margin-top: 6px; }
  .score-bar { height: 10px; border-radius: 99px; }
  .health-score { font-size: 48px; font-weight: 900; color: ${healthScore?.grade?.color || '#6366f1'}; }
  .badge { display: inline-block; padding: 3px 10px; border-radius: 99px; font-size: 11px; font-weight: 600; margin-right: 6px; margin-bottom: 6px; }
  .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e0e0f0; font-size: 10px; color: #aaa; text-align: center; }
  .progress-bar-bg { background: #e8e8f8; border-radius: 99px; height: 14px; overflow: hidden; margin: 8px 0; }
  .progress-bar { background: linear-gradient(90deg, #6366f1, #f59e0b); height: 14px; border-radius: 99px; }
  @media print {
    body { padding: 16px; }
    .no-print { display: none; }
  }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">AI Investment Planner Pro</div>
      <div style="color:#888;margin-top:4px;font-size:12px">Personalized Portfolio Report</div>
    </div>
    <div class="meta">
      <div><strong>${userProfile?.name || 'Investor'}</strong></div>
      <div>Age: ${userProfile?.age || '—'} | ${userProfile?.employmentStatus || '—'}</div>
      <div>Generated: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
      <div>Risk Profile: <strong style="color:${riskProfile?.color || '#6366f1'}">${riskProfile?.label || 'Moderate'}</strong></div>
    </div>
  </div>

  <div class="stats-grid">
    <div class="stat-card"><div class="stat-val">${fmt(userProfile?.monthlyInvestment)}</div><div class="stat-lbl">Monthly SIP</div></div>
    <div class="stat-card"><div class="stat-val">${fmt(last?.portfolioValue)}</div><div class="stat-lbl">${userProfile?.timeHorizon}yr Projection</div></div>
    <div class="stat-card"><div class="stat-val">${fmt(gains)}</div><div class="stat-lbl">Estimated Gains</div></div>
    <div class="stat-card"><div class="stat-val">${goalPct}%</div><div class="stat-lbl">Goal Progress</div></div>
  </div>

  <div class="section-title">Goal Progress</div>
  <div style="display:flex;justify-content:space-between;font-size:11px;color:#888;margin-bottom:4px">
    <span>Target: <strong>${fmt(userProfile?.targetAmount)}</strong></span>
    <span>Projected: <strong>${fmt(last?.portfolioValue)}</strong></span>
  </div>
  <div class="progress-bar-bg"><div class="progress-bar" style="width:${goalPct}%"></div></div>
  <div style="font-size:11px;color:#666;margin-top:4px">${goalPct}% of ${fmt(userProfile?.targetAmount)} target over ${userProfile?.timeHorizon} years</div>

  <div class="section-title">Portfolio Allocation</div>
  <table>
    <thead><tr><th>Asset</th><th>Allocation</th><th>Monthly</th><th>Return Range</th><th>Risk</th></tr></thead>
    <tbody>${allocationRows}</tbody>
  </table>

  <div class="section-title">Return Expectations</div>
  <div class="stats-grid" style="grid-template-columns:repeat(3,1fr)">
    <div class="stat-card"><div class="stat-val" style="color:#10b981">${portfolio?.expectedReturn?.min || 0}%</div><div class="stat-lbl">Conservative</div></div>
    <div class="stat-card"><div class="stat-val" style="color:#6366f1">${portfolio?.expectedReturn?.avg || 0}%</div><div class="stat-lbl">Expected (avg)</div></div>
    <div class="stat-card"><div class="stat-val" style="color:#f59e0b">${portfolio?.expectedReturn?.max || 0}%</div><div class="stat-lbl">Optimistic</div></div>
  </div>

  ${healthScore ? `
  <div class="section-title">Financial Health Score</div>
  <div style="display:flex;align-items:center;gap:20px;margin-bottom:12px">
    <div class="health-score">${healthScore.score}</div>
    <div>
      <div style="font-size:18px;font-weight:700;color:${healthScore.grade.color}">${healthScore.grade.label}</div>
      <div class="score-bar-bg"><div class="score-bar" style="width:${healthScore.score}%;background:${healthScore.grade.color}"></div></div>
      <div style="font-size:11px;color:#888;margin-top:4px">Out of 100 — based on savings rate, emergency fund, goal alignment, diversification & horizon</div>
    </div>
  </div>
  <table>
    <thead><tr><th>Category</th><th>Status</th><th>Details</th></tr></thead>
    <tbody>${healthRows}</tbody>
  </table>` : ''}

  <div class="footer">
    This report is generated by AI Investment Planner Pro for educational purposes only. It does not constitute financial advice.
    Please consult a SEBI-registered / licensed financial advisor before making major investment decisions.
    Past performance is not indicative of future results. All projections are estimates based on assumed returns.
  </div>
</body>
</html>`;
}

export default function PDFExportButton({ userProfile, riskProfile, portfolio, healthScore }) {
    const [loading, setLoading] = useState(false);

    const handleExport = () => {
        setLoading(true);
        try {
            const html = generateReportHTML(userProfile, riskProfile, portfolio, healthScore);
            const win = window.open('', '_blank');
            win.document.write(html);
            win.document.close();
            setTimeout(() => {
                win.print();
                setLoading(false);
            }, 500);
        } catch {
            setLoading(false);
        }
    };

    return (
        <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleExport}
            disabled={loading || !userProfile}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${userProfile
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-lg hover:shadow-indigo-500/25'
                    : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                }`}
        >
            {loading ? (
                <><Loader2 className="h-4 w-4 animate-spin" />Generating...</>
            ) : (
                <><Download className="h-4 w-4" />Export PDF Report</>
            )}
        </motion.button>
    );
}
