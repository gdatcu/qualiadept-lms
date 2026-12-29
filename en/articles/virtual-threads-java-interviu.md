---
layout: page
---

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vitepress'

const router = useRouter()

onMounted(() => {
  if (router?.go) {
    router.go('/en/articles/java-virtual-threads-interview.html')
  } else {
    window.location.replace('/en/articles/java-virtual-threads-interview.html')
  }
})
</script>

<meta http-equiv="refresh" content="0; url=/en/articles/java-virtual-threads-interview.html">

<div style="padding: 3rem; text-align: center;">
  <p>Redirecting to <a href="/en/articles/java-virtual-threads-interview.html">One Property Turns On Virtual Threads. The Interview Starts After That.</a>...</p>
</div>
