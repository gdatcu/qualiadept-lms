import qrcode from 'qrcode-generator'
import { buildVerifyUrl } from './certificationClient.mjs'

function buildQrSvg(text) {
  try {
    const qr = qrcode(0, 'M')
    qr.addData(String(text || ''))
    qr.make()
    return qr.createSvgTag({ cellSize: 3, margin: 1, scalable: true })
  } catch {
    return ''
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

// P1-2b: QualiAdept wordmark (IBM Plex Sans, outlined), same file as /logo-wordmark.svg, inlined so the PDF works offline
const BRAND_WORDMARK_SVG = "<svg class=\"brand-wm\" role=\"img\" aria-label=\"QualiAdept\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"46 -752 5038 958\"><title>QualiAdept</title><path d=\"M532 70V178H435Q366 178 334 144Q301 111 301 50V8Q225 -4 169 -48Q113 -92 83 -168Q52 -244 52 -349Q52 -467 90 -548Q127 -628 196 -669Q265 -710 356 -710Q448 -710 516 -669Q585 -628 622 -548Q660 -467 660 -349Q660 -247 631 -172Q602 -98 550 -53Q498 -8 425 5V70ZM356 -105Q407 -105 443 -128Q480 -151 500 -194Q520 -236 520 -295V-403Q520 -463 500 -505Q480 -547 443 -570Q407 -593 356 -593Q307 -593 270 -570Q233 -547 213 -505Q192 -463 192 -403V-295Q192 -236 213 -194Q233 -151 270 -128Q307 -105 356 -105Z\" fill=\"#1262DC\"/><path d=\"M1074 0V-87H1069Q1056 -48 1022 -18Q988 12 923 12Q843 12 800 -41Q756 -95 756 -192V-522H884V-205Q884 -151 905 -122Q926 -94 972 -94Q997 -94 1021 -103Q1044 -112 1059 -130Q1074 -149 1074 -177V-522H1202V0Z\" fill=\"#14213D\"/><path d=\"M1791 0H1720Q1691 0 1669 -14Q1646 -27 1634 -53Q1621 -79 1621 -114V-125L1653 -90H1617Q1604 -40 1564 -14Q1523 12 1465 12Q1385 12 1342 -30Q1299 -73 1299 -142Q1299 -196 1325 -231Q1352 -266 1402 -284Q1452 -302 1522 -302H1611V-340Q1611 -383 1588 -408Q1565 -432 1514 -432Q1469 -432 1441 -413Q1414 -393 1395 -366L1319 -434Q1348 -479 1396 -507Q1444 -534 1523 -534Q1628 -534 1684 -486Q1739 -437 1739 -348V-102H1791ZM1611 -225H1529Q1479 -225 1454 -209Q1429 -192 1429 -161V-144Q1429 -113 1450 -97Q1471 -81 1508 -81Q1537 -81 1560 -89Q1583 -98 1597 -115Q1611 -132 1611 -156Z\" fill=\"#14213D\"/><path d=\"M2078 0H2009Q1944 0 1912 -33Q1881 -66 1881 -126V-740H2009V-102H2078Z\" fill=\"#14213D\"/><path d=\"M2225 -598Q2186 -598 2168 -616Q2150 -635 2150 -662V-682Q2150 -710 2168 -728Q2186 -746 2225 -746Q2264 -746 2282 -728Q2300 -710 2300 -682V-662Q2300 -635 2282 -616Q2264 -598 2225 -598ZM2161 0V-522H2289V0Z\" fill=\"#14213D\"/><path d=\"M3019 0H2882L2826 -178H2578L2523 0H2389L2623 -698H2787ZM2794 -291 2737 -467 2704 -578H2699L2666 -467L2610 -291Z\" fill=\"#1262DC\"/><path d=\"M3424 0V-87H3419Q3405 -42 3366 -15Q3327 12 3275 12Q3210 12 3164 -20Q3119 -52 3095 -113Q3071 -175 3071 -262Q3071 -349 3095 -410Q3119 -470 3164 -502Q3210 -534 3275 -534Q3327 -534 3366 -508Q3406 -481 3419 -436H3424V-740H3552V0ZM3316 -94Q3347 -94 3371 -104Q3396 -114 3410 -133Q3424 -152 3424 -179V-345Q3424 -370 3410 -389Q3396 -408 3371 -418Q3347 -429 3316 -429Q3267 -429 3236 -395Q3205 -362 3205 -306V-216Q3205 -161 3236 -128Q3267 -94 3316 -94Z\" fill=\"#14213D\"/><path d=\"M3897 12Q3820 12 3765 -22Q3710 -55 3681 -117Q3651 -178 3651 -262Q3651 -344 3680 -405Q3709 -467 3763 -500Q3817 -534 3893 -534Q3975 -534 4027 -498Q4080 -462 4105 -402Q4131 -343 4131 -271V-229H3784V-216Q3784 -160 3816 -125Q3848 -90 3911 -90Q3958 -90 3989 -111Q4020 -131 4044 -161L4113 -84Q4081 -41 4025 -14Q3970 12 3897 12ZM3895 -438Q3861 -438 3836 -422Q3811 -407 3798 -380Q3784 -352 3784 -316V-308H3998V-317Q3998 -354 3986 -381Q3974 -407 3951 -423Q3928 -438 3895 -438Z\" fill=\"#14213D\"/><path d=\"M4230 200V-522H4358V-436H4362Q4376 -481 4415 -508Q4455 -534 4506 -534Q4573 -534 4618 -502Q4663 -470 4687 -410Q4711 -349 4711 -262Q4711 -175 4687 -113Q4663 -52 4618 -20Q4573 12 4506 12Q4455 12 4416 -15Q4377 -42 4362 -87H4358V200ZM4465 -94Q4515 -94 4546 -128Q4577 -161 4577 -216V-306Q4577 -362 4546 -395Q4515 -429 4465 -429Q4435 -429 4410 -418Q4386 -408 4372 -389Q4358 -370 4358 -345V-179Q4358 -152 4372 -133Q4386 -114 4410 -104Q4435 -94 4465 -94Z\" fill=\"#14213D\"/><path d=\"M5071 0H4979Q4913 0 4879 -35Q4844 -69 4844 -133V-421H4767V-522H4807Q4836 -522 4846 -536Q4857 -549 4857 -576V-665H4972V-522H5079V-421H4972V-102H5071Z\" fill=\"#14213D\"/></svg>"

/**
 * Build print-ready A4 landscape HTML for a verified QualiAdept certificate.
 * Uses zero Supabase Storage egress; verification truth always lives at /verify?id=...
 */
export function buildCertificatePrintHtml(cert, lang = 'ro') {
  const isEn = lang === 'en'
  const title = isEn ? (cert.course_title_en || cert.course_title_ro) : (cert.course_title_ro || cert.course_title_en)
  const skills = isEn ? (cert.skills_en || []) : (cert.skills_ro || [])
  const disclaimer = isEn ? (cert.disclaimer_en || '') : (cert.disclaimer_ro || '')
  const verifyUrl = buildVerifyUrl(cert.certificate_code, lang)
  const qrSvg = buildQrSvg(verifyUrl)
  const issuedDate = cert.issued_at
    ? new Date(cert.issued_at).toLocaleDateString(isEn ? 'en-US' : 'ro-RO', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : ''

  const tierLabel = cert.tier === 'pro'
    ? (isEn ? 'VERIFIED PRACTICAL CERTIFICATION · PRO' : 'CERTIFICARE PRACTICĂ VERIFICATĂ · PRO')
    : (isEn ? 'CERTIFICATE OF COMPLETION & SKILL ASSESSMENT' : 'CERTIFICAT DE ABSOLVIRE ȘI EVALUARE COMPETENȚE')

  const skillsHtml = skills
    .map((s) => `<span class="skill-pill">${escapeHtml(s)}</span>`)
    .join('')

  return `<!DOCTYPE html>
<html lang="${isEn ? 'en' : 'ro'}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(cert.certificate_code)} — QualiAdept</title>
  <style>
    @page { size: A4 landscape; margin: 12mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif;
      background: #f4f7fb;
      color: #0f172a;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
    }
    .cert-sheet {
      width: 273mm;
      min-height: 186mm;
      background: #ffffff;
      border: 2px solid #0b6bb8;
      border-radius: 14px;
      padding: 16mm 18mm;
      position: relative;
      box-shadow: 0 18px 50px rgba(15, 23, 42, 0.12);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .cert-sheet::before {
      content: "";
      position: absolute;
      inset: 6px;
      border: 1px solid rgba(11, 107, 184, 0.25);
      border-radius: 10px;
      pointer-events: none;
    }
    .header { display: flex; justify-content: space-between; align-items: center; }
    .brand { line-height: 0; }
    .brand-wm { height: 26px; width: auto; display: block; }
    .tier-badge {
      background: #e0f2fe;
      color: #0369a1;
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
    }
    .main { text-align: center; margin: 8mm 0; }
    .subtitle { font-size: 13px; text-transform: uppercase; letter-spacing: 0.14em; color: #64748b; margin-bottom: 6px; }
    .holder { font-size: 36px; font-weight: 800; color: #0f172a; margin: 6px 0 10px; }
    .course { font-size: 20px; font-weight: 700; color: #0b6bb8; margin: 4px 0 14px; }
    .metrics {
      display: inline-flex;
      gap: 20px;
      padding: 8px 20px;
      border-radius: 10px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      font-size: 13px;
      color: #334155;
      margin-bottom: 14px;
    }
    .metrics strong { color: #0f172a; }
    .skills-wrap { display: flex; flex-wrap: wrap; gap: 7px; justify-content: center; max-width: 220mm; margin: 0 auto; }
    .skill-pill {
      font-size: 11.5px;
      padding: 4px 11px;
      border-radius: 999px;
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      color: #1e293b;
      font-weight: 600;
    }
    .footer {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      border-top: 1px solid #e2e8f0;
      padding-top: 10px;
      font-size: 11.5px;
      color: #475569;
    }
    .verify-box { display: flex; align-items: center; gap: 12px; text-align: left; }
    .qr-frame {
      width: 66px;
      height: 66px;
      padding: 4px;
      border-radius: 8px;
      border: 1px solid #cbd5e1;
      background: #ffffff;
      flex-shrink: 0;
    }
    .qr-frame svg { width: 100%; height: 100%; display: block; }
    .verify-code { font-family: Consolas, monospace; font-size: 13px; font-weight: 700; color: #0f172a; }
    .verify-url { font-size: 10.5px; color: #0b6bb8; word-break: break-all; }
    .sig-box { text-align: right; }
    .sig-name { font-size: 14px; font-weight: 700; color: #0f172a; }
    .disclaimer { font-size: 9.5px; color: #64748b; text-align: center; margin-top: 8px; }
    @media print {
      body { background: #fff; }
      .cert-sheet { box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="cert-sheet">
    <div class="header">
      <div class="brand">${BRAND_WORDMARK_SVG}</div>
      <div class="tier-badge">${escapeHtml(tierLabel)}</div>
    </div>

    <div class="main">
      <div class="subtitle">${isEn ? 'This certifies that' : 'Se certifică faptul că'}</div>
      <div class="holder">${escapeHtml(cert.holder_name)}</div>
      <div class="subtitle">${isEn ? 'has successfully completed the curriculum and passed the verified assessment for' : 'a parcurs programa și a promovat evaluarea verificată pentru cursul'}</div>
      <div class="course">${escapeHtml(title)}</div>

      <div class="metrics">
        <span><strong>${escapeHtml(cert.hours_invested)}h</strong> ${isEn ? 'Verified Curriculum' : 'Ore Curriculă Verificată'}</span>
        <span>•</span>
        <span><strong>${escapeHtml(cert.exam_score_pct)}%</strong> ${isEn ? 'Exam Score' : 'Scor Examen'}</span>
        ${cert.practical_total_count > 0 ? `<span>•</span><span><strong>${escapeHtml(cert.practical_passed_count)}/${escapeHtml(cert.practical_total_count)}</strong> ${isEn ? 'Practical Challenges' : 'Provocări Practice'}</span>` : ''}
        ${cert.labs_completed > 0 ? `<span>•</span><span><strong>${escapeHtml(cert.labs_completed)}</strong> ${isEn ? 'Course Labs' : 'Lab-uri Curs'}</span>` : ''}
        <span>•</span>
        <span>${isEn ? 'Issued' : 'Emis la'}: <strong>${escapeHtml(issuedDate)}</strong></span>
      </div>

      <div class="skills-wrap">${skillsHtml}</div>
    </div>

    <div>
      <div class="footer">
        <div class="verify-box">
          ${qrSvg ? `<div class="qr-frame" aria-label="QR Verification Code">${qrSvg}</div>` : ''}
          <div>
            <div>${isEn ? 'Certificate ID' : 'ID Certificat'}: <span class="verify-code">${escapeHtml(cert.certificate_code)}</span></div>
            <div class="verify-url">${isEn ? 'Verify authenticity at:' : 'Verifică autenticitatea la:'} ${escapeHtml(verifyUrl)}</div>
          </div>
        </div>
        <div class="sig-box">
          <div class="sig-name">George Datcu</div>
          <div>${isEn ? 'Founder & Lead QA Architect · QualiAdept' : 'Fondator & Lead QA Architect · QualiAdept'}</div>
        </div>
      </div>
      <div class="disclaimer">${escapeHtml(disclaimer)}</div>
    </div>
  </div>
</body>
</html>`
}

// P1-7 (20 Dec 2026): print from a hidden frame on the same page.
// The old version opened a new tab with 'noopener'. Browsers then return null, so the code
// thought the pop-up was blocked, threw the certificate away and never printed.
// A frame needs no pop-up permission; the browser's print window offers "Save as PDF".
export function openPrintableCertificate(cert, lang = 'ro') {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !cert) return false
  const html = buildCertificatePrintHtml(cert, lang)
  document.querySelectorAll('iframe[data-qa-print-frame]').forEach((old) => old.remove())
  const frame = document.createElement('iframe')
  frame.setAttribute('data-qa-print-frame', '')
  frame.setAttribute('aria-hidden', 'true')
  frame.setAttribute('tabindex', '-1')
  frame.title = cert.certificate_code || 'QualiAdept'
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;'
  frame.addEventListener('load', () => {
    setTimeout(() => {
      try {
        frame.contentWindow.focus()
        frame.contentWindow.print()
      } catch {}
    }, 250)
  }, { once: true })
  frame.srcdoc = html
  document.body.appendChild(frame)
  return true
}
