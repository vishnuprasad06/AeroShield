/** Built with anti gravity By Vishnu Prasad */
let toastTimerId: number | null = null;

export function getRequiredElement<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Missing required DOM element #${id}`);
  }
  return el as T;
}

export function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formatAiMessageHtml(text: string): string {
  const escaped = escapeHtml(text);
  const lines = escaped.split(/\r?\n/);
  const htmlParts: string[] = [];
  let inList = false;

  const withBold = (str: string): string =>
    str.replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-slate-900">$1</strong>');

  for (const rawLine of lines) {
    const line = rawLine.trim();
    const bulletMatch = line.match(/^(?:[-*•]|(?:\d+\.))\s+(.*)$/);

    if (bulletMatch && bulletMatch[1] !== undefined) {
      if (!inList) {
        htmlParts.push('<ul class="mt-1.5 space-y-1.5">');
        inList = true;
      }
      htmlParts.push(
        `<li class="flex items-start gap-2 leading-relaxed"><span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600"></span><span>${withBold(bulletMatch[1])}</span></li>`
      );
    } else {
      if (inList) {
        htmlParts.push('</ul>');
        inList = false;
      }
      if (line) {
        htmlParts.push(`<p class="leading-relaxed ${htmlParts.length ? 'mt-1.5' : ''}">${withBold(line)}</p>`);
      }
    }
  }

  if (inList) htmlParts.push('</ul>');
  return htmlParts.join('') || '<p class="leading-relaxed"></p>';
}

export function stripMarkdownForSpeech(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^\s*[-*•]\s+/gm, '')
    .replace(/[`#_]/g, '')
    .trim();
}

export function showToast(message: string): void {
  const el = document.getElementById('toastBanner');
  if (!el) return;
  el.textContent = message;
  el.classList.remove('hidden');
  if (toastTimerId !== null) {
    window.clearTimeout(toastTimerId);
  }
  toastTimerId = window.setTimeout(() => {
    el.classList.add('hidden');
    toastTimerId = null;
  }, 2600);
}

export async function copyTextToClipboard(text: string): Promise<void> {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Advisory copied to clipboard!');
      return;
    } catch {
      // Fall back to execCommand below
    }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast('Advisory copied to clipboard!');
  } catch {
    showToast('Copy failed.');
  }
  document.body.removeChild(ta);
}
