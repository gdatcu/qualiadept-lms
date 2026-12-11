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

/**
 * Build print-ready A4 landscape HTML for a verified QualiAdept Academy certificate.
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
  <title>${escapeHtml(cert.certificate_code)} — QualiAdept Academy</title>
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
    .brand { font-size: 20px; font-weight: 800; color: #0b6bb8; letter-spacing: -0.02em; }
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
      <div class="brand">QualiAdept Academy</div>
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

export function openPrintableCertificate(cert, lang = 'ro') {
  if (typeof window === 'undefined' || !cert) return false
  const html = buildCertificatePrintHtml(cert, lang)
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const blobUrl = URL.createObjectURL(blob)
  const popup = window.open(blobUrl, '_blank', 'noopener,noreferrer')
  if (!popup) {
    URL.revokeObjectURL(blobUrl)
    return false
  }
  setTimeout(() => {
    try { popup.print() } catch {}
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000)
  }, 400)
  return true
}
