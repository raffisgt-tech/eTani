import { QualityGrade } from '../types';

export function formatRupiah(amount: number): string {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded).toLocaleString('id-ID');
  return rounded < 0 ? `−Rp ${abs}` : `Rp ${abs}`;
}

export function formatNumberId(num: number): string {
  return Math.round(num).toLocaleString('id-ID');
}

export function formatPercentDelta(pct: number): {
  arrow: '▲' | '▼';
  sign: '+' | '−';
  formatted: string;
  isUp: boolean;
} {
  const isUp = pct >= 0;
  const absFormatted = Math.abs(pct).toFixed(1).replace('.', ',');
  return {
    arrow: isUp ? '▲' : '▼',
    sign: isUp ? '+' : '−',
    formatted: `${isUp ? '▲ +' : '▼ −'}${absFormatted}%`,
    isUp,
  };
}

export function formatRelativeMinutes(minutesAgo: number): string {
  if (minutesAgo <= 1) return 'Baru saja';
  if (minutesAgo < 60) return `${minutesAgo} menit lalu`;
  const hours = Math.floor(minutesAgo / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  return days === 1 ? 'Kemarin' : `${days} hari lalu`;
}

export function gradeRank(grade: QualityGrade): number {
  switch (grade) {
    case 'Grade A':
      return 3;
    case 'Grade B':
      return 2;
    case 'Grade C':
      return 1;
  }
}
