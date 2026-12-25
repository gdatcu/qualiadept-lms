---
layout: home
title: "QualiAdept — Cursuri de QA: ISTQB, testare manuală, API, SQL și automatizare"
description: "Învață QA cu George Datcu, intervievator tehnic cu 7 ani în QA automation: testare manuală, ISTQB CTFL v4.0, API, SQL, Playwright și Python, cu laboratoare în browser. 9 din 11 cursuri sunt complet gratuite."
---
<script setup>
if (typeof window !== 'undefined') {
  const params = new URLSearchParams(window.location.search)
  if (params.has('code') || params.has('state')) {
    setTimeout(() => {
      if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
        window.location.replace('/ro/')
      }
    }, 4000)
  } else {
    window.location.href = '/ro/'
  }
}
</script>
