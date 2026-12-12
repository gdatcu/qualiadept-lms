---
layout: page
---

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vitepress'

const router = useRouter()

onMounted(() => {
  if (router?.go) {
    router.go('/en/articles/career-radar-01-qa-java-ai-market.html')
  } else {
    window.location.replace('/en/articles/career-radar-01-qa-java-ai-market.html')
  }
})
</script>

<meta http-equiv="refresh" content="0; url=/en/articles/career-radar-01-qa-java-ai-market.html">

<div style="padding: 3rem; text-align: center;">
  <p>Redirecting to <a href="/en/articles/career-radar-01-qa-java-ai-market.html">Career Radar #01: What's Rising and What's Cooling for QA, Java and AI Engineers</a>...</p>
</div>
