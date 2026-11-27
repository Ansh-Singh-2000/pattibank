import { formatINR } from '@/lib/utils';
import type { MatchPlayerResult } from '@/types/game';

export interface SummaryImageInput {
  roundsPlayed: number;
  bootAmount: number;
  endedAt?: number;
  biggestPot: number;
  biggestPotWinner: string;
  players: MatchPlayerResult[];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

/**
 * Generates a high-resolution PNG settlement card using HTML5 Canvas.
 * Works 100% offline without external DOM-to-image libraries.
 */
export async function generateSummaryImage(
  data: SummaryImageInput
): Promise<Blob> {
  const ranked = [...data.players].sort((a, b) => b.netPnL - a.netPnL);
  const width = 1080;
  const rowHeight = 104;
  const headerHeight = 330;
  const footerHeight = 120;
  const height = Math.max(840, headerHeight + ranked.length * rowHeight + footerHeight);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#091512');
  bgGrad.addColorStop(0.5, '#070B12');
  bgGrad.addColorStop(1, '#0A1614');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle top emerald & gold glow
  const glow = ctx.createRadialGradient(width / 2, 0, 40, width / 2, 0, 560);
  glow.addColorStop(0, 'rgba(16, 185, 129, 0.28)');
  glow.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, 560);

  // Outer frame border
  drawRoundedRect(ctx, 32, 32, width - 64, height - 64, 36);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Brand Title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FBBF24';
  ctx.font = '800 44px system-ui, -apple-system, sans-serif';
  ctx.fillText('♠  PattiBank Match Settlement', width / 2, 110);

  // Metadata subtitle
  const dateStr = new Date(data.endedAt ?? Date.now()).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    `${data.roundsPlayed} Rounds  •  Boot ${formatINR(data.bootAmount)}  •  ${dateStr}`,
    width / 2,
    158
  );

  // Highlight Awards Pill
  drawRoundedRect(ctx, 72, 196, width - 144, 92, 22);
  ctx.fillStyle = '#102A20';
  ctx.fill();
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const winner = ranked[0];
  ctx.textAlign = 'left';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 20px system-ui, -apple-system, sans-serif';
  ctx.fillText('MATCH CHAMPION', 108, 234);
  ctx.fillStyle = '#10B981';
  ctx.font = '800 28px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    winner ? `${winner.name} (${winner.netPnL >= 0 ? '+' : ''}${formatINR(winner.netPnL)})` : '—',
    108,
    270
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 20px system-ui, -apple-system, sans-serif';
  ctx.fillText('BIGGEST POT', width - 108, 234);
  ctx.fillStyle = '#FBBF24';
  ctx.font = '800 28px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    data.biggestPot > 0
      ? `${formatINR(data.biggestPot)} (${data.biggestPotWinner})`
      : '—',
    width - 108,
    270
  );

  // Leaderboard Rows
  let y = 326;
  ranked.forEach((p, idx) => {
    drawRoundedRect(ctx, 72, y, width - 144, 88, 20);
    ctx.fillStyle = idx === 0 ? 'rgba(251, 191, 36, 0.12)' : '#131B26';
    ctx.fill();
    ctx.strokeStyle =
      idx === 0 ? 'rgba(251, 191, 36, 0.45)' : 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Rank
    ctx.textAlign = 'left';
    ctx.fillStyle = idx === 0 ? '#FBBF24' : '#94A3B8';
    ctx.font = '800 26px monospace';
    ctx.fillText(`#${idx + 1}`, 104, y + 53);

    // Avatar circle
    ctx.beginPath();
    ctx.arc(192, y + 44, 24, 0, Math.PI * 2);
    ctx.fillStyle = p.avatarColor;
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#070B12';
    ctx.font = '800 18px system-ui, -apple-system, sans-serif';
    ctx.fillText(p.name.slice(0, 2).toUpperCase(), 192, y + 51);

    // Name & Buy-in details
    ctx.textAlign = 'left';
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 26px system-ui, -apple-system, sans-serif';
    ctx.fillText(p.name, 236, y + 40);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 20px monospace';
    const rebuyText = p.totalRebuys > 0 ? ` (+${formatINR(p.totalRebuys)})` : '';
    ctx.fillText(
      `Buy-in ${formatINR(p.initialBuyIn)}${rebuyText}  •  Final ${formatINR(p.finalBalance)}`,
      236,
      y + 70
    );

    // Net P&L
    const positive = p.netPnL >= 0;
    ctx.textAlign = 'right';
    ctx.fillStyle = positive ? '#10B981' : '#F43F5E';
    ctx.font = '800 30px monospace';
    ctx.fillText(
      `${positive ? '+' : ''}${formatINR(p.netPnL)}`,
      width - 104,
      y + 55
    );

    y += rowHeight;
  });

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748B';
  ctx.font = '600 20px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    'Generated by PattiBank • Teen Patti Digital Banker',
    width / 2,
    height - 56
  );

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to export PNG'));
    }, 'image/png');
  });
}
