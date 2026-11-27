---
layout: page
---

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vitepress'

const router = useRouter()

onMounted(() => {
  if (router?.go) {
    router.go('/en/articles/ai-didnt-shrink-qa-it-made-it-bigger')
  } else {
    window.location.replace('/en/articles/ai-didnt-shrink-qa-it-made-it-bigger')
  }
})
</script>

<meta http-equiv="refresh" content="0; url=/en/articles/ai-didnt-shrink-qa-it-made-it-bigger">

<div style="padding: 3rem; text-align: center;">
  <p>Redirecting to <a href="/en/articles/ai-didnt-shrink-qa-it-made-it-bigger">AI Didn't Shrink QA. It Made It Bigger.</a>...</p>
</div>
