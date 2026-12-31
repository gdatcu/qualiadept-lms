---
layout: page
---

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vitepress'

const router = useRouter()

onMounted(() => {
  if (router?.go) {
    router.go('/ro/articles/anul-nou-in-productie-testare-qa.html')
  } else {
    window.location.replace('/ro/articles/anul-nou-in-productie-testare-qa.html')
  }
})
</script>

<meta http-equiv="refresh" content="0; url=/ro/articles/anul-nou-in-productie-testare-qa.html">

<div style="padding: 3rem; text-align: center;">
  <p>Redirecționare către <a href="/ro/articles/anul-nou-in-productie-testare-qa.html">Anul Nou în producție: cum testezi un release pe care nu-l poți amâna?</a>...</p>
</div>
