import { Injectable } from '@angular/core';

declare const RealGlass: any;

@Injectable({ providedIn: 'root' })
export class RealGlassService {
  private baseInstance: any = null;
  private initPromise: Promise<void> | null = null;

  private async ensureInit(): Promise<void> {
    if (typeof RealGlass === 'undefined') {
      console.warn('RealGlass script is not loaded. Check index.html / Network tab.');
      return;
    }
    if (this.baseInstance) return;

    if (!this.initPromise) {
      this.baseInstance = new RealGlass();
      this.initPromise = this.baseInstance.init();
    }
    await this.initPromise;
  }

  async applyToSelector(selector: string, overrides: Record<string, any> = {}): Promise<void> {
    await this.ensureInit();
    if (!this.baseInstance) return;

    const elements = document.querySelectorAll<HTMLElement>(selector);
    for (const el of Array.from(elements)) {
      if (el.dataset['rgApplied'] === 'true') continue;
      el.dataset['rgApplied'] = 'true';

      const instance = new RealGlass(this.baseInstance);
      await instance.apply(el, {
        frosting: 0.0,               // blurRadius: 0 -> crystal-clear center
        chromaticAberration: 1.45,   // refDispersion: 20.58 -> strong prism edge split
        glassOpacity: 0.04,          // tint.a: 0 -> ultra-clear glass
        lightStrength: 3.6,          // glareFactor: 90 -> crisp bright glare
        lightX: 0.5,                 // glareAngle: 0 -> balanced vertical glare
        lightY: 0.08,
        edgeSmoothness: 1.2,         // glareHardness: 20 -> tighter reflection band
        ior: 1.4,                    // refFactor: 1.4 -> exact index of refraction
        borderRadius: 20,            // rounded liquid glass corners
        specularShininess: 64,       // high-gloss surface
        thickness: 2.2,              // refThickness: 16.69 -> thicker curved rim
        tintColor: '#ffffff',        // tint: 255, 255, 255
        tintStrength: 0.0,           // tint.a: 0 -> no milky haze
        ...overrides
      });
    }
  }
}