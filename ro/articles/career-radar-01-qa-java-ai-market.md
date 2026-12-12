---
layout: page
---

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vitepress'

const router = useRouter()

onMounted(() => {
  if (router?.go) {
    router.go('/ro/articles/career-radar-01-piata-qa-java-ai.html')
  } else {
    window.location.replace('/ro/articles/career-radar-01-piata-qa-java-ai.html')
  }
})
</script>

<meta http-equiv="refresh" content="0; url=/ro/articles/career-radar-01-piata-qa-java-ai.html">

<div style="padding: 3rem; text-align: center;">
  <p>Redirecționare către <a href="/ro/articles/career-radar-01-piata-qa-java-ai.html">Career Radar #01: Ce crește și ce se răcește pentru inginerii QA, Java și AI</a>...</p>
</div>
