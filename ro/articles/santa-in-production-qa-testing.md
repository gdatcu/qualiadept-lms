---
layout: page
---

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vitepress'

const router = useRouter()

onMounted(() => {
  if (router?.go) {
    router.go('/ro/articles/mos-craciun-in-productie-testare-qa.html')
  } else {
    window.location.replace('/ro/articles/mos-craciun-in-productie-testare-qa.html')
  }
})
</script>

<meta http-equiv="refresh" content="0; url=/ro/articles/mos-craciun-in-productie-testare-qa.html">

<div style="padding: 3rem; text-align: center;">
  <p>Redirecționare către <a href="/ro/articles/mos-craciun-in-productie-testare-qa.html">Moș Crăciun în producție: cum testezi o livrare de 347 de milioane de case într-o singură noapte</a>...</p>
</div>
