---
layout: page
---

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vitepress'

const router = useRouter()

onMounted(() => {
  if (router?.go) {
    router.go('/en/articles/santa-in-production-qa-testing.html')
  } else {
    window.location.replace('/en/articles/santa-in-production-qa-testing.html')
  }
})
</script>

<meta http-equiv="refresh" content="0; url=/en/articles/santa-in-production-qa-testing.html">

<div style="padding: 3rem; text-align: center;">
  <p>Redirecting to <a href="/en/articles/santa-in-production-qa-testing.html">Santa in Production: How Do You Test Delivering to 347 Million Homes in One Night?</a>...</p>
</div>
