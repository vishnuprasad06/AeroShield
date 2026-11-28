/** Built with anti gravity By Vishnu Prasad */
import { beforeAll, afterEach, vi } from 'vitest';

beforeAll(() => {
  // Mock window.matchMedia
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });

  // Mock window.scrollTo
  window.scrollTo = vi.fn();

  // Mock ResizeObserver for Chart.js responsive sizing in JSDOM
  (globalThis as unknown as { ResizeObserver: unknown }).ResizeObserver = class ResizeObserver {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
  };

  // Mock HTMLCanvasElement 2D context
  HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation(function (this: HTMLCanvasElement, contextId: string) {
    if (contextId === '2d') {
      return {
        canvas: this,
        fillRect: vi.fn(),
        clearRect: vi.fn(),
        getImageData: vi.fn(() => ({ data: new Uint8ClampedArray(4) })),
        putImageData: vi.fn(),
        createImageData: vi.fn(() => []),
        setTransform: vi.fn(),
        drawImage: vi.fn(),
        save: vi.fn(),
        fillText: vi.fn(),
        restore: vi.fn(),
        beginPath: vi.fn(),
        moveTo: vi.fn(),
        lineTo: vi.fn(),
        closePath: vi.fn(),
        stroke: vi.fn(),
        fill: vi.fn(),
        clip: vi.fn(),
        rect: vi.fn(),
        arc: vi.fn(),
        setLineDash: vi.fn(),
        getLineDash: vi.fn(() => []),
        ellipse: vi.fn(),
        scale: vi.fn(),
        translate: vi.fn(),
        rotate: vi.fn(),
        transform: vi.fn(),
        measureText: vi.fn((text: string) => ({ width: text.length * 8 })),
        quadraticCurveTo: vi.fn(),
        bezierCurveTo: vi.fn(),
        createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
        createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
        createPattern: vi.fn(),
      } as unknown as CanvasRenderingContext2D;
    }
    return null;
  }) as unknown as typeof HTMLCanvasElement.prototype.getContext;

  HTMLCanvasElement.prototype.toDataURL = vi.fn(
    () => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
  );
  HTMLCanvasElement.prototype.toBlob = vi.fn((callback: BlobCallback) => {
    callback(new Blob(['fake-img'], { type: 'image/png' }));
  });

  // Mock Image loading in JSDOM so canvas image loaders resolve reliably
  class MockImage {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    private _src: string = '';
    naturalWidth = 200;
    naturalHeight = 200;

    get src() {
      return this._src;
    }
    set src(val: string) {
      this._src = val;
      setTimeout(() => {
        if (val.includes('error-fail') && this.onerror) {
          this.onerror();
        } else if (this.onload) {
          if (val.includes('portrait')) {
            this.naturalWidth = 150;
            this.naturalHeight = 300;
          }
          this.onload();
        }
      }, 0);
    }
  }
  (globalThis as unknown as { Image: unknown }).Image = MockImage;

  // Mock SpeechSynthesis
  Object.defineProperty(window, 'speechSynthesis', {
    writable: true,
    value: {
      speaking: false,
      paused: false,
      getVoices: vi.fn(() => [
        { name: 'Google UK English Female', lang: 'en-GB', default: false, localService: true, voiceURI: 'voice-1' },
        { name: 'Microsoft Swara Online (Natural) - Hindi (India)', lang: 'hi-IN', default: false, localService: true, voiceURI: 'voice-2' },
        { name: 'Google हिन्दी', lang: 'hi-IN', default: false, localService: true, voiceURI: 'voice-3' },
        { name: 'Google ಕನ್ನಡ', lang: 'kn-IN', default: false, localService: true, voiceURI: 'voice-4' }
      ]),
      speak: vi.fn(),
      cancel: vi.fn(),
      pause: vi.fn(),
      resume: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      onvoiceschanged: null,
    },
  });

  (globalThis as unknown as { SpeechSynthesisUtterance: unknown }).SpeechSynthesisUtterance = class {
    text: string;
    lang: string = 'en-US';
    voice: unknown = null;
    rate: number = 1;
    pitch: number = 1;
    onstart: (() => void) | null = null;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(text: string) {
      this.text = text;
    }
  };
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});
