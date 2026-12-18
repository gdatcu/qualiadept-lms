<template>
  <a
    class="qa-mobile-signup"
    :href="isEn ? '/en/auth.html?mode=register&src=header_mobile' : '/ro/auth.html?mode=register&src=header_mobile'"
  >{{ isEn ? 'Sign up' : 'Cont gratuit' }}</a>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vitepress'

// P1-4: free sign-up button in the mobile header. On desktop the menu already shows "Cont gratuit".
// The label matches the header link, and updateAuthUI() (utils.mjs) hides every
// /auth?mode=register link once the visitor is signed in, so this one is hidden too.
const route = useRoute()
const isEn = computed(() => String(route.path || '').startsWith('/en/'))
</script>

<style scoped>
.qa-mobile-signup {
  display: inline-flex;
  align-items: center;
  height: 32px;
  padding: 0 12px;
  margin-left: 6px;
  border-radius: 999px;
  background: #146EF5;
  color: #ffffff !important;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  text-decoration: none !important;
  transition: background 0.16s ease;
}

.qa-mobile-signup:hover {
  background: #0F5CD1;
}

@media (max-width: 359px) {
  .qa-mobile-signup {
    padding: 0 9px;
    font-size: 12px;
  }
}

/* Desktop and tablet: the header menu already has the sign-up link */
@media (min-width: 768px) {
  .qa-mobile-signup {
    display: none;
  }
}
</style>
