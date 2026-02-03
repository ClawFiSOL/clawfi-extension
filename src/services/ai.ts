/**
 * ClawFi AI Service
 * Provides AI-powered token analysis and commentary
 */

export interface TokenContext {
  address: string;
  chain: string;
  symbol?: string;
  name?: string;
  priceUsd?: number;
  priceChange24h?: number;
  priceChange1h?: number;
  volume24h?: number;
  liquidity?: number;
  marketCap?: number;
  txns24h?: { buys: number; sells: number };
  holders?: number;
  age?: number; // in hours
  riskScore?: number;
  riskLevel?: string;
  issues?: string[];
  honeypot?: boolean;
  liquidityLocked?: boolean;
  contractVerified?: boolean;
}

export interface AICommentary {
  summary: string;
  sentiment: 'bullish' | 'bearish' | 'neutral' | 'caution';
  keyPoints: string[];
  riskWarning?: string;
  actionHint?: string;
}

const API_BASE = 'https://api.clawfi.ai';

/**
 * Generate AI commentary for a token based on its data
 */
export async function generateTokenCommentary(context: TokenContext): Promise<AICommentary> {
  try {
    // Try to get AI analysis from ClawFi API
    const response = await fetch(`${API_BASE}/ai/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(context),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.success && data.commentary) {
        return data.commentary;
      }
    }
  } catch (error) {
    console.log('[ClawFi AI] API unavailable, using local analysis');
  }

  // Fallback to local analysis
  return generateLocalCommentary(context);
}

/**
 * Local AI-like analysis when API is unavailable
 */
function generateLocalCommentary(context: TokenContext): AICommentary {
  const keyPoints: string[] = [];
  let sentiment: AICommentary['sentiment'] = 'neutral';
  let riskWarning: string | undefined;
  let actionHint: string | undefined;

  // Analyze price action
  if (context.priceChange24h !== undefined) {
    if (context.priceChange24h > 100) {
      keyPoints.push(`Massive pump: +${context.priceChange24h.toFixed(0)}% in 24h`);
      sentiment = 'caution';
      riskWarning = 'Extreme volatility detected. High risk of pullback.';
    } else if (context.priceChange24h > 50) {
      keyPoints.push(`Strong momentum: +${context.priceChange24h.toFixed(0)}% in 24h`);
      sentiment = 'bullish';
    } else if (context.priceChange24h > 10) {
      keyPoints.push(`Positive trend: +${context.priceChange24h.toFixed(1)}% in 24h`);
      sentiment = 'bullish';
    } else if (context.priceChange24h < -30) {
      keyPoints.push(`Heavy selling: ${context.priceChange24h.toFixed(0)}% in 24h`);
      sentiment = 'bearish';
      riskWarning = 'Significant downward pressure. Exercise caution.';
    } else if (context.priceChange24h < -10) {
      keyPoints.push(`Price declining: ${context.priceChange24h.toFixed(1)}% in 24h`);
      sentiment = 'bearish';
    }
  }

  // Analyze 1h momentum
  if (context.priceChange1h !== undefined) {
    if (context.priceChange1h > 20) {
      keyPoints.push(`Hot right now: +${context.priceChange1h.toFixed(0)}% in 1h`);
      if (sentiment !== 'caution') sentiment = 'bullish';
    } else if (context.priceChange1h < -15) {
      keyPoints.push(`Dumping: ${context.priceChange1h.toFixed(0)}% in 1h`);
      if (sentiment !== 'caution') sentiment = 'bearish';
    }
  }

  // Analyze liquidity
  if (context.liquidity !== undefined) {
    if (context.liquidity < 5000) {
      keyPoints.push('Micro liquidity: High slippage risk');
      riskWarning = (riskWarning || '') + ' Very low liquidity.';
      sentiment = 'caution';
    } else if (context.liquidity < 20000) {
      keyPoints.push('Low liquidity pool');
    } else if (context.liquidity > 500000) {
      keyPoints.push('Deep liquidity: Good for larger trades');
    }
  }

  // Analyze volume
  if (context.volume24h !== undefined && context.liquidity !== undefined) {
    const volumeToLiq = context.volume24h / context.liquidity;
    if (volumeToLiq > 5) {
      keyPoints.push('Very high volume relative to liquidity');
    } else if (volumeToLiq > 2) {
      keyPoints.push('Active trading volume');
    } else if (volumeToLiq < 0.1) {
      keyPoints.push('Low trading activity');
    }
  }

  // Analyze buy/sell ratio
  if (context.txns24h) {
    const { buys, sells } = context.txns24h;
    const total = buys + sells;
    if (total > 0) {
      const buyRatio = buys / total;
      if (buyRatio > 0.65) {
        keyPoints.push(`Strong buying pressure: ${(buyRatio * 100).toFixed(0)}% buys`);
      } else if (buyRatio < 0.35) {
        keyPoints.push(`Heavy selling: ${((1 - buyRatio) * 100).toFixed(0)}% sells`);
      }
    }
  }

  // Analyze token age
  if (context.age !== undefined) {
    if (context.age < 1) {
      keyPoints.push('Brand new token (<1 hour old)');
      riskWarning = (riskWarning || '') + ' Very new token, high risk.';
      sentiment = 'caution';
    } else if (context.age < 24) {
      keyPoints.push('Young token (<24 hours)');
    } else if (context.age > 720) { // 30 days
      keyPoints.push('Established token (30+ days)');
    }
  }

  // Analyze risk factors
  if (context.honeypot) {
    keyPoints.push('HONEYPOT DETECTED');
    riskWarning = 'CRITICAL: Honeypot detected. Do not buy!';
    sentiment = 'caution';
  }

  if (context.riskScore !== undefined) {
    if (context.riskScore > 70) {
      keyPoints.push(`High risk score: ${context.riskScore}/100`);
      sentiment = 'caution';
    } else if (context.riskScore < 30) {
      keyPoints.push(`Low risk score: ${context.riskScore}/100`);
    }
  }

  if (context.liquidityLocked === false) {
    keyPoints.push('Liquidity NOT locked');
    riskWarning = (riskWarning || '') + ' Rug pull risk: LP not locked.';
  } else if (context.liquidityLocked === true) {
    keyPoints.push('Liquidity locked');
  }

  if (context.contractVerified === false) {
    keyPoints.push('Contract not verified');
  }

  if (context.issues && context.issues.length > 0) {
    keyPoints.push(`${context.issues.length} security issue(s) found`);
  }

  // Generate summary
  let summary = '';
  const symbol = context.symbol || 'Token';

  switch (sentiment) {
    case 'bullish':
      summary = `${symbol} shows bullish momentum with positive indicators. `;
      actionHint = 'Consider entry if risk tolerance allows.';
      break;
    case 'bearish':
      summary = `${symbol} is under selling pressure. `;
      actionHint = 'Wait for stabilization before considering entry.';
      break;
    case 'caution':
      summary = `${symbol} has significant risk factors. `;
      actionHint = 'High risk. Only trade with what you can lose.';
      break;
    default:
      summary = `${symbol} shows mixed signals. `;
      actionHint = 'Do your own research before trading.';
  }

  if (keyPoints.length > 0) {
    summary += keyPoints.slice(0, 2).join('. ') + '.';
  }

  return {
    summary,
    sentiment,
    keyPoints: keyPoints.slice(0, 5),
    riskWarning: riskWarning?.trim(),
    actionHint,
  };
}

/**
 * Quick sentiment check for a token
 */
export function getQuickSentiment(context: Partial<TokenContext>): AICommentary['sentiment'] {
  if (context.honeypot) return 'caution';
  if (context.riskScore && context.riskScore > 70) return 'caution';
  if (context.priceChange24h && context.priceChange24h > 100) return 'caution';
  if (context.priceChange24h && context.priceChange24h > 20) return 'bullish';
  if (context.priceChange24h && context.priceChange24h < -20) return 'bearish';
  return 'neutral';
}

/**
 * Get a short AI comment for display
 */
export function getShortComment(context: Partial<TokenContext>): string {
  if (context.honeypot) return 'Honeypot detected! Do not buy.';
  if (context.riskScore && context.riskScore > 80) return 'Very high risk token. Be careful.';
  if (context.priceChange1h && context.priceChange1h > 50) return 'Pumping hard! Watch for reversal.';
  if (context.priceChange1h && context.priceChange1h < -30) return 'Dumping. Wait for bottom.';
  if (context.priceChange24h && context.priceChange24h > 100) return 'Major pump. High volatility expected.';
  if (context.liquidity && context.liquidity < 10000) return 'Low liquidity. High slippage risk.';
  if (context.txns24h) {
    const ratio = context.txns24h.buys / (context.txns24h.buys + context.txns24h.sells);
    if (ratio > 0.7) return 'Strong buy pressure detected.';
    if (ratio < 0.3) return 'Heavy selling. Exercise caution.';
  }
  return 'Analyzing token metrics...';
}
