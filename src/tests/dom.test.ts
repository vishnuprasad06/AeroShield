/** Built with anti gravity By Vishnu Prasad */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  escapeHtml,
  formatAiMessageHtml,
  stripMarkdownForSpeech,
  showToast,
  getRequiredElement,
  copyTextToClipboard
} from '../utils/dom';

describe('DOM & Security Sanitization Utilities', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="testElement">Hello World</div>
      <div id="toastBanner" class="hidden"></div>
    `;
    vi.restoreAllMocks();
  });

  it('getRequiredElement successfully resolves existing elements', () => {
    const el = getRequiredElement<HTMLDivElement>('testElement');
    expect(el).not.toBeNull();
    expect(el.textContent).toBe('Hello World');
  });

  it('getRequiredElement throws explicit error when element is missing', () => {
    expect(() => getRequiredElement('nonExistentElementXYZ')).toThrowError(
      'Missing required DOM element #nonExistentElementXYZ'
    );
  });

  it('escapeHtml prevents XSS injection by escaping sensitive characters', () => {
    const raw = '<script>alert("xss")</script>&<span>"quote"</span>';
    const escaped = escapeHtml(raw);

    expect(escaped).not.toContain('<script>');
    expect(escaped).toContain('&lt;script&gt;');
    expect(escaped).toContain('&amp;');
    expect(escaped).toContain('&quot;quote&quot;');
  });

  it('formatAiMessageHtml converts markdown bold and bullet lists into accessible HTML', () => {
    const message = `Here is clean air advice:
- **Wear N95 Mask** outdoors
- **Keep Windows Closed** before 10 AM`;

    const html = formatAiMessageHtml(message);

    expect(html).toContain('<ul class="mt-1.5 space-y-1.5">');
    expect(html).toContain('<strong class="font-semibold text-slate-900">Wear N95 Mask</strong>');
    expect(html).toContain('</ul>');
  });

  it('stripMarkdownForSpeech removes markdown symbols cleanly', () => {
    const raw = '### Advisory: **Wear N95** - stay safe `today`!';
    const stripped = stripMarkdownForSpeech(raw);

    expect(stripped).toBe('Advisory: Wear N95 - stay safe today!');
    expect(stripped).not.toContain('**');
    expect(stripped).not.toContain('`');
  });

  it('showToast displays banner and hides it after duration', () => {
    vi.useFakeTimers();
    showToast('Pledge generated successfully!');

    const toast = document.getElementById('toastBanner');
    expect(toast?.classList.contains('hidden')).toBe(false);
    expect(toast?.textContent).toBe('Pledge generated successfully!');

    vi.advanceTimersByTime(2700);
    expect(toast?.classList.contains('hidden')).toBe(true);
    vi.useRealTimers();
  });

  it('copyTextToClipboard copies text via navigator.clipboard', async () => {
    const writeTextSpy = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextSpy
      }
    });

    await copyTextToClipboard('Clean Air Advisory Text');
    expect(writeTextSpy).toHaveBeenCalledWith('Clean Air Advisory Text');
  });

  it('copyTextToClipboard falls back to execCommand when clipboard API fails', async () => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockRejectedValue(new Error('Permission denied'))
      }
    });

    document.execCommand = vi.fn().mockReturnValue(true);
    await copyTextToClipboard('Fallback Text');
    expect(document.execCommand).toHaveBeenCalledWith('copy');
  });

  it('copyTextToClipboard displays Copy failed toast when execCommand throws', async () => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockRejectedValue(new Error('Permission denied'))
      }
    });

    document.execCommand = vi.fn().mockImplementation(() => {
      throw new Error('execCommand disabled');
    });

    await copyTextToClipboard('Fail Text');
    const toast = document.getElementById('toastBanner');
    expect(toast?.textContent).toBe('Copy failed.');
  });

  it('formatAiMessageHtml handles plain text and empty string correctly', () => {
    expect(formatAiMessageHtml('')).toBe('<p class="leading-relaxed"></p>');

    const multiline = 'First line\nSecond line';
    const html = formatAiMessageHtml(multiline);
    expect(html).toContain('First line');
    expect(html).toContain('Second line');
  });
});
