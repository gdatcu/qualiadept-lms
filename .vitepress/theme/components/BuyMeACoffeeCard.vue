<template>
  <aside
    v-if="shouldRender"
    class="qa-bmc-card qa-play-hide"
    :class="[`variant-${variant}`, { 'is-passed': variant === 'simulator' && passed }]"
    :aria-label="isEn ? 'Support QualiAdept' : 'Susține QualiAdept'"
  >
    <!-- VARIANT 0: STICKY RIGHT-SIDEBAR MINI CARD (EVERY LESSON & ARTICLE) -->
    <template v-if="variant === 'aside'">
      <div class="bmc-aside-head">
        <span class="bmc-aside-icon" aria-hidden="true">
          <svg viewBox="0 0 28 28" fill="none" width="16" height="16">
            <path d="M9 7.2C9 5.6 10.2 5 10.2 3.6" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            <path d="M14 6.8C14 5.1 15.2 4.4 15.2 3" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            <path d="M5.5 10.5H19.5V16.8C19.5 20.5 16.5 23.5 12.8 23.5H12.2C8.5 23.5 5.5 20.5 5.5 16.8V10.5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
            <path d="M19.5 12.2H21.2C22.8 12.2 24 13.4 24 15C24 16.6 22.8 17.8 21.2 17.8H19.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </span>
        <strong class="bmc-aside-title">{{ copy.asideTitle }}</strong>
      </div>
      <p class="bmc-aside-desc">{{ copy.asideDesc }}</p>
      <a
        :href="BUY_ME_A_COFFEE_URL"
        target="_blank"
        rel="noopener noreferrer"
        class="bmc-aside-btn"
      >
        {{ copy.asideCta }}
      </a>
      <a
        :href="BUY_ME_A_COFFEE_SHOP_URL"
        target="_blank"
        rel="noopener noreferrer"
        class="bmc-aside-shop"
      >
        {{ copy.asideShopCta }}
      </a>
    </template>

    <!-- VARIANT 1: FULL HOMEPAGE COMMUNITY BANNER -->
    <template v-else-if="variant === 'banner'">
      <div class="bmc-banner-inner">
        <div class="bmc-banner-left">
          <div class="bmc-kicker-row">
            <span class="bmc-kicker">{{ copy.kicker }}</span>
          </div>
          <h2 class="bmc-banner-title">{{ copy.bannerTitle }}</h2>
          <p class="bmc-banner-desc">{{ copy.bannerDesc }}</p>
          <div class="bmc-trust-pills">
            <span v-for="pill in copy.trustPills" :key="pill" class="bmc-pill">
              <span class="pill-dot" aria-hidden="true"></span>
              {{ pill }}
            </span>
          </div>
        </div>

        <div class="bmc-banner-right">
          <div class="bmc-coffee-widget">
            <div class="bmc-cup-badge" aria-hidden="true">
              <svg viewBox="0 0 28 28" fill="none" class="bmc-svg-lg">
                <path d="M8.5 7.2C8.5 5.6 9.8 5 9.8 3.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                <path d="M13 6.8C13 5.1 14.3 4.4 14.3 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                <path d="M17.4 7.2C17.4 5.6 18.7 5 18.7 3.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                <path d="M5.5 10.5H19.5V16.8C19.5 20.5 16.5 23.5 12.8 23.5H12.2C8.5 23.5 5.5 20.5 5.5 16.8V10.5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
                <path d="M19.5 12.2H21.2C22.8 12.2 24 13.4 24 15C24 16.6 22.8 17.8 21.2 17.8H19.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                <path d="M4.5 25.5H20.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
            </div>
            <div class="bmc-handle">@qualiadept</div>
            <a
              :href="BUY_ME_A_COFFEE_URL"
              target="_blank"
              rel="noopener noreferrer"
              class="bmc-cta-btn bmc-cta-full"
            >
              <span>{{ copy.bannerCta }}</span>
              <span class="bmc-arrow" aria-hidden="true">↗</span>
            </a>
            <a
              :href="BUY_ME_A_COFFEE_SHOP_URL"
              target="_blank"
              rel="noopener noreferrer"
              class="bmc-shop-link"
            >
              {{ copy.bannerShopCta }}
            </a>
            <span class="bmc-secure-note">{{ copy.bannerNote }}</span>
          </div>
        </div>
      </div>
    </template>

    <!-- VARIANT 2 & 3: COMPACT CONTEXTUAL CARD (SIMULATOR RESULTS OR DOC FOOTER) -->
    <template v-else>
      <div class="bmc-compact-inner">
        <div class="bmc-compact-icon" aria-hidden="true">
          <svg viewBox="0 0 28 28" fill="none" class="bmc-svg-sm">
            <path d="M9 7.2C9 5.6 10.2 5 10.2 3.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
            <path d="M14 6.8C14 5.1 15.2 4.4 15.2 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
            <path d="M5.5 10.5H19.5V16.8C19.5 20.5 16.5 23.5 12.8 23.5H12.2C8.5 23.5 5.5 20.5 5.5 16.8V10.5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
            <path d="M19.5 12.2H21.2C22.8 12.2 24 13.4 24 15C24 16.6 22.8 17.8 21.2 17.8H19.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </div>

        <div class="bmc-compact-copy">
          <span class="bmc-kicker-sm">
            {{ variant === 'simulator'
              ? (passed ? copy.simPassKicker : copy.simStudyKicker)
              : copy.docKicker
            }}
          </span>
          <h3 class="bmc-compact-title">
            {{ variant === 'simulator'
              ? (passed ? copy.simPassTitle : copy.simStudyTitle)
              : copy.docTitle
            }}
          </h3>
          <p class="bmc-compact-desc">
            {{ variant === 'simulator'
              ? (passed ? copy.simPassDesc : copy.simStudyDesc)
              : copy.docDesc
            }}
          </p>
        </div>

        <div class="bmc-compact-action">
          <a
            :href="BUY_ME_A_COFFEE_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="bmc-cta-btn"
          >
            <span>{{ copy.compactCta }}</span>
            <span class="bmc-arrow" aria-hidden="true">↗</span>
          </a>
          <a
            v-if="variant === 'simulator'"
            :href="BUY_ME_A_COFFEE_SHOP_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="bmc-secondary-btn"
          >
            <span>{{ copy.simWorkbookCta }}</span>
            <span class="bmc-arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </template>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vitepress'
import { BUY_ME_A_COFFEE_URL, BUY_ME_A_COFFEE_SHOP_URL, SUPPORT_COPY } from '../supportConfig.mjs'

const props = defineProps({
  variant: {
    type: String,
    default: 'doc', // 'banner' | 'simulator' | 'doc' | 'aside'
    validator: (v) => ['banner', 'simulator', 'doc', 'aside'].includes(v)
  },
  lang: {
    type: String,
    default: ''
  },
  passed: {
    type: Boolean,
    default: false
  }
})

const route = useRoute()

const isEn = computed(() => {
  if (props.lang) return props.lang === 'en'
  return (route.path || '').startsWith('/en/')
})

const copy = computed(() => (isEn.value ? SUPPORT_COPY.en : SUPPORT_COPY.ro))

// Auto-scope for doc-after and aside-top slots:
// Render on free course sessions, syllabi, and individual technical articles (never on premium courses).
const shouldRender = computed(() => {
  if (props.variant !== 'doc' && props.variant !== 'aside') return true
  const p = (route.path || '').toLowerCase()
  if (p.includes('/istqb-simulator') || p.includes('/auth') || p.includes('/sessions/premium/')) return false
  // P1-5: course pages (/syllabus) keep only the course's own actions; the aside support box stays on lessons
  if (props.variant === 'aside' && p.includes('/syllabus')) return false
  // P1-6: lessons show one discreet support line at the end (LessonEnd) instead of the boxes
  if (p.includes('/sessions/') && !p.includes('/syllabus')) return false
  if (p.includes('/sessions/')) return true
  if (p.includes('/articles/')) {
    const trimmed = p.replace(/\.html$/, '').replace(/\/$/, '')
    return !trimmed.endsWith('/articles')
  }
  return false
})
</script>

<style scoped>
.qa-bmc-card {
  --bmc-amber: #d97706;
  --bmc-amber-bright: #f59e0b;
  --bmc-amber-soft: rgba(245, 158, 11, 0.12);
  --bmc-amber-border: rgba(217, 119, 6, 0.28);
  font-family: 'Plus Jakarta Sans', var(--vp-font-family-base), sans-serif;
}

.dark .qa-bmc-card {
  --bmc-amber: #fbbf24;
  --bmc-amber-bright: #f59e0b;
  --bmc-amber-soft: rgba(251, 191, 36, 0.12);
  --bmc-amber-border: rgba(251, 191, 36, 0.26);
}

/* ============================================================
   VARIANT 0: STICKY RIGHT-SIDEBAR MINI CARD (ASIDE)
   ============================================================ */
.variant-aside {
  margin-top: 0;
  margin-bottom: 18px;
  padding: 12px 13px;
  border-radius: 12px;
  border: 1px solid var(--bmc-amber-border);
  background:
    radial-gradient(ellipse 80% 70% at 100% 0%, rgba(245, 158, 11, 0.13), transparent 70%),
    var(--qa-surface-card, var(--vp-c-bg-soft));
}

.bmc-aside-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.bmc-aside-icon {
  width: 26px;
  height: 26px;
  border-radius: 7px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--bmc-amber-soft);
  border: 1px solid var(--bmc-amber-border);
  color: var(--bmc-amber);
  flex-shrink: 0;
}

.bmc-aside-title {
  font-family: 'Bricolage Grotesque', sans-serif;
  font-size: 13px;
  font-weight: 800;
  color: var(--vp-c-text-1);
}

.bmc-aside-desc {
  margin: 0 0 11px !important;
  font-size: 12px !important;
  line-height: 1.48 !important;
  color: var(--vp-c-text-2) !important;
}

.bmc-aside-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 34px;
  border-radius: 8px;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: #0b1220 !important;
  font-weight: 800;
  font-size: 12.5px;
  text-decoration: none !important;
  transition: transform 0.15s ease, filter 0.15s ease;
}

.bmc-aside-btn:hover {
  transform: translateY(-1px);
  filter: brightness(1.05);
}

.bmc-aside-shop {
  display: block;
  margin-top: 9px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--qa-cobalt, #146ef5) !important;
  text-decoration: none !important;
  text-align: center;
  line-height: 1.35;
}

.bmc-aside-shop:hover {
  text-decoration: underline !important;
}

/* ============================================================
   VARIANT 1: HOMEPAGE COMMUNITY BANNER
   ============================================================ */
.variant-banner {
  border-radius: 20px;
  border: 1px solid var(--bmc-amber-border);
  background:
    radial-gradient(ellipse 55% 75% at 96% 10%, rgba(245, 158, 11, 0.13), transparent 65%),
    radial-gradient(ellipse 45% 60% at 4% 95%, rgba(20, 110, 245, 0.08), transparent 60%),
    var(--qa-surface-card, var(--vp-c-bg-soft));
  padding: 28px;
  box-shadow: var(--qa-shadow-md, 0 12px 30px -16px rgba(15, 23, 42, 0.14));
}

@media (min-width: 900px) {
  .variant-banner {
    padding: 36px 40px;
  }
}

.bmc-banner-inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 28px;
  align-items: center;
}

@media (min-width: 900px) {
  .bmc-banner-inner {
    grid-template-columns: minmax(0, 1.35fr) minmax(280px, 0.85fr);
    gap: 40px;
  }
}

.bmc-kicker {
  display: inline-block;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--bmc-amber);
  background: var(--bmc-amber-soft);
  border: 1px solid var(--bmc-amber-border);
  padding: 4px 10px;
  border-radius: 6px;
}

.bmc-banner-title {
  margin: 14px 0 0 !important;
  border: none !important;
  padding: 0 !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: clamp(1.5rem, 2.5vw, 2.05rem) !important;
  font-weight: 800 !important;
  line-height: 1.14 !important;
  letter-spacing: -0.025em !important;
  color: var(--vp-c-text-1) !important;
}

.bmc-banner-desc {
  margin: 12px 0 0;
  font-size: 15px;
  line-height: 1.66;
  color: var(--vp-c-text-2);
  max-width: 610px;
}

.bmc-trust-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 18px;
}

.bmc-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--vp-c-text-2);
  background: var(--qa-surface-recessed, var(--vp-c-bg-alt));
  border: 1px solid var(--qa-border-subtle, var(--vp-c-divider));
  padding: 5px 10px;
  border-radius: 7px;
}

.pill-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10b981;
}

.bmc-coffee-widget {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 11px;
  padding: 24px 22px;
  border-radius: 16px;
  background: var(--qa-surface-recessed, var(--vp-c-bg-alt));
  border: 1px solid var(--qa-border-subtle, var(--vp-c-divider));
}

.bmc-cup-badge {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: #ffffff;
  box-shadow: 0 10px 22px -10px rgba(217, 119, 6, 0.7);
}

.bmc-svg-lg {
  width: 28px;
  height: 28px;
}

.bmc-handle {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--vp-c-text-2);
}

.bmc-shop-link {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--qa-cobalt, #146ef5) !important;
  text-decoration: none !important;
}

.bmc-shop-link:hover {
  text-decoration: underline !important;
}

.bmc-secure-note {
  font-size: 11.5px;
  color: var(--vp-c-text-3);
  line-height: 1.4;
}

/* ============================================================
   CTA BUTTONS (SHARED)
   ============================================================ */
.bmc-cta-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 20px;
  border-radius: 10px;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: #0b1220 !important;
  font-weight: 800;
  font-size: 14px;
  text-decoration: none !important;
  white-space: nowrap;
  box-shadow: 0 10px 22px -10px rgba(217, 119, 6, 0.65);
  transition: transform 0.16s ease, box-shadow 0.16s ease, filter 0.16s ease;
}

.bmc-cta-btn:hover {
  transform: translateY(-2px);
  filter: brightness(1.04);
  box-shadow: 0 14px 26px -10px rgba(217, 119, 6, 0.78);
}

.bmc-secondary-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 40px;
  padding: 0 16px;
  border-radius: 10px;
  border: 1px solid rgba(16, 185, 129, 0.4);
  background: rgba(16, 185, 129, 0.1);
  color: #059669 !important;
  font-weight: 700;
  font-size: 13px;
  text-decoration: none !important;
  white-space: nowrap;
  transition: background 0.16s ease, border-color 0.16s ease, transform 0.16s ease;
}

.dark .bmc-secondary-btn {
  color: #6ee7b7 !important;
}

.bmc-secondary-btn:hover {
  background: rgba(16, 185, 129, 0.18);
  border-color: #10b981;
  transform: translateY(-1px);
}

.bmc-cta-full {
  width: 100%;
  height: 46px;
}

.bmc-arrow {
  font-size: 15px;
  font-weight: 800;
  line-height: 1;
}

/* ============================================================
   VARIANT 2 & 3: COMPACT (SIMULATOR RESULTS & DOC FOOTER)
   ============================================================ */
.variant-simulator,
.variant-doc {
  margin-top: 28px;
  border-radius: 16px;
  border: 1px solid var(--bmc-amber-border);
  background:
    radial-gradient(ellipse 45% 90% at 100% 0%, rgba(245, 158, 11, 0.11), transparent 70%),
    var(--qa-surface-card, var(--vp-c-bg-soft));
  padding: 20px 22px;
}

.variant-simulator.is-passed {
  border-color: rgba(16, 185, 129, 0.35);
  background:
    radial-gradient(ellipse 45% 90% at 100% 0%, rgba(245, 158, 11, 0.13), transparent 70%),
    radial-gradient(ellipse 40% 90% at 0% 100%, rgba(16, 185, 129, 0.08), transparent 70%),
    var(--qa-surface-card, var(--vp-c-bg-soft));
}

.variant-doc {
  margin-top: 40px;
  margin-bottom: 12px;
}

.bmc-compact-inner {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: flex-start;
}

@media (min-width: 720px) {
  .bmc-compact-inner {
    flex-direction: row;
    align-items: center;
    gap: 20px;
  }
}

.bmc-compact-icon {
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--bmc-amber-soft);
  border: 1px solid var(--bmc-amber-border);
  color: var(--bmc-amber);
}

.bmc-svg-sm {
  width: 24px;
  height: 24px;
}

.bmc-compact-copy {
  flex: 1;
  min-width: 0;
}

.bmc-kicker-sm {
  display: inline-block;
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.07em;
  color: var(--bmc-amber);
}

.bmc-compact-title {
  margin: 4px 0 0 !important;
  border: none !important;
  padding: 0 !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: 1.15rem !important;
  font-weight: 800 !important;
  line-height: 1.25 !important;
  color: var(--vp-c-text-1) !important;
}

.bmc-compact-desc {
  margin: 5px 0 0 !important;
  font-size: 13.8px !important;
  line-height: 1.55 !important;
  color: var(--vp-c-text-2) !important;
}

.bmc-compact-action {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

@media (max-width: 719px) {
  .bmc-compact-action,
  .bmc-compact-action .bmc-cta-btn,
  .bmc-compact-action .bmc-secondary-btn {
    width: 100%;
  }
}
</style>
