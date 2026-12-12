---
layout: page
---

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vitepress'

const router = useRouter()

onMounted(() => {
  if (router?.go) {
    router.go('/ro/articles/plan-studiu-istqb-ctfl-30-zile.html')
  } else {
    window.location.replace('/ro/articles/plan-studiu-istqb-ctfl-30-zile.html')
  }
})
</script>

<meta http-equiv="refresh" content="0; url=/ro/articles/plan-studiu-istqb-ctfl-30-zile.html">

<div style="padding: 3rem; text-align: center;">
  <p>Redirecționare către <a href="/ro/articles/plan-studiu-istqb-ctfl-30-zile.html">Cum treci examenul ISTQB CTFL v4.0 din prima: plan de studiu pe 30 de zile</a>...</p>
</div>
