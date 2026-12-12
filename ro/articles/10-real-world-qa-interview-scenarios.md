---
layout: page
---

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vitepress'

const router = useRouter()

onMounted(() => {
  if (router?.go) {
    router.go('/ro/articles/10-scenarii-interviu-qa-raspunsuri-senior.html')
  } else {
    window.location.replace('/ro/articles/10-scenarii-interviu-qa-raspunsuri-senior.html')
  }
})
</script>

<meta http-equiv="refresh" content="0; url=/ro/articles/10-scenarii-interviu-qa-raspunsuri-senior.html">

<div style="padding: 3rem; text-align: center;">
  <p>Redirecționare către <a href="/ro/articles/10-scenarii-interviu-qa-raspunsuri-senior.html">10 scenarii reale de interviu QA (și cum răspunde un senior, nu un manual)</a>...</p>
</div>
