---
layout: page
---

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vitepress'

const router = useRouter()

onMounted(() => {
  if (router?.go) {
    router.go('/en/articles/istqb-ctfl-30-day-study-plan.html')
  } else {
    window.location.replace('/en/articles/istqb-ctfl-30-day-study-plan.html')
  }
})
</script>

<meta http-equiv="refresh" content="0; url=/en/articles/istqb-ctfl-30-day-study-plan.html">

<div style="padding: 3rem; text-align: center;">
  <p>Redirecting to <a href="/en/articles/istqb-ctfl-30-day-study-plan.html">How to Pass the ISTQB CTFL v4.0 Exam on Your First Try: A 30-Day Study Plan</a>...</p>
</div>
