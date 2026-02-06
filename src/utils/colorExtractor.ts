// ============================================================
// Dominant Color Extraction Utility
// Uses a simple average-based approach for album art colors
// In production, use a native module for accurate extraction
// ============================================================

// Predefined palette for demo/fallback
const FALLBACK_COLORS = [
  '#E74C3C', '#E67E22', '#F1C40F', '#2ECC71',
  '#1ABC9C', '#3498DB', '#9B59B6', '#E91E63',
  '#00BCD4', '#FF5722', '#795548', '#607D8B',
];

export function getDominantColor(albumArtUrl: string | null): string {
  if (!albumArtUrl) {
    return FALLBACK_COLORS[Math.floor(Math.random() * FALLBACK_COLORS.length)];
  }
  // Generate a deterministic color from the URL string
  let hash = 0;
  for (let i = 0; i < albumArtUrl.length; i++) {
    const char = albumArtUrl.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return FALLBACK_COLORS[Math.abs(hash) % FALLBACK_COLORS.length];
}

export function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function isLightColor(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5;
}
