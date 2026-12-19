#!/usr/bin/env node
/**
 * Deterministically renders crisp, authentic 1200x630 Open Graph preview cards
 * using Playwright Chromium + QualiAdept's real SVG brand mark (zero AI art).
 * Outputs optimized < 100 KB JPEGs so WhatsApp (300 KB limit), LinkedIn,
 * Facebook, and X always render them reliably.
 */
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const ROOT = process.cwd()
const LOGO_SVG = fs.readFileSync(path.join(ROOT, 'public', 'logo-mark.svg'), 'utf8')
const OUT_DIR = path.join(ROOT, 'public', 'images')

const FONT_DIR = path.join(ROOT, '.vitepress', 'theme', 'fonts')
const fontUrl = (file) => `data:font/woff2;base64,${fs.readFileSync(path.join(FONT_DIR, file)).toString('base64')}`
// P1-3: same self-hosted fonts as the site (Bricolage Grotesque headings, Plus Jakarta Sans text)
const FONT_CSS = `
  @font-face { font-family: 'Bricolage Grotesque'; font-weight: 500 800; src: url(${fontUrl('bricolage-grotesque-latin.woff2')}) format('woff2'); unicode-range: U+0000-00FF, U+2000-206F, U+2190-22FF; }
  @font-face { font-family: 'Bricolage Grotesque'; font-weight: 500 800; src: url(${fontUrl('bricolage-grotesque-latin-ext.woff2')}) format('woff2'); unicode-range: U+0100-02FF; }
  @font-face { font-family: 'Plus Jakarta Sans'; font-weight: 400 800; src: url(${fontUrl('plus-jakarta-sans-latin.woff2')}) format('woff2'); unicode-range: U+0000-00FF, U+2000-206F, U+2190-22FF; }
  @font-face { font-family: 'Plus Jakarta Sans'; font-weight: 400 800; src: url(${fontUrl('plus-jakarta-sans-latin-ext.woff2')}) format('woff2'); unicode-range: U+0100-02FF; }
`

const BASE_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #F8FAFC;
    background: #080E1A;
  }
  .canvas {
    position: relative;
    width: 1200px;
    height: 630px;
    padding: 56px 64px;
    display: grid;
    grid-template-columns: 1.25fr 0.95fr;
    gap: 44px;
    align-items: center;
    background:
      radial-gradient(circle at 82% 20%, rgba(47, 111, 224, 0.30), transparent 46%),
      radial-gradient(circle at 18% 88%, rgba(14, 122, 67, 0.22), transparent 42%),
      linear-gradient(135deg, #0A1222 0%, #14213D 55%, #0D1830 100%);
  }
  .grid-overlay {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px),
      linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px);
    background-size: 48px 48px;
    pointer-events: none;
  }
  .left, .right { position: relative; z-index: 2; }
  .brand-row {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 24px;
  }
  .brand-logo {
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .brand-logo svg { width: 44px; height: 44px; }
  .brand-name {
    font-family: 'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif;
    font-size: 24px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #E2E8F0;
  }
  .domain-pill {
    margin-left: auto;
    padding: 6px 14px;
    border-radius: 999px;
    border: 1px solid rgba(148, 163, 184, 0.25);
    background: rgba(15, 23, 42, 0.7);
    color: #94A3B8;
    font-size: 14px;
    font-weight: 600;
  }
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    border-radius: 999px;
    background: #0E7A43;
    color: #FFFFFF;
    font-size: 15px;
    font-weight: 800;
    letter-spacing: 0.04em;
    margin-bottom: 20px;
  }
  .badge-blue { background: #2F6FE0; }
  h1 {
    font-family: 'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif;
    font-size: 58px;
    font-weight: 800;
    line-height: 1.06;
    letter-spacing: -0.03em;
    color: #FFFFFF;
    margin-bottom: 18px;
  }
  .subtitle {
    font-size: 21px;
    line-height: 1.45;
    color: #CBD5E1;
    margin-bottom: 28px;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  .chip {
    padding: 8px 14px;
    border-radius: 10px;
    background: rgba(30, 41, 59, 0.85);
    border: 1px solid rgba(148, 163, 184, 0.22);
    color: #E2E8F0;
    font-size: 15px;
    font-weight: 600;
  }
  .panel {
    background: rgba(15, 23, 42, 0.88);
    border: 1px solid rgba(148, 163, 184, 0.22);
    border-radius: 22px;
    padding: 26px;
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
  }
  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 16px;
    margin-bottom: 18px;
    border-bottom: 1px solid rgba(148, 163, 184, 0.16);
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: #94A3B8;
  }
  .pill-ok {
    padding: 4px 10px;
    border-radius: 999px;
    background: rgba(14, 122, 67, 0.28);
    color: #6EE7A8;
    font-size: 12px;
    font-weight: 700;
  }
  .metric-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-bottom: 16px;
  }
  .metric {
    padding: 14px 16px;
    border-radius: 14px;
    background: rgba(30, 41, 59, 0.65);
    border: 1px solid rgba(148, 163, 184, 0.14);
  }
  .metric strong {
    display: block;
    font-size: 28px;
    font-weight: 900;
    color: #FFFFFF;
    margin-bottom: 2px;
  }
  .metric span {
    font-size: 13px;
    color: #94A3B8;
    font-weight: 600;
  }
  .list-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 11px 14px;
    border-radius: 11px;
    background: rgba(30, 41, 59, 0.5);
    border: 1px solid rgba(148, 163, 184, 0.12);
    margin-bottom: 9px;
    font-size: 15px;
    font-weight: 600;
    color: #E2E8F0;
  }
  .list-row:last-child { margin-bottom: 0; }
  .check { color: #6EE7A8; font-weight: 800; }
  .bar-row { margin-bottom: 12px; }
  .bar-row:last-child { margin-bottom: 0; }
  .bar-meta {
    display: flex;
    justify-content: space-between;
    font-size: 13px;
    font-weight: 600;
    color: #CBD5E1;
    margin-bottom: 5px;
  }
  .bar-track {
    height: 8px;
    border-radius: 999px;
    background: rgba(51, 65, 85, 0.8);
    overflow: hidden;
  }
  .bar-fill {
    height: 100%;
    border-radius: 999px;
    background: linear-gradient(90deg, #2F6FE0, #6EA8FF);
  }
`

const CARDS = [
  {
    files: ['og-preview-v2.jpg', 'og-preview.jpg'],
    html: `
      <div class="canvas">
        <div class="grid-overlay"></div>
        <div class="left">
          <div class="brand-row">
            <div class="brand-logo">${LOGO_SVG}</div>
            <span class="brand-name">QualiAdept</span>
            <span class="domain-pill">qualiadept.eu</span>
          </div>
          <div class="badge">FREE QA COURSES · RO &amp; EN</div>
          <h1>QA Engineering<br/>by Real Practice.</h1>
          <p class="subtitle">Manual QA (ISTQB CTFL v4.0), Playwright, Python, Linux, Java/Kotlin &amp; AI Automation — directly in your browser &amp; Android App.</p>
          <div class="chips">
            <span class="chip">ISTQB 3,880+ Q</span>
            <span class="chip">Python · Linux · JVM</span>
            <span class="chip">Android APK</span>
            <span class="chip">Cloud Sync</span>
          </div>
        </div>
        <div class="right">
          <div class="panel">
            <div class="panel-header">
              <span>AT A GLANCE</span>
              <span class="pill-ok">LIVE · FREE ACCESS</span>
            </div>
            <div class="metric-grid">
              <div class="metric"><strong>9</strong><span>Hands-On Courses</span></div>
              <div class="metric"><strong>3,880+</strong><span>ISTQB CTFL v4.0 Q</span></div>
              <div class="metric"><strong>3 IDEs</strong><span>Python · Linux · JVM</span></div>
              <div class="metric"><strong>RO &amp; EN</strong><span>Bilingual Platform</span></div>
            </div>
            <div class="list-row"><span>Masterclass QA Manual + SQL</span><span class="check">FREE ✓</span></div>
            <div class="list-row"><span>Python · Linux · Java/Kotlin Labs</span><span class="check">FREE ✓</span></div>
            <div class="list-row"><span>Android App + Auto-Update</span><span class="check">APK ✓</span></div>
          </div>
        </div>
      </div>`
  },
  {
    files: ['og-android-app.jpg'],
    html: `
      <div class="canvas">
        <div class="grid-overlay"></div>
        <div class="left">
          <div class="brand-row">
            <div class="brand-logo">${LOGO_SVG}</div>
            <span class="brand-name">QualiAdept</span>
            <span class="domain-pill">qualiadept.eu/ro/android-app</span>
          </div>
          <div class="badge">ANDROID MOBILE APP · FREE APK</div>
          <h1>Learn QA Anywhere<br/>on Android.</h1>
          <p class="subtitle">All 9 courses, the 3,880+ question ISTQB Exam Simulator, Cloud Progress Sync, and built-in 1-tap Auto-Updates in one lightweight app.</p>
          <div class="chips">
            <span class="chip">Offline Ready</span>
            <span class="chip">Auto-Update</span>
            <span class="chip">Cloud Sync</span>
            <span class="chip">No Ads</span>
          </div>
        </div>
        <div class="right">
          <div class="panel">
            <div class="panel-header">
              <span>INSTALL IN 4 STEPS</span>
              <span class="pill-ok">5-LAYER VERIFIED</span>
            </div>
            <div class="list-row"><span>1. Download verified APK (~27 MB)</span><span class="check">✓</span></div>
            <div class="list-row"><span>2. Allow browser install (once)</span><span class="check">✓</span></div>
            <div class="list-row"><span>3. Sign in for instant Cloud Sync</span><span class="check">✓</span></div>
            <div class="list-row"><span>4. Automatic 1-tap in-app updates</span><span class="check">✓</span></div>
            <div style="margin-top: 16px; padding: 14px 18px; border-radius: 12px; background: #0E7A43; text-align: center; font-size: 18px; font-weight: 800; color: #FFFFFF;">
              Download Latest APK → qualiadept.eu
            </div>
          </div>
        </div>
      </div>`
  },
  {
    files: ['og-istqb-simulator.jpg'],
    html: `
      <div class="canvas">
        <div class="grid-overlay"></div>
        <div class="left">
          <div class="brand-row">
            <div class="brand-logo">${LOGO_SVG}</div>
            <span class="brand-name">QualiAdept</span>
            <span class="domain-pill">qualiadept.eu</span>
          </div>
          <div class="badge badge-blue">OFFICIAL CTFL v4.0 · 100% FREE</div>
          <h1>ISTQB Exam<br/>Simulator.</h1>
          <p class="subtitle">3,880+ unique bilingual questions (RO &amp; EN), exact 40-question chapter blueprint, 60-minute timer, option strikethrough &amp; K1–K3 analytics.</p>
          <div class="chips">
            <span class="chip">40 Q / 60 min</span>
            <span class="chip">Pass ≥ 65% (26/40)</span>
            <span class="chip">K1 · K2 · K3</span>
          </div>
        </div>
        <div class="right">
          <div class="panel">
            <div class="panel-header">
              <span>OFFICIAL CTFL v4.0 BLUEPRINT</span>
              <span class="pill-ok">PASS ≥ 26/40</span>
            </div>
            <div class="bar-row"><div class="bar-meta"><span>Ch. 1 · Fundamentals of Testing</span><span>8 Q</span></div><div class="bar-track"><div class="bar-fill" style="width:73%"></div></div></div>
            <div class="bar-row"><div class="bar-meta"><span>Ch. 2 · Testing Throughout SDLC</span><span>6 Q</span></div><div class="bar-track"><div class="bar-fill" style="width:55%"></div></div></div>
            <div class="bar-row"><div class="bar-meta"><span>Ch. 3 · Static Testing</span><span>4 Q</span></div><div class="bar-track"><div class="bar-fill" style="width:36%"></div></div></div>
            <div class="bar-row"><div class="bar-meta"><span>Ch. 4 · Test Analysis &amp; Design (K3)</span><span>11 Q</span></div><div class="bar-track"><div class="bar-fill" style="width:100%"></div></div></div>
            <div class="bar-row"><div class="bar-meta"><span>Ch. 5 · Managing Test Activities</span><span>9 Q</span></div><div class="bar-track"><div class="bar-fill" style="width:82%"></div></div></div>
            <div class="bar-row"><div class="bar-meta"><span>Ch. 6 · Test Tools</span><span>2 Q</span></div><div class="bar-track"><div class="bar-fill" style="width:20%"></div></div></div>
          </div>
        </div>
      </div>`
  }
]

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })

for (const card of CARDS) {
  await page.setContent(`<!doctype html><html><head><style>${FONT_CSS}${BASE_CSS}</style></head><body>${card.html}</body></html>`)
  await page.evaluate(() => document.fonts.ready)
  for (const filename of card.files) {
    const outPath = path.join(OUT_DIR, filename)
    await page.screenshot({ path: outPath, type: 'jpeg', quality: 86 })
    const kb = (fs.statSync(outPath).size / 1024).toFixed(1)
    console.log(`[OG] Rendered ${filename} (1200x630, ${kb} KB)`)
  }
}

await browser.close()
