---
layout: page
---

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vitepress'

const router = useRouter()

onMounted(() => {
  if (router?.go) {
    router.go('/en/articles/10-real-world-qa-interview-scenarios')
  } else {
    window.location.replace('/en/articles/10-real-world-qa-interview-scenarios')
  }
})
</script>

<meta http-equiv="refresh" content="0; url=/en/articles/10-real-world-qa-interview-scenarios">

<div style="padding: 3rem; text-align: center;">
  <p>Redirecting to <a href="/en/articles/10-real-world-qa-interview-scenarios">10 Real-World QA Interview Scenarios (And How a Senior Answers, Not a Textbook)</a>...</p>
</div>
