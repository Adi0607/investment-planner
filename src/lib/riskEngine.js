import { riskQuestions } from '@/data/investmentData';

/**
 * Calculate total risk score from questionnaire answers
 * @param {Object} answers - { questionId: optionIndex }
 * @returns {Object} { score, level, label }
 */
export function calculateRiskScore(answers) {
    let totalScore = 0;
    const maxPossible = riskQuestions.length * 15;

    riskQuestions.forEach((q) => {
        const selectedIndex = answers[q.id];
        if (selectedIndex !== undefined && q.options[selectedIndex]) {
            totalScore += q.options[selectedIndex].score;
        }
    });

    const percentage = (totalScore / maxPossible) * 100;

    let level, label, description, color;
    if (percentage <= 33) {
        level = 'conservative';
        label = 'Conservative';
        description = 'You prefer capital preservation and low-risk, stable investments. Bonds and safe assets are your priority.';
        color = '#10b981';
    } else if (percentage <= 66) {
        level = 'moderate';
        label = 'Moderate';
        description = 'You seek balanced growth with manageable risk. A mix of equities, ETFs, and bonds work for you.';
        color = '#6366f1';
    } else {
        level = 'aggressive';
        label = 'Aggressive';
        description = 'You are comfortable with high volatility in pursuit of maximum long-term returns. Equities & growth assets suit you.';
        color = '#f59e0b';
    }

    return {
        score: totalScore,
        maxScore: maxPossible,
        percentage: Math.round(percentage),
        level,
        label,
        description,
        color,
    };
}
