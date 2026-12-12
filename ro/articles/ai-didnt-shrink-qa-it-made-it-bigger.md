---
layout: page
---

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vitepress'

const router = useRouter()

onMounted(() => {
  if (router?.go) {
    router.go('/ro/articles/ai-nu-a-micsorat-qa-l-a-facut-mai-mare.html')
  } else {
    window.location.replace('/ro/articles/ai-nu-a-micsorat-qa-l-a-facut-mai-mare.html')
  }
})
</script>

<meta http-equiv="refresh" content="0; url=/ro/articles/ai-nu-a-micsorat-qa-l-a-facut-mai-mare.html">

<div style="padding: 3rem; text-align: center;">
  <p>Redirecționare către <a href="/ro/articles/ai-nu-a-micsorat-qa-l-a-facut-mai-mare.html">AI-ul nu a micșorat QA-ul. L-a făcut mai mare.</a>...</p>
</div>
