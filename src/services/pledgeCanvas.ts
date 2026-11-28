/** Built with anti gravity By Vishnu Prasad */
import markLogoUrl from '../assets/aeroshield-mark.png';
import type { AppState, PledgeCardAsset } from '../types';
import { showToast } from '../utils/dom';
import { computeMetrics, getCityDisplayName } from './airQuality';

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapCanvasLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = src;
  });
}

function drawPhotoFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  radius: number,
  photoImg: HTMLImageElement | null,
  fontStack: string
): void {
  if (photoImg && photoImg.naturalWidth > 0 && photoImg.naturalHeight > 0) {
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    drawRoundedRectPath(ctx, x, y, size, size, radius);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, x, y, size, size, radius);
    ctx.clip();

    const imgRatio = photoImg.naturalWidth / photoImg.naturalHeight;
    let sx = 0;
    let sy = 0;
    let sSize = 0;
    if (imgRatio > 1) {
      sSize = photoImg.naturalHeight;
      sx = (photoImg.naturalWidth - sSize) / 2;
    } else {
      sSize = photoImg.naturalWidth;
      sy = (photoImg.naturalHeight - sSize) / 2;
    }
    ctx.drawImage(photoImg, sx, sy, sSize, sSize, x, y, size, size);
    ctx.restore();

    drawRoundedRectPath(ctx, x, y, size, size, radius);
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 4.5;
    ctx.stroke();
    return;
  }

  // Prominent reserved photo frame when no image is uploaded
  ctx.save();
  drawRoundedRectPath(ctx, x, y, size, size, radius);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.setLineDash([9, 7]);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  const cx = x + size / 2;
  const cy = y + size / 2 - 14;

  ctx.save();
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(cx, cy - 16, 30, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy + 48, 48, Math.PI, 0, false);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 16px ${fontStack}`;
  ctx.fillStyle = '#64748b';
  ctx.fillText('YOUR PHOTO SPACE', cx, y + size - 22);
}

export function buildPledgeFileName(fullName: string): string {
  const cleaned = fullName
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, '_');
  return `AeroShield_Pledge_${cleaned || 'Citizen'}.png`;
}

export async function generatePledgeCertificateCanvas(
  state: AppState,
  fullName: string,
  pledgeText: string
): Promise<PledgeCardAsset> {
  if (document.fonts?.ready) {
    await Promise.race([document.fonts.ready, new Promise<void>(resolve => window.setTimeout(resolve, 300))]);
  }

  let uploadedPhoto: HTMLImageElement | null = null;
  if (state.pledgePhotoDataUrl) {
    try {
      uploadedPhoto = await loadImageElement(state.pledgePhotoDataUrl);
    } catch {
      uploadedPhoto = null;
    }
  }

  let brandMark: HTMLImageElement | null = null;
  try {
    brandMark = await loadImageElement(markLogoUrl);
  } catch {
    brandMark = null;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context');
  }

  const fontStack = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const m = computeMetrics(state);
  const cityName = getCityDisplayName(state);
  const dateStr = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  // 1. Dark Slate & Emerald Backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1080);
  bgGrad.addColorStop(0, '#0f172a');
  bgGrad.addColorStop(0.55, '#134e4a');
  bgGrad.addColorStop(1, '#0f766e');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1080, 1080);

  const glowTop = ctx.createRadialGradient(920, 160, 20, 920, 160, 420);
  glowTop.addColorStop(0, 'rgba(16, 185, 129, 0.24)');
  glowTop.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = glowTop;
  ctx.fillRect(0, 0, 1080, 1080);

  // 2. Crisp White Certificate Card
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.42)';
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 18;
  drawRoundedRectPath(ctx, 56, 56, 968, 968, 36);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  drawRoundedRectPath(ctx, 74, 74, 932, 932, 26);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.stroke();

  drawRoundedRectPath(ctx, 460, 74, 160, 7, 3.5);
  ctx.fillStyle = '#10b981';
  ctx.fill();

  // 3. Header Badge with Official AeroShield Emblem
  const badgeText = 'AEROSHIELD AI • CLEAN AIR PLEDGE';
  ctx.font = `700 20px ${fontStack}`;
  const badgeTextW = ctx.measureText(badgeText).width;
  const badgeW = badgeTextW + 98;
  const badgeX = (1080 - badgeW) / 2;
  const badgeY = 108;
  drawRoundedRectPath(ctx, badgeX, badgeY, badgeW, 50, 25);
  ctx.fillStyle = '#ecfdf5';
  ctx.fill();
  ctx.strokeStyle = '#a7f3d0';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (brandMark && brandMark.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(badgeX + 32, badgeY + 25, 16, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(brandMark, badgeX + 16, badgeY + 9, 32, 32);
    ctx.restore();
  } else {
    ctx.save();
    ctx.translate(badgeX + 20, badgeY + 12);
    ctx.beginPath();
    ctx.moveTo(12, 1);
    ctx.lineTo(2, 5);
    ctx.lineTo(2, 12.5);
    ctx.bezierCurveTo(2, 18.8, 6.2, 24.4, 12, 26);
    ctx.bezierCurveTo(17.8, 24.4, 22, 18.8, 22, 12.5);
    ctx.lineTo(22, 5);
    ctx.closePath();
    ctx.fillStyle = '#0f766e';
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = '#0f766e';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, badgeX + 60, badgeY + 26);

  // 4. Enlarged Photo Frame (236x236 Left) + Full Name (Right)
  drawPhotoFrame(ctx, 108, 184, 236, 30, uploadedPhoto, fontStack);

  const nameX = 374;
  const nameMaxW = 594;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  let nameFontSize = 48;
  while (nameFontSize > 30) {
    ctx.font = `800 ${nameFontSize}px ${fontStack}`;
    if (ctx.measureText(fullName).width <= nameMaxW) break;
    nameFontSize -= 2;
  }
  ctx.font = `800 ${nameFontSize}px ${fontStack}`;
  const nameLines = wrapCanvasLines(ctx, fullName, nameMaxW).slice(0, 2);
  const nameLineHeight = Math.round(nameFontSize * 1.18);

  const eyebrowY = nameLines.length === 1 ? 258 : 240;
  const nameStartY = nameLines.length === 1 ? 314 : 290;

  ctx.font = `700 17px ${fontStack}`;
  ctx.fillStyle = '#64748b';
  ctx.fillText('PERSONAL CLEAN-AIR COMMITMENT BY', nameX, eyebrowY);

  ctx.font = `800 ${nameFontSize}px ${fontStack}`;
  ctx.fillStyle = '#0f172a';
  nameLines.forEach((line, idx) => {
    ctx.fillText(line, nameX, nameStartY + idx * nameLineHeight);
  });
  const nameBottomY = nameStartY + (nameLines.length - 1) * nameLineHeight;

  drawRoundedRectPath(ctx, nameX, nameBottomY + 24, 104, 5, 2.5);
  ctx.fillStyle = '#10b981';
  ctx.fill();

  // 5. Pledge Statement Box
  drawRoundedRectPath(ctx, 108, 446, 864, 186, 24);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.stroke();

  drawRoundedRectPath(ctx, 108, 468, 8, 142, 4);
  ctx.fillStyle = '#10b981';
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.font = `700 16px ${fontStack}`;
  ctx.fillStyle = '#0f766e';
  ctx.fillText('I PLEDGE TO', 540, 488);

  const quotedPledge = `“${pledgeText}”`;
  let pledgeFontSize = 29;
  ctx.font = `700 ${pledgeFontSize}px ${fontStack}`;
  let pledgeLines = wrapCanvasLines(ctx, quotedPledge, 768);
  if (pledgeLines.length > 3) {
    pledgeFontSize = 24;
    ctx.font = `700 ${pledgeFontSize}px ${fontStack}`;
    pledgeLines = wrapCanvasLines(ctx, quotedPledge, 768);
  }
  const pledgeLineHeight = Math.round(pledgeFontSize * 1.36);
  const pledgeBlockH = (pledgeLines.length - 1) * pledgeLineHeight;
  const pledgeCenterY = 564 - pledgeBlockH / 2;
  ctx.fillStyle = '#0f172a';
  pledgeLines.slice(0, 3).forEach((line, idx) => {
    ctx.fillText(line, 540, pledgeCenterY + idx * pledgeLineHeight);
  });

  // 6. Live Telemetry Box
  drawRoundedRectPath(ctx, 108, 656, 864, 190, 24);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.strokeStyle = '#0f766e';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = `700 16px ${fontStack}`;
  ctx.fillStyle = '#34d399';
  ctx.textAlign = 'center';
  ctx.fillText('LIVE HOUSEHOLD TELEMETRY SNAPSHOT', 540, 692);

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  for (const divX of [396, 684]) {
    ctx.beginPath();
    ctx.moveTo(divX, 714);
    ctx.lineTo(divX, 822);
    ctx.stroke();
  }

  ctx.font = `700 16px ${fontStack}`;
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('ACTIVE CITY', 252, 732);

  let cityFontSize = 28;
  while (cityFontSize > 18) {
    ctx.font = `800 ${cityFontSize}px ${fontStack}`;
    if (ctx.measureText(cityName).width <= 248) break;
    cityFontSize -= 2;
  }
  ctx.font = `800 ${cityFontSize}px ${fontStack}`;
  ctx.fillStyle = '#ffffff';
  const cityLines = wrapCanvasLines(ctx, cityName, 248).slice(0, 2);
  if (cityLines.length <= 1) {
    ctx.fillText(cityLines[0] ?? cityName, 252, 777);
  } else {
    ctx.font = `800 20px ${fontStack}`;
    ctx.fillText(cityLines[0] ?? '', 252, 764);
    ctx.fillText(cityLines[1] ?? '', 252, 789);
  }
  ctx.font = `600 16px ${fontStack}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(`AQI ${m.outdoorAqi} • ${m.outdoorMeta.label}`, 252, 816);

  ctx.font = `700 16px ${fontStack}`;
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('EXPOSURE CUT', 540, 732);
  ctx.font = `800 44px ${fontStack}`;
  ctx.fillStyle = '#34d399';
  ctx.fillText(`${m.totalExposureDrop}%`, 540, 782);
  ctx.font = `600 16px ${fontStack}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(`Indoor ${m.indoorPm} µg/m³`, 540, 816);

  ctx.font = `700 16px ${fontStack}`;
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('CO₂e AVOIDED', 828, 732);
  ctx.font = `800 42px ${fontStack}`;
  ctx.fillStyle = '#38bdf8';
  ctx.fillText(`${m.co2Saved} kg`, 828, 782);
  ctx.font = `600 16px ${fontStack}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('per week', 828, 816);

  // 7. Footer
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(108, 882);
  ctx.lineTo(972, 882);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = `600 21px ${fontStack}`;
  ctx.fillStyle = '#475569';
  ctx.fillText(`Issued ${dateStr}`, 108, 940);

  ctx.textAlign = 'right';
  ctx.font = `700 21px ${fontStack}`;
  ctx.fillStyle = '#0f766e';
  ctx.fillText('#AeroShieldAI #CleanAirIndia', 972, 940);

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
  const fileName = buildPledgeFileName(fullName);

  return { dataUrl, blob, fileName, fullName, pledgeText };
}

export function triggerPledgeDownload(dataUrl: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function sharePledgeCertificate(state: AppState, card: PledgeCardAsset): Promise<void> {
  if (!card.blob) {
    triggerPledgeDownload(card.dataUrl, card.fileName);
    return;
  }

  const m = computeMetrics(state);
  const cityName = getCityDisplayName(state);
  const pngFile = new File([card.blob], card.fileName, { type: 'image/png' });

  if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [pngFile] }))) {
    try {
      await navigator.share({
        title: 'AeroShield AI Clean-Air Pledge',
        text: `${card.fullName} pledged: "${card.pledgeText}" — ${m.totalExposureDrop}% exposure cut & ${m.co2Saved} kg CO₂e/wk avoided in ${cityName}. #AeroShieldAI #CleanAirIndia`,
        files: [pngFile]
      });
      showToast('Pledge card shared!');
      return;
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
    }
  }

  triggerPledgeDownload(card.dataUrl, card.fileName);
  showToast('Sharing unsupported here — PNG downloaded instead.');
}
