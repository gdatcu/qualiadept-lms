---
title: Ștergerea contului · Delete your account — QualiAdept
description: Ștergerea contului QualiAdept · How to delete your QualiAdept account (website and Android app).
aside: false
---

<script setup>
// Google Play sprint item 2: the one link in the Play listing. Opens the page in the browser's
// language (Romanian -> /ro/, anything else -> /en/); without the redirect, both links stay below.
import { onMounted } from 'vue'

onMounted(() => {
  const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']
  const isRo = String(langs[0] || '').toLowerCase().startsWith('ro')
  window.location.replace(isRo ? '/ro/delete-account.html' : '/en/delete-account.html')
})
</script>

# Ștergerea contului · Delete your account

Aplicația QualiAdept și site-ul qualiadept.eu, operate de DATCU GEORGE-CRISTIAN PFA.
The QualiAdept app and the qualiadept.eu website, operated by DATCU GEORGE-CRISTIAN PFA.

- [Română: Ștergerea contului QualiAdept](/ro/delete-account.html)
- [English: Delete your QualiAdept account](/en/delete-account.html)
