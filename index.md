---
layout: home
title: "QualiAdept LMS — Platforma Interactivă de QA Automation, Playwright, Python, Linux & AI"
description: "Transformă-ți cariera în IT și Software Testing alături de Mr. QA Wizard 🧙‍♂️ și Nova 🤖: cursuri practice, compilatoare Python & Java/Kotlin în browser, terminal Linux și articole QA."
---
<script setup>
if (typeof window !== 'undefined') {
  const params = new URLSearchParams(window.location.search)
  if (params.has('code') || params.has('state')) {
    setTimeout(() => {
      if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
        window.location.replace('/ro/')
      }
    }, 1500)
  } else {
    window.location.href = '/ro/'
  }
}
</script>
