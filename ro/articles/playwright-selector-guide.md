---
layout: page
---

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vitepress'

const router = useRouter()

onMounted(() => {
  if (router?.go) {
    router.go('/ro/articles/ghid-selectoare-playwright.html')
  } else {
    window.location.replace('/ro/articles/ghid-selectoare-playwright.html')
  }
})
</script>

<meta http-equiv="refresh" content="0; url=/ro/articles/ghid-selectoare-playwright.html">

<div style="padding: 3rem; text-align: center;">
  <p>Redirecționare către <a href="/ro/articles/ghid-selectoare-playwright.html">Ghid Complet: Cum să alegi cele mai robuste selectoare în Playwright</a>...</p>
</div>
