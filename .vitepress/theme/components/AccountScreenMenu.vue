<template>
  <div v-if="user" class="qa-account-screen" data-testid="account-screen-menu">
    <p class="qa-account-screen-h">{{ links.labels.title }}</p>
    <p v-if="user.firstName" class="qa-account-screen-name" data-testid="account-screen-name">{{ user.firstName }}</p>
    <p class="qa-account-screen-email">{{ user.email || user.name || 'Student' }}</p>
    <a class="qa-account-screen-link" :href="links.certificates">{{ links.labels.certificates }}</a>
    <a class="qa-account-screen-link" :href="links.delete">{{ links.labels.delete }}</a>
    <a class="qa-account-screen-link" :href="links.logout">{{ links.labels.logout }}</a>
  </div>
</template>

<script setup>
// Google Play sprint item 2 (23 Dec 2026): the account links in the mobile menu, which is also the
// Android app's menu. Same links as the desktop badge menu (accountLinks in utils.mjs).
// P2-3 follow-up (a), 31 Dec 2026: like the desktop badge, the first name (Kinde given_name) with the e-mail
// below it; without a first name it shows the e-mail only, as before.
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vitepress'
import { getAuthenticatedUser } from '../cloudProgressSync.mjs'
import { accountLinks } from '../utils.mjs'

const route = useRoute()
const links = computed(() => accountLinks((route.path || '').startsWith('/en/')))
const user = ref(null)

function refresh() {
  user.value = getAuthenticatedUser()
}

onMounted(() => {
  refresh()
  window.addEventListener('qualiadept-sync-status', refresh)
})

onBeforeUnmount(() => {
  window.removeEventListener('qualiadept-sync-status', refresh)
})
</script>

<style scoped>
.qa-account-screen { margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--vp-c-divider); }
.qa-account-screen-h { margin: 0; font-size: 12px; font-weight: 700; line-height: 20px; color: var(--qa-ink-3); }
.qa-account-screen-name { margin: 4px 0 0; font-size: 15px; font-weight: 600; line-height: 22px; color: var(--vp-c-text-1); overflow-wrap: anywhere; }
.qa-account-screen-email { margin: 0 0 4px; font-size: 13px; line-height: 20px; color: var(--qa-ink-3); overflow-wrap: anywhere; }
.qa-account-screen-link {
  display: block;
  padding: 12px 0 11px;
  border-bottom: 1px solid var(--vp-c-divider);
  font-size: 14px;
  font-weight: 500;
  line-height: 24px;
  color: var(--vp-c-text-1);
  text-decoration: none;
}
.qa-account-screen-link:hover { color: var(--vp-c-brand-1); }
</style>
