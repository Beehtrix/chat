import { expect, test } from 'bun:test';
import { chatPage } from '../src/app-page.js';

// The language switch sits on dark pages (/ja/, /zh/, /hi/, /de/). Its text must be white on a dark pill, not inherit the
// page colour, or it is nearly invisible.
for (const lang of ['ja', 'zh', 'hi', 'de']) {
  test(`the language switch on /${lang}/ is white on a dark pill`, () => {
    const html = chatPage({ login: 'ada', lang });
    const style = /a\.style\.cssText='([^']*langsw[^']*|position:fixed;right:10px;bottom:6px[^']*)'/.exec(html)?.[1] ?? '';
    expect(html).toContain("a.style.cssText='position:fixed;right:10px;bottom:6px;z-index:5;");
    expect(style).toContain('color:#fff');
    expect(style).toContain('background:rgba(0,0,0,.6)');
    expect(style).not.toContain('color:inherit');
  });
}
