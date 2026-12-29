---
layout: page
---

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vitepress'

const router = useRouter()

onMounted(() => {
  if (router?.go) {
    router.go('/ro/articles/virtual-threads-java-interviu.html')
  } else {
    window.location.replace('/ro/articles/virtual-threads-java-interviu.html')
  }
})
</script>

<meta http-equiv="refresh" content="0; url=/ro/articles/virtual-threads-java-interviu.html">

<div style="padding: 3rem; text-align: center;">
  <p>Redirecționare către <a href="/ro/articles/virtual-threads-java-interviu.html">O singură proprietate pornește virtual threads. Interviul începe după aceea.</a>...</p>
</div>
