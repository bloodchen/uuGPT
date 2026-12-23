<template>
  <main :class="['pricing-page', isDark ? 'pricing-dark' : 'pricing-light']" class="min-h-screen">
    <PricingSkeleton v-if="isLoading_pricing" :is-dark="isDark" />
    <!-- 订阅失败页面 -->
    <div v-else-if="showFailurePage" class="flex items-center justify-center min-h-screen px-4 py-8">
      <div
        class="w-full max-w-2xl rounded-3xl border border-white/10 bg-white/5 px-6 py-8 md:px-8 md:py-10 shadow-[0_25px_80px_rgba(8,31,38,0.45)] backdrop-blur-xl"
        :class="isDark ? '' : 'bg-white/92 border-[rgba(14,165,233,0.2)] shadow-[0_18px_60px_rgba(14,116,144,0.16)]'"
      >
        <!-- 失败图标 -->
        <div class="mb-6 text-center">
          <IconCrossCircle
            :size="80"
            class="mx-auto"
            :class="isDark ? 'text-red-400' : 'text-red-600'"
          />
        </div>

        <!-- 失败标题 -->
        <h1
          class="text-2xl md:text-3xl font-bold mb-4 text-center"
          :class="isDark ? 'text-white' : 'text-gray-900'"
        >
          {{ t('pricing.failure.title') }}
        </h1>

        <!-- 失败描述 -->
        <p
          class="text-base md:text-lg mb-8 text-center"
          :class="isDark ? 'text-white/80' : 'text-gray-600'"
        >
          {{ t('pricing.failure.description') }}
        </p>

        <!-- 按钮 -->
        <div class="flex flex-col sm:flex-row gap-3">
          <button
            @click="closeFailurePage"
            class="neon-solid flex-1 inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-base font-semibold text-white transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>{{ t('pricing.failure.backToPricing') }}</span>
            <IconArrowRight class="w-5 h-5" />
          </button>
        </div>

        <!-- 帮助文本 -->
        <p
          class="text-xs text-center mt-6"
          :class="isDark ? 'text-white/50' : 'text-gray-500'"
        >
          {{ t('pricing.failure.helpText') }}
        </p>
      </div>
    </div>

    <!-- 订阅成功页面 -->
    <div v-else-if="showSuccessPage" class="flex items-center justify-center min-h-screen px-4 py-8">
      <div
        class="w-full max-w-3xl rounded-3xl border border-white/10 bg-white/5 px-6 py-8 md:px-8 md:py-10 shadow-[0_25px_80px_rgba(8,31,38,0.45)] backdrop-blur-xl"
        :class="isDark ? '' : 'bg-white/92 border-[rgba(14,165,233,0.2)] shadow-[0_18px_60px_rgba(14,116,144,0.16)]'"
      >
        <!-- 成功图标 -->
        <div class="mb-6 text-center">
          <IconCheckCircle
            :size="80"
            class="mx-auto"
            :class="isDark ? 'text-emerald-400' : 'text-emerald-600'"
          />
        </div>

        <!-- 成功标题 -->
        <h1
          class="text-2xl md:text-3xl font-bold mb-4 text-center"
          :class="isDark ? 'text-white' : 'text-gray-900'"
        >
          {{ t('pricing.success.title') }}
        </h1>

        <!-- 成功描述 -->
        <p
          class="text-base md:text-lg mb-8 text-center"
          :class="isDark ? 'text-white/80' : 'text-gray-600'"
        >
          {{ t('pricing.success.description') }}
        </p>

        <!-- 订阅详情卡片 -->
        <div
          class="rounded-2xl p-6 mb-8"
          :class="isDark ? 'bg-white/5 border border-white/10' : 'bg-gray-50 border border-gray-200'"
        >
          <h3
            class="font-semibold text-lg mb-4"
            :class="isDark ? 'text-white' : 'text-gray-900'"
          >
            {{ t('pricing.success.planDetails') }}
          </h3>
          <div class="space-y-3 text-sm">
            <div class="flex sm:flex-row flex-col sm:justify-between">
              <span :class="isDark ? 'text-white/70' : 'text-gray-600'">
                {{ t('pricing.success.planName') }}:
              </span>
              <span
                class="font-medium"
                :class="isDark ? 'text-emerald-300' : 'text-emerald-700'"
              >
                {{ successInfo.planName || '—' }}
              </span>
            </div>
            <div class="flex sm:flex-row flex-col sm:justify-between">
              <span :class="isDark ? 'text-white/70' : 'text-gray-600'">
                {{ t('pricing.success.billingCycle') }}:
              </span>
              <span
                class="font-medium"
                :class="isDark ? 'text-emerald-300' : 'text-emerald-700'"
              >
                {{ formatSuccessBillingCycle(successInfo.billingCycle) || '—' }}
              </span>
            </div>
            <div v-if="successInfo.trialDays > 0" class="flex sm:flex-row flex-col sm:justify-between">
              <span :class="isDark ? 'text-white/70' : 'text-gray-600'">
                {{ t('pricing.success.trialDays') }}:
              </span>
              <span
                class="font-medium"
                :class="isDark ? 'text-emerald-300' : 'text-emerald-700'"
              >
                {{ formatDayCount(successInfo.trialDays) }}
              </span>
            </div>
            <div v-if="successInfo.chargeDate" class="flex sm:flex-row flex-col sm:justify-between">
              <span :class="isDark ? 'text-white/70' : 'text-gray-600'">
                {{ t('pricing.success.chargeDate') }}:
              </span>
              <span
                class="font-medium"
                :class="isDark ? 'text-emerald-300' : 'text-emerald-700'"
              >
                {{ formatSuccessDate(successInfo.chargeDate) }}
              </span>
            </div>
            <div
              v-if="successInfo.convertedDays > 0 && !hideSuccessPageConvertedDays"
              class="flex sm:flex-row flex-col sm:justify-between"
            >
              <span :class="isDark ? 'text-white/70' : 'text-gray-600'">
                {{ t('pricing.success.convertedDays') }}:
              </span>
              <span
                class="font-medium"
                :class="isDark ? 'text-emerald-300' : 'text-emerald-700'"
              >
                {{ formatDayCount(successInfo.convertedDays) }}
              </span>
            </div>
            <div v-if="successInfo.expireDate" class="flex sm:flex-row flex-col sm:justify-between">
              <span :class="isDark ? 'text-white/70' : 'text-gray-600'">
                {{ t('pricing.success.expireDate') }}:
              </span>
              <span
                class="font-medium"
                :class="isDark ? 'text-emerald-300' : 'text-emerald-700'"
              >
                {{ formatSuccessDate(successInfo.expireDate) }}
              </span>
            </div>
          </div>

          <!-- 详细信息行 -->
          <div v-if="summaryLines.length > 0" class="mt-6 space-y-2">
            <p
              v-for="(line, idx) in summaryLines"
              :key="idx"
              class="text-sm"
              :class="isDark ? 'text-white/80' : 'text-gray-700'"
            >
              {{ line }}
            </p>
          </div>
        </div>

        <!-- 按钮 -->
        <div class="flex flex-col sm:flex-row gap-3">
          <button
            @click="goToChatFromSuccess"
            class="neon-solid flex-1 inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-base font-semibold text-white transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>{{ t('pricing.success.goToChat') }}</span>
            <IconArrowRight class="w-5 h-5" />
          </button>
        </div>

        <!-- 帮助文本 -->
        <p
          class="text-xs text-center mt-6"
          :class="isDark ? 'text-white/50' : 'text-gray-500'"
        >
          {{ t('pricing.success.helpText') }}
        </p>
        <p
          v-if="mxSuccessNoteKey"
          class="text-[0.7rem] text-center mt-3 leading-relaxed max-w-xl mx-auto"
          :class="isDark ? 'text-white/35' : 'text-gray-400'"
        >
          {{
            mxSuccessNoteKey === 'mpro'
              ? t('pricing.success.mxIndependentNoteMpro')
              : t('pricing.success.mxIndependentNoteMplus')
          }}
        </p>
      </div>
    </div>
    <div v-else class="flex flex-col">
      <!-- Hero -->
      <section class="relative hero-bg overflow-hidden pt-20 pb-12 md:pt-24 md:pb-16">
        <div class="absolute inset-0 pointer-events-none mesh-overlay opacity-50"></div>
        <div class="absolute inset-0 pointer-events-none grain-layer opacity-15"></div>
        <div class="relative container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl space-y-4 text-center">
          <div class="flex flex-wrap items-center justify-between gap-4 text-center">
            <h1 class="hero-title font-bold tracking-tight w-full text-center">
              {{ t('pricing.choosePlanTitle') }}
            </h1>
          </div>
          <p class="hero-subtitle mx-auto max-w-3xl text-white/80">
            {{ t('pricing.choosePlanDescription') }}
          </p>

          <!-- 计费周期切换 -->
          <div class="flex flex-wrap items-center justify-center gap-4 pt-2">
            <div
              class="relative inline-flex items-center rounded-full bg-white/10 p-1 text-sm shadow-[0_12px_40px_rgba(15,111,140,0.3)] ring-1 ring-white/10 backdrop-blur-xl"
            >
              <button
                class="cycle-pill"
                :class="billingCycle === 'monthly' ? 'cycle-pill--active' : ''"
                @click="billingCycle = 'monthly'"
              >
                {{ t('pricing.monthly') }}
              </button>
              <button
                class="cycle-pill"
                :class="billingCycle === 'yearly' ? 'cycle-pill--active' : ''"
                @click="billingCycle = 'yearly'"
              >
                {{ t('pricing.yearly') }}
              </button>
            </div>
            <span
              v-if="billingCycle === 'yearly'"
              class="inline-flex items-center px-3 py-1 text-sm font-semibold text-emerald-200"
            >
              <IconOnSale class="w-15 h-6 text-emerald-200" />
              {{ t('pricing.save20') }}
            </span>
          </div>
        </div>
        <div class="absolute right-6 top-6 flex items-center gap-3">
          <button
          class="theme-toggle flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition"
          type="button"
          @click="toggleTheme"
        >
          <span class="relative inline-flex h-5 w-9 items-center rounded-full transition">
            <span class="absolute h-5 w-9 rounded-full bg-switch-track transition-colors duration-300"></span>
            <span
              class="absolute h-4 w-4 rounded-full bg-switch-thumb shadow-sm transition-all duration-300"
              :class="isDark ? 'translate-x-1' : 'translate-x-4'"
            ></span>
          </span>
          <span class="theme-label">
            {{ isDark ? 'Light' : 'Dark' }}
          </span>
        </button>
          <button
            v-if="!isLogin"
            class="auth-btn"
            type="button"
            @click="handleLogin"
          >
            {{ t('home.nav.login') }}
          </button>
          <button
            v-else
            class="auth-avatar"
            type="button"
            @click="openProfile"
          >
            <UserAvatar class="w-8 h-8" :avatar-url="userStore.userAvatar" :email="userStore.userEmail"/>
          </button>
        </div>
      </section>

      <!-- 价格卡片 -->
      <section class="relative py-16 md:py-20">
        <div class="absolute inset-0 pointer-events-none mesh-overlay opacity-[0.18]"></div>
        <div class="relative container mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8 xl:gap-10">
            <article
              v-for="plan in displayedPlans"
              :key="plan.id"
              class="pricing-card group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/5 px-6 py-8 md:px-8 md:py-10 shadow-[0_25px_80px_rgba(8,31,38,0.45)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-emerald-300/50 hover:shadow-[0_30px_90px_rgba(15,111,140,0.55)]"
              :class="[
                (plan.id === 'basic' && currentPlan === 'basic') || (plan.id === 'pro' && currentPlan === 'pro') ? 'subscribed-card' : (plan.isPopular ? 'popular-card' : '')
              ]"
            >
              <div 
                v-if="(plan.planType === 'basic' && currentPlan === 'basic') || (plan.planType === 'pro' && currentPlan === 'pro') || plan.isPopular" 
                class="popular-pill"
                :class="[(plan.planType === 'basic' && currentPlan === 'basic') || (plan.planType === 'pro' && currentPlan === 'pro') ? 'subscribed-pill' : '']"
              >
                {{ (plan.planType === 'basic' && currentPlan === 'basic') || (plan.planType === 'pro' && currentPlan === 'pro') 
                  ? t('pricing.currentPlan') 
                  : t('pricing.mostPopular') 
                }}
              </div>
              <div
                v-if="
                  showBrandingOnPricing &&
                  ((plan.planType === 'basic' && currentPlan === 'basic' && userStore.userMxPlan === 'mplus') ||
                    (plan.planType === 'pro' && currentPlan === 'pro' && userStore.userMxPlan === 'mpro'))
                "
                class="mt-2 mb-1"
              >
                <span
                  class="text-[0.65rem] md:text-xs font-medium uppercase tracking-wide px-2.5 py-1 rounded-full"
                  :class="
                    isDark
                      ? 'border border-emerald-300/45 text-emerald-100/90 bg-white/5'
                      : 'border border-emerald-200 bg-emerald-200 text-white'
                  "
                >
                  {{
                    plan.planType === 'pro' ? t('pricing.maxthonPro') : t('pricing.maxthonMediaPlus')
                  }}
                </span>
              </div>
              <header class="space-y-3 md:space-y-4">
                <div
                  class="inline-flex items-center ml-0.5 text-sm font-semibold text-emerald-200/80 uppercase tracking-[0.125em]"
                >
                  {{ plan.ribbon }}
                </div>
                <h3 class="text-2xl md:text-3xl font-semibold text-white tracking-tight">
                  {{ plan.title }}
                </h3>
                <p class="text-sm md:text-base text-white/70 leading-relaxed">
                  {{ plan.description }}
                </p>
              </header>

              <div class="price-block mt-6 md:mt-8 text-left">
                <p
                  v-if="plan.price.topLabel"
                  class="text-xs md:text-sm font-semibold uppercase tracking-[0.3em] text-emerald-200/80 mb-3"
                >
                  {{ plan.price.topLabel }}
                </p>
                <div class="flex flex-col items-start gap-2 text-white">
                  <div class="flex items-baseline justify-start gap-2">
                    <span class="price-amount font-semibold">
                      {{ plan.price.mainValue }}
                    </span>
                    <span v-if="plan.price.mainSuffix" class="text-base md:text-lg font-medium text-white/70">
                      {{ plan.price.mainSuffix }}
                    </span>
                  </div>
                  <span v-if="plan.price.tagline" class="text-xs md:text-sm text-white/70">
                    {{ plan.price.tagline }}
                  </span>
                </div>
                <div class="h-[4rem]">
                  <ul
                    v-if="plan.price.supporting?.length"
                    class="mt-3 space-y-2 text-xs md:text-sm text-white/70 text-left"
                  >
                    <li v-for="(line, idx) in plan.price.supporting" :key="idx">
                      {{ line }}
                    </li>
                  </ul>
                  <p v-if="plan.price.footnote" class="mt-2 text-xs md:text-sm text-cyan-200/80">
                    {{ plan.price.footnote }}
                  </p>
                </div>
              </div>
              <!-- 免费计划按钮 -->
              <template v-if="plan.planType === 'free' && currentPlan === 'free'">
                <button @click="goToChat()"
                  class="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-gray-300/60 bg-gray-300/20 px-6 text-sm md:text-base font-semibold text-white shadow-[0_12px_40px_rgba(16,185,129,0.25)] transition hover:bg-gray-300/30"
                >
                  {{ t('pricing.freePlanBtn') }}
                </button>
              </template>
              <template v-else-if="plan.planType === 'free' && currentPlan !== 'free'">
                <button
                  disabled
                  class="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-gray-300/60 px-6 text-sm md:text-base font-semibold text-white/60"
                >
                  {{ t('pricing.freePlanName') }}
                </button>
              </template>

              <!-- 免费计划升级到基础计划 月付按钮 -->
              <template v-else-if="plan.planType === 'basic' && currentPlan == 'free' && billingCycle === 'monthly'">
                <button @click="subscribe(plan.planKey, plan.billingCycle)"
                  :disabled="isSubscribing(plan.planKey, plan.billingCycle)"
                  class="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-emerald-300/60 bg-emerald-300/20 px-6 text-sm md:text-base font-semibold text-white shadow-[0_12px_40px_rgba(16,185,129,0.25)] transition hover:bg-emerald-300/30 hover:shadow-[0_20px_55px_rgba(16,185,129,0.35)] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <IconLoading v-if="isSubscribing(plan.planKey, plan.billingCycle)" class="h-5 w-5 animate-spin" />
                  <span>{{ t('pricing.upgradeToBasic') }}</span>
                </button>
              </template>

              <!-- 免费计划升级到基础计划 年付按钮 -->
              <template v-else-if="plan.planType === 'basic' && currentPlan == 'free' && billingCycle === 'yearly'">
                <button @click="subscribe(plan.planKey, plan.billingCycle)"
                  :disabled="isSubscribing(plan.planKey, plan.billingCycle)"
                  class="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-emerald-300/60 bg-emerald-300/20 px-6 text-sm md:text-base font-semibold text-white shadow-[0_12px_40px_rgba(16,185,129,0.25)] transition hover:bg-emerald-300/30 hover:shadow-[0_20px_55px_rgba(16,185,129,0.35)] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <IconLoading v-if="isSubscribing(plan.planKey, plan.billingCycle)" class="h-5 w-5 animate-spin" />
                  <span>{{ t('pricing.tryFree') }}</span>
                </button>
              </template>

              <!-- 免费计划升级到高级计划 月付按钮 -->
              <template v-else-if="plan.planType === 'pro' && currentPlan == 'free' && billingCycle === 'monthly'">
                <button @click="subscribe(plan.planKey, plan.billingCycle)"
                  :disabled="isSubscribing(plan.planKey, plan.billingCycle)"
                  class="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-emerald-300/60 bg-emerald-300/20 px-6 text-sm md:text-base font-semibold text-white shadow-[0_12px_40px_rgba(16,185,129,0.25)] transition hover:bg-emerald-300/30 hover:shadow-[0_20px_55px_rgba(16,185,129,0.35)] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <IconLoading v-if="isSubscribing(plan.planKey, plan.billingCycle)" class="h-5 w-5 animate-spin" />
                  <span>{{ t('pricing.upgradeToPro') }}</span>
                </button>
              </template>

              <!-- 免费计划升级到高级计划 年付按钮 -->

              <template v-else-if="plan.planType === 'pro' && currentPlan == 'free' && billingCycle === 'yearly'">
                <button @click="subscribe(plan.planKey, plan.billingCycle)"
                  :disabled="isSubscribing(plan.planKey, plan.billingCycle)"
                  class="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-emerald-300/60 bg-emerald-300/20 px-6 text-sm md:text-base font-semibold text-white shadow-[0_12px_40px_rgba(16,185,129,0.25)] transition hover:bg-emerald-300/30 hover:shadow-[0_20px_55px_rgba(16,185,129,0.35)] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <IconLoading v-if="isSubscribing(plan.planKey, plan.billingCycle)" class="h-5 w-5 animate-spin" />
                  <span>{{ t('pricing.tryFree') }}</span>
                </button>
              </template>

              <!-- 月费基础计划升级到高级计划月付和年付的按钮 -->
              <template v-else-if="plan.planType === 'pro' && currentPlan == 'basic' && userBillingCycle === 'monthly'">
                <button @click="upgradePlan(plan.planType, billingCycle)"
                  class="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-emerald-300/60 bg-emerald-300/20 px-6 text-sm md:text-base font-semibold text-white shadow-[0_12px_40px_rgba(16,185,129,0.25)] transition hover:bg-emerald-300/30 hover:shadow-[0_20px_55px_rgba(16,185,129,0.35)]"
                >
                  {{ t('pricing.upgradeToPro') }}
                </button>
              </template>

              <!-- 年费基础计划升级到高级计划年付的按钮 -->
              <template v-else-if="plan.planType === 'pro' && currentPlan == 'basic' && userBillingCycle === 'yearly' && billingCycle === 'yearly'">
                <button @click="upgradePlan(plan.planType, 'yearly')"
                  class="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-emerald-300/60 bg-emerald-300/20 px-6 text-sm md:text-base font-semibold text-white shadow-[0_12px_40px_rgba(16,185,129,0.25)] transition hover:bg-emerald-300/30 hover:shadow-[0_20px_55px_rgba(16,185,129,0.35)]"
                >
                  {{ t('pricing.upgradeToPro') }}
                </button>
              </template>

              <!-- 年费基础计划禁止升级到高级计划月付 -->
              <template v-else-if="plan.planType === 'pro' && currentPlan == 'basic' && userBillingCycle === 'yearly' && billingCycle === 'monthly'">
                <button @click="billingCycle = 'yearly'"
                  class="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-gray-300/60 bg-gray-300/20 px-6 text-sm md:text-base font-semibold text-white shadow-[0_12px_40px_rgba(16,185,129,0.25)] transition hover:bg-gray-300/30"
                >
                  {{ t('pricing.onlyYearlyAvailable') }}
                </button>
              </template>

              <!-- 高级计划禁止升级到基础计划 -->
              <template v-else-if="plan.planType === 'basic' && currentPlan == 'pro'">
                <button 
                  disabled
                  class="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-gray-300/60 px-6 text-sm md:text-base font-semibold text-white/60"
                >
                  {{ t('pricing.basicPlanName') }}
                </button>
              </template>

              <!-- 付费计划 当前计划订阅中按钮 点击退订 -->
              <template
                v-else-if="autoRenew &&
                  ((plan.planType === 'basic' && currentPlan == 'basic') || (plan.planType === 'pro' && currentPlan == 'pro'))
                "
              >
                <button
                  type="button"
                  @click="onCancelSubscriptionClick"
                  :class="[
                    'mt-8 inline-flex h-12 w-full sm:w-auto min-w-[12rem] items-center justify-center gap-2 rounded-2xl border px-6 text-sm md:text-base font-semibold transition',
                    isMxBundledUser
                      ? 'border-gray-300/60 bg-gray-300/20 text-white cursor-pointer shadow-[0_12px_40px_rgba(16,185,129,0.25)] hover:bg-gray-300/30'
                      : 'border-gray-300/60 bg-gray-300/20 text-white shadow-[0_12px_40px_rgba(16,185,129,0.25)] hover:bg-gray-300/30',
                  ]"
                >
                  {{ isMxBundledUser ? t('pricing.manageSubscription') : t('pricing.cancelPlan') }}
                </button>
              </template>

              <!-- 付费计划，当前计划已经取消，需要到期后才能重新订阅 -->
              <template v-else-if="!autoRenew &&
                ((plan.planType === 'basic' && currentPlan == 'basic') || (plan.planType === 'pro' && currentPlan == 'pro'))
              ">
                <button 
                  class="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-gray-300/60 px-6 text-sm md:text-base font-semibold text-white/60"
                >
                  {{ t('pricing.canceledPlan') }}

                </button>
              </template>

              <ul class="mt-8 flex-1 space-y-4 text-sm md:text-base text-white/80">
                <li v-for="(feature, index) in plan.features" :key="index" class="flex items-start gap-3">
                  <span
                    class="mt-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-300/20 text-emerald-200"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-3.5 w-3.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <span>{{ feature }}</span>
                </li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      <!-- 价格对比 -->
      <section class="relative py-16 md:py-20">
        <div class="relative container mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div class="text-center space-y-4">
            <h2 class="section-title font-bold text-white tracking-tight">
              {{ t('pricing.priceComparisonTitle') }}
            </h2>
            <p class="section-subtitle mx-auto max-w-3xl text-white/70">
              {{ t('pricing.priceComparisonDesc') }}
            </p>
          </div>

          <div class="comparison-grid grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
            <article
              v-for="row in comparisonRows"
              :key="row.id"
              class="comparison-card rounded-3xl border border-white/10 bg-white/[0.06] p-6 md:p-7 shadow-[0_18px_60px_rgba(8,31,38,0.25)] backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-[0_24px_70px_rgba(8,31,38,0.32)] flex flex-col"
              :class="row.isHighlight ? 'comparison-card--highlight' : ''"
            >
              <!-- 图标和标题 -->
              <div class="flex items-center gap-3 mb-5">
                <div class="comparison-icon rounded-xl bg-white/10 p-2.5 flex-shrink-0">
                  <component v-if="typeof row.icon !== 'string'" :is="row.icon" class="w-8 h-8" />
                  <img v-else :src="row.icon" class="w-8 h-8" alt="" />
                </div>
                <div class="flex-1 min-w-0">
                  <h3
                    class="text-lg font-semibold truncate"
                    :class="row.isHighlight ? 'text-emerald-200' : 'text-white'"
                  >
                    {{ row.label }}
                  </h3>
                  <p v-if="row.badge" class="comparison-badge text-xs font-medium mt-0.5">
                    {{ row.badge }}
                  </p>
                </div>
              </div>

              <!-- 价格区域 -->
              <div class="flex-1 flex flex-col justify-center">
                <div class="space-y-3">
                  <div class="flex items-baseline justify-between gap-2">
                    <span class="comparison-caption text-xs">{{ t('pricing.priceComparisonMonthly') }}</span>
                    <span class="comparison-price text-xl font-bold">{{ row.monthly }}</span>
                  </div>
                  <div class="flex items-baseline justify-between gap-2">
                    <span class="comparison-caption text-xs">{{ t('pricing.priceComparisonAnnual') }}</span>
                    <span class="comparison-price text-xl font-bold">{{ row.annual }}</span>
                  </div>
                </div>
              </div>

              <!-- 说明文字 -->
              <p v-if="row.note" class="comparison-note mt-2 pt-4 border-t border-white/10 text-xs leading-relaxed">
                {{ row.note }}
              </p>
            </article>
          </div>

        </div>
      </section>

      <!-- FAQ -->
      <section class="relative py-16 md:py-20">
        <div class="absolute inset-0 pointer-events-none mesh-overlay opacity-[0.1]"></div>
        <div class="relative container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div
            class="rounded-3xl border border-white/10 bg-white/[0.04] p-8 md:p-12 shadow-[0_25px_80px_rgba(8,31,38,0.35)] backdrop-blur-xl space-y-10"
          >
            <header class="text-center space-y-4">
              <h2 class="section-title font-bold text-white tracking-tight">
                {{ t('pricing.faqTitle') }}
              </h2>
              <p class="section-subtitle text-white/70 max-w-2xl mx-auto">
                {{ t('pricing.allInOne') }} · {{ t('pricing.priceNote') }}
              </p>
            </header>

            <dl class="space-y-6 text-left">
              <div
                class="rounded-2xl border border-white/5 bg-white/5 p-6 md:p-7 transition hover:border-emerald-300/40 hover:bg-emerald-300/5"
              >
                <dt class="text-lg font-semibold text-white">
                  {{ t('pricing.faqQ1') }}
                </dt>
                <dd class="mt-3 text-sm md:text-base text-white/70 leading-relaxed">
                  {{ t('pricing.faqA1') }}
                </dd>
              </div>

              <div
                class="rounded-2xl border border-white/5 bg-white/5 p-6 md:p-7 transition hover:border-emerald-300/40 hover:bg-emerald-300/5"
              >
                <dt class="text-lg font-semibold text-white">
                  {{ t('pricing.faqQ2') }}
                </dt>
                <dd class="mt-3 text-sm md:text-base text-white/70 leading-relaxed">
                  {{ t('pricing.faqA2') }}
                </dd>
              </div>

              <div
                class="rounded-2xl border border-white/5 bg-white/5 p-6 md:p-7 transition hover:border-emerald-300/40 hover:bg-emerald-300/5"
              >
                <dt class="text-lg font-semibold text-white">
                  {{ t('pricing.faqQ3') }}
                </dt>
                <dd
                  :class="[
                    'mt-3 text-sm md:text-base text-white/70 leading-relaxed space-y-3 [&_strong]:font-semibold',
                    isDark ? '[&_strong]:text-emerald-200' : '[&_strong]:text-[#0f766e]'
                  ]"
                  v-html="t('pricing.faqA3')"
                ></dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </div>

    <!-- 取消订阅确认模态窗口 -->
    <CancelSubscriptionModal
      v-model="showCancelModal"
      :is-dark="isDark"
    />

    <UpgradePlanModal
      v-model="showUpgradeModal"
      :is-dark="isDark"
      :upgrade-info="upgradePreviewInfo"
    />

    <MaxthonCancelBlockedModal
      v-model="showMaxthonCancelBlockedModal"
      :is-dark="isDark"
      :mx-plan="userStore.userMxPlan"
    />
  </main>
</template>
<script setup>
import { computed, onMounted, onBeforeUnmount, reactive, ref, watch, toRef } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { PricingSkeleton } from '@/components/loading';
import { useI18n } from 'vue-i18n';
import { IconOnSale, IconGpt, IconClaude, IconGemini, IconLoading, IconCheckCircle, IconArrowRight, IconCrossCircle } from '@/components/icons';
import CancelSubscriptionModal from '@/components/pricing/CancelSubscriptionModal.vue';
import UpgradePlanModal from '@/components/pricing/UpgradePlanModal.vue';
import MaxthonCancelBlockedModal from '@/components/pricing/MaxthonCancelBlockedModal.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';
import { useUserStore, useUserSettingsStore } from '@/stores/userStores';
import { useChatStore } from '@/stores/chatStores';
import { useGlobalParamentStore } from '@/stores/globalParamentStores';
import { getPlansInfo, subscribePlan } from '@/manages/planManager';
import { userLogin, userGetInfo } from '@/manages/userManager';
import { fixMultipleQueryParams } from '@/utils/utils';
import {
  showMaxthonPlanBranding,
  shouldHideMxCreditPreview,
  buildPricingPayUrl,
} from '@/utils/mxPlanUtils';
import { getCurrentTheme, saveTheme, getSystemTheme } from '@/utils/themeUtils';
import { formatApiErrorMessage } from '@/utils/utils.js';
import { toast } from '@/manages/toast';

const userStore = useUserStore();
const userSettingsStore = useUserSettingsStore();
const globalParamentStore = useGlobalParamentStore();
const chatStore = useChatStore();

// 使用 toRef 创建响应式引用，更安全可靠
const isLogin = toRef(globalParamentStore, 'isLogin');
const isLoading_pricing = toRef(globalParamentStore, 'isLoading_pricing');
const userPlanEndtime = toRef(userStore, 'userPlanEndtime');
const userPlanMode = toRef(userStore, 'userPlanMode');
const userSubMode = toRef(userStore, 'userSubMode');
const userSubStatus = toRef(userStore, 'userSubStatus');
const userMxPlan = toRef(userStore, 'userMxPlan');
const { t, tm, d } = useI18n();
const router = useRouter();
const route = useRoute();

const preferTestPlans = ref(import.meta.env.VITE_USE_TEST_PLANS === 'true' || import.meta.env.VITE_USE_TEST_PLANS === true); // 手动切换使用测试套餐数据


const billingCycle = ref('yearly');
if (typeof window !== 'undefined') {
  const params = new URLSearchParams(window.location.search);
  if (params.get('planEnv') === 'test') {
    preferTestPlans.value = true;
  }
}



const autoRenew = ref(normalizeSubStatus(userSubStatus.value)); 
// 未登录时不应采用持久化里的 userPlanMode（易残留 basic/pro），定价页「当前计划」视为免费
const currentPlan = ref(
  isLogin.value ? normalizePlanMode(userPlanMode.value) : 'free'
);
const userBillingCycle = ref(normalizeBillingCycle(userSubMode.value));
// 使用 userPlanEndtime 而不是 userPlanStartTime（endtime 是订阅结束时间）
const endtime = ref(Number(userPlanEndtime.value) || 0);

// 取消订阅模态窗口状态
const showCancelModal = ref(false);
const showUpgradeModal = ref(false);
const pendingSubscriptions = reactive(new Set());
const DAY_IN_MS = 24 * 60 * 60 * 1000;

// 支付成功页：傲游来源弱提示（由 success_url 上 mx_plan= 带回）
const mxSuccessNoteKey = ref('');

const showBrandingOnPricing = computed(() =>
  showMaxthonPlanBranding(userPlanMode.value, userMxPlan.value)
);

/** 支付成功页：mplus/mpro 不展示折算天数及折算说明 */
const hideSuccessPageConvertedDays = computed(() => shouldHideMxCreditPreview(userMxPlan.value));

const isMxBundledUser = computed(() => shouldHideMxCreditPreview(userMxPlan.value));
const showMaxthonCancelBlockedModal = ref(false);

// 订阅成功页面状态
const showSuccessPage = ref(false);
const successInfo = ref({
  planName: '',
  billingCycle: '',
  trialDays: 0,
  chargeDate: 0,
  convertedDays: 0,
  expireDate: 0,
  chargeAmount: '',
});

// 订阅失败页面状态
const showFailurePage = ref(false);

// 升级弹窗展示用的预计算信息
const upgradePreviewInfo = ref({
  trialDays: 0,
  chargeAmount: '',
  chargeDate: Math.floor(Date.now() / 1000),
  convertedDays: 0,
  expireDate: Math.floor(Date.now() / 1000),
  planName: '',
  hideCreditPreview: false,
});

// 获取当前主题（优先使用保存的偏好，否则使用系统主题）
const isDark = ref(getCurrentTheme());

onMounted(async () => {
  globalParamentStore.isLoading = false;
  // 初始化页面 loading 状态
  isLoading_pricing.value = true;
  
  // 修复URL中多个问号的问题（支付平台返回时添加了额外的问号）
  let payback = null;
  if (typeof window !== 'undefined') {
    const currentUrl = window.location.href;
    const fixedUrl = fixMultipleQueryParams(currentUrl);
    
    // 如果URL被修复了，更新URL并直接解析参数
    if (fixedUrl !== currentUrl) {
      // 使用router.replace更新URL，不增加历史记录
      const urlObj = new URL(fixedUrl);
      const newPath = urlObj.pathname + urlObj.search + urlObj.hash;
      router.replace(newPath);
      
      // 直接从修复后的URL解析参数
      const urlParams = new URLSearchParams(urlObj.search);
      payback = urlParams.get('payback');
    }
  }

  // 监听系统主题变化（仅在用户未手动设置主题时生效）
  if (typeof window !== 'undefined' && window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleThemeChange = e => {
      // 只有在没有保存的主题偏好时才跟随系统主题
      const stored = localStorage.getItem('uugpt_theme_preference');
      if (stored === null) {
        isDark.value = e.matches;
      }
    };

    // 现代浏览器
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleThemeChange);
    } else {
      // 兼容旧浏览器
      mediaQuery.addListener(handleThemeChange);
    }
  }
  
  // 监听其他页面的主题变化（通过自定义事件）
  const handleThemeChanged = (event) => {
    isDark.value = event.detail.isDark;
  };
  window.addEventListener('theme-changed', handleThemeChanged);
  
  // 清理事件监听器
  onBeforeUnmount(() => {
    window.removeEventListener('theme-changed', handleThemeChanged);
  });

  // 检测订阅成功/失败参数（如果URL未被修复，使用route.query）
  if (payback === null) {
    payback = route.query.payback;
  }

  // 根据 payback 参数决定加载逻辑
  try {
  if (payback === '0' || payback === 0) {
      let mxFromUrl = null;
      if (typeof window !== 'undefined') {
        mxFromUrl = new URLSearchParams(window.location.search).get('mx_plan');
      }
      const mxPlanParam = mxFromUrl || route.query.mx_plan;
      mxSuccessNoteKey.value =
        mxPlanParam === 'mplus' || mxPlanParam === 'mpro' ? mxPlanParam : '';
      // 支付成功页面：loadSuccessInfo 内部已经调用了 getPlansInfo()，不需要重复调用
    await loadSuccessInfo();
    showSuccessPage.value = true;
  } else if (payback === '1' || payback === 1) {
      mxSuccessNoteKey.value = '';
      // 支付取消/失败页面：不需要加载计划数据，直接显示失败页面
    showFailurePage.value = true;
    } else {
      mxSuccessNoteKey.value = '';
      // 正常价格页面：需要加载计划数据
    await getPlansInfo();
    }
  } catch (error) {
    // Failed to load page data
  } finally {
    // 无论哪种情况，加载完成后都要关闭 loading 状态
    isLoading_pricing.value = false;
  }
});

// 监听 userStore 中的订阅信息变化（订阅信息来自 userGetInfo 接口，不是 /pay/plans）
watch(
  [userPlanEndtime, userPlanMode, userSubMode, userSubStatus, isLogin],
  ([newEndtime, newPlanMode, newSubMode, newSubStatus, loggedIn]) => {
    if (typeof newEndtime === 'number' && newEndtime > 0) {
      endtime.value = newEndtime;
    }
    if (!loggedIn) {
      currentPlan.value = 'free';
    } else if (newPlanMode) {
      currentPlan.value = normalizePlanMode(newPlanMode);
    }
    if (newSubMode) {
      userBillingCycle.value = normalizeBillingCycle(newSubMode);
    }
    if (newSubStatus) {
      userSubStatus.value = newSubStatus;
    }
  },
  { immediate: true }
);

// 保留对 plansInfo 的监听，虽然它不包含订阅信息，但可能未来会有
watch(
  () => chatStore.plansInfo,
  info => {
    const next = extractSubscriptionState(info);
    // 注意：/pay/plans 接口目前不返回订阅信息，所以这里通常返回 null
    if (!next) return;
    if (!isLogin.value) return;
    // 如果未来接口返回订阅信息，则优先使用接口数据
    if (next.currentPlan) currentPlan.value = next.currentPlan;
    if (typeof next.autoRenew === 'boolean') autoRenew.value = next.autoRenew;
    if (next.userBillingCycle) userBillingCycle.value = next.userBillingCycle;
    if (typeof next.endtime === 'number' && next.endtime > 0) {
      endtime.value = next.endtime;
    }
  },
  { deep: true }
);

const normalizedPlans = computed(() => normalizePlans(chatStore.plansInfo));
const planLookup = computed(() => createPlanLookup(normalizedPlans.value, preferTestPlans.value));

// 页面数据构造
const displayedPlans = computed(() => buildDisplayedPlans(planLookup.value, billingCycle.value));

// 成功页面摘要信息行
const summaryLines = computed(() => {
  const lines = [];
  const info = successInfo.value;
  
  if (info.trialDays > 0 && info.chargeDate) {
    const trialEndDate = formatSuccessDate(info.chargeDate);
    lines.push(t('pricing.success.trialLine', { days: info.trialDays, date: trialEndDate }));
  }
  
  if (info.chargeDate && info.chargeAmount ) {
    const chargeDate = formatSuccessDate(info.chargeDate);
    lines.push(t('pricing.success.chargeLine', { date: chargeDate, amount: info.chargeAmount }));
  }
  
  if (info.convertedDays > 0 && !hideSuccessPageConvertedDays.value) {
    lines.push(t('pricing.success.convertLine', { days: formatDayCount(info.convertedDays) }));
  }
  
  return lines;
});

// ---------- Normalization helpers ----------
function normalizePlanMode(planValue) {
  if (!planValue) return 'free';
  if (/pro/i.test(planValue)) return 'pro';
  if (/basic/i.test(planValue)) return 'basic';
  return 'free';
}

function normalizeBillingCycle(value) {
  if (!value) return 'monthly';
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'y' || normalized.startsWith('year')) return 'yearly';
    if (normalized === 'm' || normalized.startsWith('month')) return 'monthly';
  }
  if (value === 'Y') return 'yearly';
  if (value === 'M') return 'monthly';
  return 'monthly';
}

function normalizeSubStatus(value) {
  if (!value) return true;
  if (value === 'paid') return true;
  if (value === 'cancelled') return false;
  return true;
}

function parsePriceValue(value) {
  const amount = Number(String(value).trim());
  if (!Number.isFinite(amount)) return 0;
  if (amount >= 100) {
    return amount / 100;
  }
  return amount;
}

function formatCurrency(value) {
  if (!Number.isFinite(value)) return '';
  const fixed = Number(value.toFixed(2));
  return `US$${fixed}`;
}

function formatTrialLabel(days) {
  const count = Number(days);
  if (!Number.isFinite(count) || count <= 0) return '';
  return `${t('pricing.tryFree')}${t('pricing.trialDays', { days: count })}`;
}

// ---------- Plan catalog helpers ----------
function normalizePlans(rawInfo) {
  const catalog = extractPlanCatalog(rawInfo);
  return Object.entries(catalog).reduce((acc, [planKey, planData]) => {
    const safePlan = typeof planData === 'object' && planData ? planData : {};
    const {
      mode = 'sub',
      name = planKey,
      price = '',
      trial_day = 0,
      coupon1 = null,
      coupon_zh1 = null,
    } = safePlan;

    const [amountStr = '0', cycleKey = 'M'] = String(price).split('|');
    const amount = parsePriceValue(amountStr);
    const billingCycle = normalizeBillingCycle(cycleKey);
    const planType = determinePlanType(planKey);

    if (!planType) return acc;

    acc.push({
      planKey,
      planType,
      billingCycle,
      mode,
      name,
      price: {
        amount,
        currency: 'USD',
      },
      trialDays: Number(trial_day) || 0,
      coupons: {
        en: coupon1,
        zh: coupon_zh1,
      },
      // 名称以 "…_test" 或 "… Test"（空格+Test）结尾视为测试套餐，与线上命名一致
      isTest: /(_test|\s+test)$/i.test(planKey),
      raw: safePlan,
    });

    return acc;
  }, []);
}

/** 将方案数组转为「name → 条目」目录，供 normalizePlans 使用 */
function plansArrayToCatalog(arr) {
  if (!Array.isArray(arr)) return {};
  return arr.reduce((acc, item) => {
    if (item && typeof item === 'object' && item.name) {
      acc[item.name] = item;
    }
    return acc;
  }, {});
}

/** 与支付网关一致的 plan key，如 uugpt_basic、uugpt_pro_yearly_test */
const PLAN_RESPONSE_META_KEYS = new Set(['code', 'error', 'err', 'msg', 'message']);

function isPlanCatalogRecord(value) {
  return (
    value != null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    ('name' in value || 'price' in value || 'mode' in value)
  );
}

/** 从 { code, uugpt_basic: {...}, ... } 中只保留「套餐 key → 详情」 */
function objectToPlanCatalog(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
  return Object.fromEntries(
    Object.entries(obj).filter(([k, v]) => !PLAN_RESPONSE_META_KEYS.has(k) && isPlanCatalogRecord(v))
  );
}

function extractPlanCatalog(rawInfo) {
  if (rawInfo == null || typeof rawInfo !== 'object') {
    return {};
  }
  if (Array.isArray(rawInfo)) {
    return plansArrayToCatalog(rawInfo);
  }

  if (Array.isArray(rawInfo.result)) {
    return plansArrayToCatalog(rawInfo.result);
  }

  if (rawInfo.result != null && typeof rawInfo.result === 'object' && !Array.isArray(rawInfo.result)) {
    const fromResult = objectToPlanCatalog(rawInfo.result);
    if (Object.keys(fromResult).length > 0) {
      return fromResult;
    }
  }

  if (rawInfo.plans != null && typeof rawInfo.plans === 'object') {
    if (Array.isArray(rawInfo.plans)) {
      return plansArrayToCatalog(rawInfo.plans);
    }
    const fromPlans = objectToPlanCatalog(rawInfo.plans);
    return Object.keys(fromPlans).length > 0 ? fromPlans : rawInfo.plans;
  }

  if (rawInfo.data != null && typeof rawInfo.data === 'object') {
    if (Array.isArray(rawInfo.data)) {
      return plansArrayToCatalog(rawInfo.data);
    }
    const fromData = objectToPlanCatalog(rawInfo.data);
    return Object.keys(fromData).length > 0 ? fromData : rawInfo.data;
  }

  const flat = objectToPlanCatalog(rawInfo);
  return Object.keys(flat).length > 0 ? flat : {};
}

function determinePlanType(planKey = '') {
  const k = String(planKey).toLowerCase();
  if (k.startsWith('uugpt_basic')) return 'basic';
  if (k.startsWith('uugpt_pro')) return 'pro';
  if (/basic/i.test(k)) return 'basic';
  if (/pro/i.test(k)) return 'pro';
  return null;
}

function createPlanLookup(plans, preferTest) {
  return plans.reduce(
    (lookup, plan) => {
      if (!lookup[plan.planType]) return lookup;
      const existing = lookup[plan.planType][plan.billingCycle];
      if (!existing) {
        lookup[plan.planType][plan.billingCycle] = plan;
        return lookup;
      }

      if (preferTest) {
        if (plan.isTest && !existing.isTest) {
          lookup[plan.planType][plan.billingCycle] = plan;
        }
      } else {
        if (!plan.isTest && existing.isTest) {
          lookup[plan.planType][plan.billingCycle] = plan;
        }
      }

      return lookup;
    },
    {
      basic: {},
      pro: {},
    }
  );
}

// ---------- Pricing card builders ----------
function buildDisplayedPlans(lookup, cycle) {
  const cards = [
    createPaidPlanCard('pro', lookup?.pro?.[cycle], cycle, lookup?.pro),
    createPaidPlanCard('basic', lookup?.basic?.[cycle], cycle, lookup?.basic),
    createFreePlanCard(),
  ];

  return cards.map(card => ({
    ...card,
    isPopular: card.planType === 'pro' && currentPlan.value === 'free' ? true : card.isPopular,
  }));
}

function createPaidPlanCard(planType, planData, cycle, planVariants = {}) {
  const isPro = planType === 'pro';
  const fallbackName = isPro ? t('pricing.proPlanName') : t('pricing.basicPlanName');
  const fallbackDesc = isPro ? t('pricing.proPlanDesc') : t('pricing.basicPlanDesc');
  const rawFeatures = tm(isPro ? 'pricing.proPlanFeatures' : 'pricing.basicPlanFeatures') || [];

  return {
    id: planType,
    planType,
    planKey: planData?.planKey || '',
    billingCycle: cycle,
    isPopular: false,
    ribbon: isPro ? t('pricing.limitedOffer') : t('pricing.recommended'),
    title: fallbackName,
    description: fallbackDesc,
    price: buildPriceDisplay(planData, cycle, planVariants),
    features: processPlanFeatures(planType, rawFeatures),
  };
}

function createFreePlanCard() {
  const rawFeatures = tm('pricing.freePlanFeatures') || [];
  return {
    id: 'free',
    planType: 'free',
    planKey: 'uugpt_free',
    billingCycle: 'monthly',
    isPopular: false,
    ribbon: t('pricing.tryFree'),
    title: t('pricing.freePlanName'),
    description: t('pricing.freePlanDesc'),
    price: {
      topLabel: currentPlan.value === 'free' ? t('pricing.current') : t('app.free') ,
      mainValue: '$0',
      supporting: [` `, ` `, ` `],
    },
    features: processPlanFeatures('free', rawFeatures),
  };
}

function buildPriceDisplay(planData, cycle, planVariants = {}) {
  const effectiveCycle = planData?.billingCycle || cycle;
  if (!planData) {
    return {
      topLabel: effectiveCycle === 'yearly' ? t('pricing.yearlyPay') : t('pricing.monthly'),
      mainValue: '--',
      mainSuffix: effectiveCycle === 'yearly' ? t('pricing.perYear') : t('pricing.perMonth'),
      supporting: [],
      footnote: '',
    };
  }

  const amount = planData.price?.amount ?? 0;
  const formattedAmount = formatCurrency(amount);
  const isYearly = effectiveCycle === 'yearly';
  const otherCycle = isYearly ? planVariants?.monthly : planVariants?.yearly;
  const otherAmount = otherCycle?.price?.amount ?? null;
  const perMonthFromYearly = otherAmount ? otherAmount / 12 : null;
  const trialLabel = formatTrialLabel(planData.trialDays);

  const pricing = {
    topLabel: '',
    mainValue: formatCurrency(isYearly ? amount / 12 : amount / 30),
    mainSuffix: isYearly ? t('pricing.perMonth') : t('pricing.perDay'),
    supporting: [],
    footnote: '',
  };

  if (isYearly) {
    pricing.topLabel = trialLabel || t('pricing.yearlyPay');
    if (planData.trialDays > 0) {
      pricing.supporting.push(`${t('pricing.afterTrial')} ${formattedAmount}`);
      pricing.footnote = t('pricing.trialDescription');
    } else {
      pricing.supporting.push(`${t('pricing.yearlyPay')} ${formattedAmount}`);
    }
  } else {
    pricing.topLabel = trialLabel || t('pricing.monthly');
    if (planData.trialDays > 0) {
      pricing.supporting.push(t('pricing.afterTrialMonthly', { amount: formattedAmount }));
      pricing.supporting.push(`${t('pricing.trialDescription')}`);

    } else {
      pricing.supporting.push(`${t('pricing.monthly')} · ${formattedAmount}`);
    }
    if (perMonthFromYearly) {
      pricing.footnote = `${t('pricing.yearlyPay')} ${formatCurrency(perMonthFromYearly)} ${t('pricing.perMonth')}`;
    }
  }

  return pricing;
}

// ---------- Subscription state helpers ----------
function extractSubscriptionState(info) {
  if (!info || typeof info !== 'object') {
    return null;
  }
  
  const candidate = info.subscription || info.userPlan || info.planInfo || (hasSubscriptionFields(info) ? info : null);
  if (!candidate) {
    return null;
  }

  const result = {};
  if (candidate.currentPlan || candidate.plan || candidate.planId) {
    result.currentPlan = normalizePlanMode(candidate.currentPlan || candidate.plan || candidate.planId);
  }
  if (typeof candidate.autoRenew === 'boolean') {
    result.autoRenew = candidate.autoRenew;
  }
  if (candidate.billingCycle || candidate.cycle || candidate.period) {
    result.userBillingCycle = normalizeBillingCycle(candidate.billingCycle || candidate.cycle || candidate.period);
  }
  
  // 尝试从多个可能的字段中提取 endtime
  const expireTs = candidate.endtime || candidate.expireTime || candidate.expire_at || candidate.expireDate;
  if (Number.isFinite(Number(expireTs))) {
    result.endtime = Number(expireTs);
  }

  return Object.keys(result).length ? result : null;
}

function hasSubscriptionFields(payload) {
  if (!payload || typeof payload !== 'object') return false;
  return (
    'currentPlan' in payload ||
    'plan' in payload ||
    'planId' in payload ||
    'autoRenew' in payload ||
    'billingCycle' in payload ||
    'cycle' in payload ||
    'period' in payload ||
    'endtime' in payload ||
    'expireTime' in payload ||
    'expire_at' in payload ||
    'expireDate' in payload
  );
}

const comparisonRows = computed(() => [
  {
    id: 'gpt',
    label: t('pricing.priceComparisonGPT'),
    monthly: 'US$20',
    annual: 'US$240',
    icon: IconGpt,
    badge: 'OpenAI',
    isHighlight: false,
  },
  {
    id: 'claude',
    label: t('pricing.priceComparisonClaude'),
    monthly: 'US$25',
    annual: 'US$300',
    icon: IconClaude,
    badge: 'Anthropic',
    isHighlight: false,
  },
  {
    id: 'gemini',
    label: t('pricing.priceComparisonGemini'),
    monthly: 'US$20',
    annual: 'US$240',
    icon: IconGemini,
    badge: 'Google',
    isHighlight: false,
  },
  {
    id: 'combo',
    label: t('home.nav.logo'),
    monthly: 'US$4.9/9.9',
    annual: 'US$49/99',
    icon: '/uugpt_favicon_128.webp',
    badge: t('pricing.priceNote'),
    note: t('pricing.priceComparisonConclusion'),
    isHighlight: true,
  },
]);

// ---------- UI actions ----------
const toggleTheme = () => {
  isDark.value = !isDark.value;
  // 保存主题偏好到 localStorage
  saveTheme(isDark.value);
};

function goToChat() {
  try {
    window.open("/chat", "_blank");
  } catch (e) {
    toast.error(t('app.goToChatFailed', { default: 'Go to chat failed' }));
  }
}

async function handleLogin() {
  try {
    await userLogin();
  } catch (error) {
    // Login error
  }
}

function openProfile() {
  router.push('/chat');
}

async function subscribe(planKey, billingCycle) {
  if (!isLogin.value) {
    handleLogin();
    return;
  }
  if (!planKey) {
    return;
  }
  const pendingKey = `${planKey}_${billingCycle}`;
  if (pendingSubscriptions.has(pendingKey)) return;
  pendingSubscriptions.add(pendingKey);
  try {
    const lang = userSettingsStore.language || 'en';
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const mx = userStore.userMxPlan || '';
    const successUrl = buildPricingPayUrl(origin, 0, mx);
    const cancelUrl = buildPricingPayUrl(origin, 1, mx);
    const response = await subscribePlan(planKey, successUrl, cancelUrl, lang);
    const paymentUrl = response?.data?.payment_url || response?.payment_url || response?.url;
    if (paymentUrl) {
      window.location.href = paymentUrl;
    }
  } catch (error) {
    if (error.type === 'api') {
      const errorMsg = formatApiErrorMessage(error.message?.msg || error.message, t);
      toast.error(errorMsg);
    } else {
      toast.error(t('ERR.CONNECTION_FAILED', { default: 'Connection failed' }));
    }
  } finally {
    pendingSubscriptions.delete(pendingKey);
  }
}

function isSubscribing(planKey, billingCycle) {
  if (!planKey) return false;
  return pendingSubscriptions.has(`${planKey}_${billingCycle}`);
}

// 打开升级弹窗并计算折算信息
function upgradePlan(planId, billingCycle) {
  const targetPlan = planLookup.value?.[planId]?.[billingCycle];
  if (!targetPlan) {
    return;
  }
  const now = Date.now();
  const targetTrialDays = getPlanTrialDays(planId, billingCycle);
  const currentDailyPrice = getPlanDailyPrice(currentPlan.value, userBillingCycle.value);
  const targetDailyPrice = getPlanDailyPrice(planId, billingCycle);
  
  // 智能判断 endtime 是秒级还是毫秒级时间戳
  // 如果 endtime 小于 10^12 (2001-09-09)，认为是秒级，需要乘以 1000
  // 否则认为是毫秒级，直接使用
  const endtimeMs = endtime.value < 1e12 ? endtime.value * 1000 : endtime.value;
  const remainingMs = Math.max(0, endtimeMs - now);
  const remainingDays = Math.ceil(remainingMs / DAY_IN_MS);
  
  // 折算天数：先用剩余毫秒数计算折算后的毫秒数，再转换为天数并取整，避免精度丢失
  const convertedDays =
    currentDailyPrice > 0 && targetDailyPrice > 0
      ? Math.max(0, Math.floor((remainingMs * currentDailyPrice) / (targetDailyPrice * DAY_IN_MS)))
      : 0;

  const chargeDate = new Date(now + targetTrialDays * DAY_IN_MS);
  const expireDate = new Date(chargeDate.getTime() + convertedDays * DAY_IN_MS);
  const chargeAmount = formatPlanAmount(planId, billingCycle);

  upgradePreviewInfo.value = {
    planId: targetPlan.planKey,
    planName: formatPlanName(planId, billingCycle),
    trialDays: targetTrialDays,
    chargeAmount,
    chargeDate: Math.floor(chargeDate.getTime() / 1000),
    convertedDays,
    expireDate: Math.floor(expireDate.getTime() / 1000),
    hideCreditPreview: shouldHideMxCreditPreview(userStore.userMxPlan),
  };

  showUpgradeModal.value = true;
}

function cancelPlan() {
  // 打开取消订阅确认模态窗口
  showCancelModal.value = true;
}

function onCancelSubscriptionClick() {
  if (isMxBundledUser.value) {
    showMaxthonCancelBlockedModal.value = true;
    return;
  }
  cancelPlan();
}

// ---------- Billing calculations ----------
// 根据计划和周期获取日均价格
function getPlanDailyPrice(planId, cycle) {
  const plan = planLookup.value?.[planId]?.[cycle];
  if (!plan || !plan.price || !Number.isFinite(plan.price.amount)) return 0;
  const days = cycle === 'yearly' ? 365 : 30;
  return plan.price.amount / days;
}

// 获取计划对应的试用天数
function getPlanTrialDays(planId, cycle) {
  const plan = planLookup.value?.[planId]?.[cycle];
  return plan?.trialDays ?? 0;
}

// 生成金额文案
function formatPlanAmount(planId, cycle) {
  const plan = planLookup.value?.[planId]?.[cycle];
  if (!plan || !plan.price) return '';
  return formatCurrency(plan.price.amount);
}

// 拼接计划名称+周期展示用
function formatPlanName(planId, cycle) {
  const plan = planLookup.value?.[planId]?.[cycle];
  if (plan?.name) return plan.name;
  const planLabel =
    planId === 'pro' ? t('pricing.proPlanName') : planId === 'basic' ? t('pricing.basicPlanName') : '';
  const cycleLabel = cycle === 'yearly' ? t('pricing.yearly') : t('pricing.monthly');
  return `${planLabel} · ${cycleLabel}`;
}

// 根据 endtime 计算剩余天数
function getRemainingDays() {
  // 智能判断 endtime 是秒级还是毫秒级时间戳
  const endtimeMs = endtime.value < 1e12 ? endtime.value * 1000 : endtime.value;
  const remainingMs = Math.max(0, endtimeMs - Date.now());
  return Math.ceil(remainingMs / DAY_IN_MS);
}

// ---------- Success page functions ----------
// 从后端 API 加载订阅成功信息
async function loadSuccessInfo() {
  try {
    // 先获取最新的用户订阅信息
    await userGetInfo();
    await getPlansInfo();
    
    // 从 userStore 获取订阅信息
    const planMode = normalizePlanMode(userStore.userPlanMode);
    const billingCycle = normalizeBillingCycle(userStore.userSubMode);
    
    // 从 planLookup 获取计划详情
    const plan = planLookup.value?.[planMode]?.[billingCycle];
    
    if (plan) {
      successInfo.value.planName = plan.name || formatPlanName(planMode, billingCycle);
      successInfo.value.billingCycle = billingCycle;
      successInfo.value.trialDays = plan.trialDays || 0;
      successInfo.value.chargeAmount = plan.price ? formatCurrency(plan.price.amount) : '';
      
      // 计算扣款日期（如果有试用期，扣款日期 = 现在 + 试用天数）
      if (successInfo.value.trialDays > 0) {
        const now = Date.now();
        const chargeDateMs = now + successInfo.value.trialDays * DAY_IN_MS;
        successInfo.value.chargeDate = Math.floor(chargeDateMs / 1000);
      } else {
        // 没有试用期，扣款日期就是下一个计费周期开始时间
        const now = Date.now();
        const cycleDays = billingCycle === 'yearly' ? 365 : 30;
        const chargeDateMs = now + cycleDays * DAY_IN_MS;
        successInfo.value.chargeDate = Math.floor(chargeDateMs / 1000);
      }
      
      // 到期日期从 userStore.userPlanEndtime 获取
      if (userStore.userPlanEndtime > 0) {
        successInfo.value.expireDate = userStore.userPlanEndtime;
      }
      
      successInfo.value.convertedDays = userStore.userPlanConvertedDays || 0;
    } else {
      // 如果找不到计划，使用基本信息
      successInfo.value.planName = prettifyPlan(userStore.userPlanMode);
      successInfo.value.billingCycle = billingCycle;
      successInfo.value.trialDays = 0;
      successInfo.value.chargeDate = Math.floor(Date.now() / 1000);
      successInfo.value.expireDate = userStore.userPlanEndtime || 0;
      successInfo.value.convertedDays = userStore.userPlanConvertedDays || 0;
      successInfo.value.chargeAmount = '';
    }
  } catch (error) {
    // Failed to load success info
    if (error.type === 'api') {
      const errorMsg = formatApiErrorMessage(error.message?.msg || error.message, t);
      toast.error(errorMsg);
    }
    // 如果加载失败，至少显示基本信息
    successInfo.value.planName = prettifyPlan(userStore.userPlanMode);
    successInfo.value.billingCycle = normalizeBillingCycle(userStore.userSubMode);
  }
}

// 美化计划名称显示
function prettifyPlan(value = '') {
  if (!value) return '';
  return value
    .toString()
    .replace(/_/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, char => char.toUpperCase());
}

// 标准化时间戳（支持秒级和毫秒级）
function normalizeTimestamp(value) {
  if (value === null || value === undefined || value === '') return null;
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'number') return value < 1e12 ? value * 1000 : value;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const numeric = Number(trimmed);
    if (!Number.isNaN(numeric)) {
      return numeric < 1e12 ? numeric * 1000 : numeric;
    }
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.getTime();
    }
  }
  return null;
}

// 格式化日期显示
function formatSuccessDate(timestamp) {
  if (!timestamp) return '';
  const tsNumber = normalizeTimestamp(timestamp);
  if (!tsNumber) return '';
  try {
    const date = new Date(tsNumber);
    if (Number.isNaN(date.getTime())) return '';
    // 使用 i18n 的 d() 函数格式化日期
    if (d) {
      return d(date, { dateStyle: 'long' });
    }
    // 回退到 Intl.DateTimeFormat
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(date);
  } catch {
    return '';
  }
}

// 格式化计费周期显示
function formatSuccessBillingCycle(value = '') {
  if (!value) return '';
  const lower = value.toString().toLowerCase();
  if (lower === 'monthly') return t('pricing.monthly');
  if (lower === 'yearly' || lower === 'annual') return t('pricing.yearly');
  return prettifyPlan(lower);
}

// 格式化天数显示
function formatDayCount(value) {
  const num = Number(value || 0);
  if (!Number.isFinite(num) || num <= 0) {
    const locale = userSettingsStore.language || 'en';
    return locale.startsWith('zh') ? '0 天' : '0 days';
  }
  const locale = userSettingsStore.language || 'en';
  if (locale.startsWith('zh')) {
    return `${num} 天`;
  }
  if (num === 1) return '1 day';
  return `${num} days`;
}

// 格式化 tokens 数量
function formatTokens(value) {
  const num = Number(value || 0);
  if (!Number.isFinite(num) || num <= 0) return '0';
  const locale = userSettingsStore.language || 'en';
  
  if (locale.startsWith('zh')) {
    if (num >= 10000) {
      const wan = Math.floor(num / 10000);
      const remainder = num % 10000;
      if (remainder === 0) {
        return `${wan}万`;
      }
      return `${wan}.${Math.floor(remainder / 1000)}万`;
    }
    return num.toLocaleString('zh-CN');
  }
  
  // 英文等其他语言
  if (num >= 1000000) {
    const million = num / 1000000;
    if (million % 1 === 0) {
      return `${million} million`;
    }
    return `${million.toFixed(1)} million`;
  }
  if (num >= 1000) {
    const thousand = num / 1000;
    if (thousand % 1 === 0) {
      return `${thousand} thousand`;
    }
    return `${thousand.toFixed(1)} thousand`;
  }
  return num.toLocaleString();
}

// 获取指定类型的模型列表名称
function getModelNamesByType(planType, modelType) {
  if (!chatStore.aiModelList || !Array.isArray(chatStore.aiModelList)) {
    return '';
  }
  
  const models = chatStore.aiModelList.filter(model => {
    // 只过滤指定类型的模型
    if (model.type !== modelType) return false;
    
    // 根据 planType 进一步过滤
    if (planType === 'free') {
      // 免费计划只能使用 cheap 类型
      return modelType === 'cheap';
    } else if (planType === 'basic') {
      // 基础计划可以使用 cheap 和 normal 类型
      return modelType === 'cheap' || modelType === 'normal';
    } else if (planType === 'pro') {
      // 专业计划可以使用所有类型
      return true;
    }
    return false;
  });
  
  if (models.length === 0) return '';
  
  // 获取模型名称列表，优先使用 modelName，如果没有则使用 aiName
  const modelNames = models
    .map(m => m.modelName || m.aiName)
    .filter(Boolean)
    .filter((name, index, arr) => arr.indexOf(name) === index); // 去重
  
  if (modelNames.length === 0) return '';
  
  const locale = userSettingsStore.language || 'en';
  if (locale.startsWith('zh')) {
    return modelNames.join('、');
  }
  return modelNames.join(', ');
}

// 处理计划特性模板替换
function processPlanFeatures(planType, rawFeatures) {
  if (!Array.isArray(rawFeatures)) return [];
  
  const limitInfo = chatStore.limitInfo?.[planType] || {};
  const deviceLimit = limitInfo.did || 0;
  const cheapTokens = limitInfo.cheapTokens || 0;
  const normalTokens = limitInfo.normalTokens || 0;
  const expensiveTokens = limitInfo.expensiveTokens || 0;
  
  // 获取模型列表
  const cheapModels = getModelNamesByType(planType, 'cheap') || '';
  const normalModels = getModelNamesByType(planType, 'normal') || '';
  const expensiveModels = getModelNamesByType(planType, 'expensive') || '';
  
  // 格式化 tokens
  const formattedCheapTokens = formatTokens(cheapTokens);
  const formattedNormalTokens = formatTokens(normalTokens);
  const formattedExpensiveTokens = formatTokens(expensiveTokens);
  
  // 模板替换映射
  const replacements = {
    '{freeDeviceLimit}': String(deviceLimit),
    '{basicDeviceLimit}': String(deviceLimit),
    '{proDeviceLimit}': String(deviceLimit),
    '{deviceLimit}': String(deviceLimit),
    '{cheapModels}': cheapModels,
    '{normalModels}': normalModels,
    '{expensiveModels}': expensiveModels,
    '{formatedCheapTokensLimit}': formattedCheapTokens,
    '{formatedNormalTokensLimit}': formattedNormalTokens,
    '{formatedExpensiveTokensLimit}': formattedExpensiveTokens,
    '{cheapTokensLimit}': cheapTokens.toLocaleString(),
    '{normalTokensLimit}': normalTokens.toLocaleString(),
    '{expensiveTokensLimit}': expensiveTokens.toLocaleString(),
  };
  
  return rawFeatures.map(feature => {
    if (typeof feature !== 'string') return feature;
    let processed = feature;
    Object.entries(replacements).forEach(([key, value]) => {
      // 只有当 value 不为空时才替换，避免显示空值
      if (value) {
        processed = processed.replace(new RegExp(key.replace(/[{}]/g, '\\$&'), 'g'), value);
      }
    });
    return processed;
  });
}

// 前往聊天页面（成功页面使用）
function goToChatFromSuccess() {
  router.push('/chat');
}

// 关闭失败页面并返回 pricing
function closeFailurePage() {
  showFailurePage.value = false;
  // 清除 URL 参数
  router.replace('/pricing');
}


</script>

<style scoped>
/* 字体配置：Inter (英文) + Noto Sans SC (中文) + 系统字体回退 */
.pricing-dark,
.pricing-light {
  font-family: 'Inter', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB',
    'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-feature-settings: 'kern' 1, 'liga' 1;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.pricing-dark {
  background: radial-gradient(900px 480px at 80% -20%, rgba(16, 185, 129, 0.22), transparent 60%),
    radial-gradient(720px 420px at 12% 8%, rgba(6, 182, 212, 0.18), transparent 58%), #071219;
  color: #ffffff;
}

.pricing-dark .hero-bg {
  background: linear-gradient(140deg, rgba(6, 17, 24, 0.9) 0%, rgba(8, 25, 35, 0.95) 45%, rgba(6, 34, 41, 0.92) 100%);
}

.pricing-dark .mesh-overlay {
  background-image: linear-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.08) 1px, transparent 1px);
  background-size: 42px 42px, 42px 42px;
  animation: gridDrift 28s linear infinite;
}

.pricing-dark .grain-layer {
  background-image: radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px);
  background-size: 12px 12px;
  mix-blend-mode: soft-light;
}

.pricing-light {
  background: radial-gradient(820px 460px at 80% -15%, rgba(56, 189, 248, 0.18), transparent 70%),
    radial-gradient(680px 420px at 10% 0%, rgba(125, 211, 252, 0.14), transparent 65%), #f3fbfd;
  color: #0f2533;
}

.pricing-light .hero-bg {
  background: linear-gradient(
    145deg,
    rgba(240, 249, 252, 0.92) 0%,
    rgba(224, 244, 247, 0.94) 45%,
    rgba(211, 240, 239, 0.96) 100%
  );
}

.pricing-light .mesh-overlay {
  background-image: linear-gradient(rgba(14, 116, 144, 0.12) 1px, transparent 1px),
    linear-gradient(90deg, rgba(14, 116, 144, 0.12) 1px, transparent 1px);
  background-size: 46px 46px, 46px 46px;
  animation: gridDrift 32s linear infinite;
  mix-blend-mode: normal;
}

.pricing-light .grain-layer {
  background-image: radial-gradient(rgba(56, 189, 248, 0.08) 1px, transparent 1px);
  background-size: 14px 14px;
  mix-blend-mode: multiply;
}

.pricing-light .text-white {
  color: #0f2533;
}

.pricing-light .text-white\/80 {
  color: rgba(15, 37, 51, 0.82);
}

.pricing-light .text-white\/70 {
  color: rgba(15, 37, 51, 0.72);
}

.pricing-light .text-white\/60 {
  color: rgba(15, 37, 51, 0.6);
}

.pricing-light .text-white\/45 {
  color: rgba(15, 37, 51, 0.78);
}

.pricing-light .text-white\/5 {
  color: rgba(15, 37, 51, 0.05);
}

.pricing-light .bg-white\/5,
.pricing-light .bg-white\/\[0\.04\] {
  background-color: rgba(255, 255, 255, 0.92);
}

.pricing-light .bg-white\/10 {
  background-color: rgba(255, 255, 255, 0.9);
}

.pricing-light .border-white\/10,
.pricing-light .border-white\/5 {
  border-color: rgba(15, 111, 140, 0.16);
}

.pricing-light .ring-white\/10,
.pricing-light .ring-white\/15 {
  box-shadow: inset 0 0 0 1px rgba(15, 111, 140, 0.18);
}

.pricing-light .pricing-card {
  background: rgba(255, 255, 255, 0.98);
  border-color: rgba(14, 165, 233, 0.22);
  box-shadow: 0 16px 52px rgba(14, 116, 144, 0.15);
}

.pricing-light .pricing-card:hover {
  border-color: rgba(6, 182, 212, 0.35);
  box-shadow: 0 26px 72px rgba(6, 182, 212, 0.2);
}

.pricing-light .pricing-card.popular-card {
  background: linear-gradient(180deg, rgba(231, 254, 249, 0.96), rgba(242, 253, 255, 0.96));
  border-color: rgba(6, 148, 108, 0.35);
  box-shadow: 0 26px 80px rgba(6, 148, 108, 0.22);
}

.pricing-light .pricing-card.subscribed-card {
  background: linear-gradient(175deg, rgb(234 251 247 / 96%), rgb(245 252 255 / 95%));
    border-color: rgba(13, 148, 136, 0.4);
  border-width: 1px;
  border-radius: 1.625rem;
  box-shadow: 0 24px 72px rgba(13, 148, 136, 0.28) !important;
}

.pricing-light .pricing-card.subscribed-card::before {
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.45), rgba(6, 182, 212, 0.45));
}

.pricing-light .popular-pill {
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.25), rgba(14, 165, 233, 0.3));
  color: #064e3b;
  box-shadow: 0 14px 40px rgba(14, 165, 233, 0.24);
}

.pricing-light .popular-pill.subscribed-pill {
  background: linear-gradient(135deg, rgba(15, 118, 110, 0.22), rgba(6, 182, 212, 0.3));
  color: #065f46;
  box-shadow: 0 14px 40px rgba(6, 182, 212, 0.25);
}

.comparison-price {
  color: #ffffff;
  white-space: nowrap;
  flex-shrink: 0;
  font-family: 'Manrope', 'Inter', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, sans-serif;
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1;
}

.comparison-caption {
  color: rgba(255, 255, 255, 0.65);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  flex-shrink: 0;
}

.comparison-note {
  color: rgba(255, 255, 255, 0.75);
  line-height: 1.5;
}

.comparison-card {
  color: #ffffff;
}

.comparison-card--highlight {
  border-color: rgba(34, 197, 94, 0.4) !important;
  background: linear-gradient(170deg, rgba(15, 118, 110, 0.35), rgba(6, 182, 212, 0.28));
  box-shadow: 0 24px 70px rgba(6, 182, 212, 0.32) !important;
}

.comparison-icon {
  box-shadow: 0 12px 32px rgba(8, 47, 73, 0.25);
}

.comparison-badge {
  color: rgba(255, 255, 255, 0.7);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.pricing-light .cycle-pill {
  color: rgba(15, 37, 51, 0.7);
  font-weight: 600;
}

.pricing-light .cycle-pill--active {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.24), rgba(34, 197, 94, 0.28));
  color: #0f2533;
  box-shadow: 0 10px 28px rgba(59, 130, 246, 0.18);
}

.pricing-light .theme-label {
  color: #0f2533;
}

.pricing-dark .theme-label {
  color: rgba(255, 255, 255, 0.85);
}

.theme-toggle {
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid transparent;
  transition: background 0.3s ease, border 0.3s ease, color 0.3s ease;
}

.pricing-dark .theme-toggle {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.85);
  box-shadow: 0 12px 36px rgba(6, 182, 212, 0.22);
}

.pricing-light .theme-toggle {
  background: rgba(255, 255, 255, 0.85);
  border-color: rgba(14, 165, 233, 0.18);
  color: #0f2533;
  box-shadow: 0 14px 40px rgba(14, 165, 233, 0.15);
}

.bg-switch-track {
  transition: background-color 0.3s ease;
}

.pricing-dark .bg-switch-track {
  background: rgba(255, 255, 255, 0.18);
}

.pricing-light .bg-switch-track {
  background: rgba(14, 165, 233, 0.2);
}

.bg-switch-thumb {
  transition: transform 0.3s ease, background 0.3s ease;
}

.pricing-dark .bg-switch-thumb {
  background: #ffffff;
}

.pricing-light .bg-switch-thumb {
  background: rgba(15, 111, 140, 0.95);
}

.hero-title {
  font-size: clamp(2rem, 1.5rem + 2.2vw, 3.2rem);
  line-height: 1.15;
}

.hero-subtitle,
.section-subtitle {
  font-size: clamp(1rem, 0.95rem + 0.5vw, 1.2rem);
  line-height: 1.6;
}

.pricing-light .hero-subtitle {
  color: rgba(15, 37, 51, 0.72);
}

.section-title {
  font-size: clamp(1.5rem, 1.2rem + 1.1vw, 2.2rem);
  line-height: 1.25;
}

.cycle-pill {
  position: relative;
  z-index: 1;
  padding: 0.35rem 1.35rem;
  border-radius: 9999px;
  color: rgba(255, 255, 255, 0.65);
  font-weight: 600;
  transition: all 0.25s ease;
}

.cycle-pill--active {
  color: #ffffff;
  background: linear-gradient(135deg, rgba(45, 212, 191, 0.28), rgba(6, 182, 212, 0.35));
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.08) inset, 0 14px 40px rgba(6, 182, 212, 0.25);
}

.pricing-card.popular-card {
  border-color: rgba(94, 234, 212, 0.6);
  background: rgba(15, 54, 63, 0.65);
}

.pricing-card.subscribed-card {
  border-color: rgba(34, 197, 94, 0.45);
  background: linear-gradient(175deg, rgba(15, 118, 110, 0.55), rgba(6, 182, 212, 0.32));
  box-shadow: 0 24px 70px rgba(6, 182, 212, 0.35) !important;
  position: relative;
}

.pricing-card.subscribed-card::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 1.5rem;
  padding: 2px;
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.75), rgba(6, 182, 212, 0.55));
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
  pointer-events: none;
  animation: gradientShift 3s ease-in-out infinite;
}

.popular-pill {
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  z-index: 10;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  border-radius: 999px;
  padding: 0.35rem 0.9rem;
  background: linear-gradient(135deg, rgba(94, 234, 212, 0.28), rgba(45, 212, 191, 0.38));
  color: #ccfbf1;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  box-shadow: 0 10px 30px rgba(13, 148, 136, 0.35);
}

.popular-pill.subscribed-pill {
  background: linear-gradient(135deg, rgba(15, 118, 110, 0.4), rgba(6, 182, 212, 0.45));
  color: #d1fae5;
  box-shadow: 0 10px 30px rgba(6, 182, 212, 0.45);
}

.price-amount {
  font-size: clamp(2rem, 1.6rem + 2vw, 3rem);
  letter-spacing: -0.03em;
  font-family: 'Manrope', 'Inter', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, sans-serif;
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1;
}

@keyframes gridDrift {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(-24px, -18px, 0) scale(1.015);
  }
  100% {
    transform: translate3d(0, 0, 0) scale(1);
  }
}

@keyframes gradientShift {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.75;
  }
}

@media (max-width: 640px) {
  .mesh-overlay {
    background-size: 30px 30px, 30px 30px;
    opacity: 0.18;
  }
  .pricing-card {
    padding: 1.5rem;
  }
  .popular-pill {
    top: 1rem;
    right: 1rem;
  }
}

.pricing-light .neon-btn,
.pricing-light .neon-solid {
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.18), rgba(56, 189, 248, 0.22));
  border: 1px solid rgba(14, 165, 233, 0.28);
  color: #0f2533;
  box-shadow: 0 12px 38px rgba(56, 189, 248, 0.25);
}

.pricing-light .neon-btn:hover,
.pricing-light .neon-solid:hover {
  color: #0f2533;
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.22), rgba(16, 185, 129, 0.26));
  box-shadow: 0 16px 48px rgba(16, 185, 129, 0.28);
}

.pricing-light .text-emerald-200,
.pricing-light .text-emerald-200\/80 {
  color: #0f766e;
}

.pricing-light .text-cyan-200\/80,
.pricing-light .text-cyan-200 {
  color: #0f6c9a;
}

.pricing-light .comparison-card {
  background: rgba(255, 255, 255, 0.92);
  border-color: rgba(14, 165, 233, 0.2);
  box-shadow: 0 18px 60px rgba(14, 116, 144, 0.16) !important;
  color: #0f2533;
}

.pricing-light .comparison-card--highlight {
  border-color: rgba(13, 148, 136, 0.36) !important;
  background: linear-gradient(170deg, rgba(191, 242, 232, 0.95), rgba(219, 244, 255, 0.94));
  box-shadow: 0 24px 72px rgba(13, 148, 136, 0.24) !important;
}

.pricing-light .comparison-icon {
  background: rgba(240, 249, 255, 0.9);
  box-shadow: 0 12px 28px rgba(59, 130, 246, 0.18);
}

.pricing-light .comparison-badge {
  color: rgba(15, 37, 51, 0.6);
}

.pricing-light .comparison-caption {
  color: rgba(15, 37, 51, 0.55);
}

.pricing-light .comparison-price {
  color: #0f2533;
}

.pricing-light .comparison-note {
  color: rgba(15, 37, 51, 0.68);
  border-color: rgba(14, 165, 233, 0.15);
}

.auth-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: rgba(255, 255, 255, 0.1);
  padding: 0.35rem 1.5rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: #ffffff;
  transition: background 0.2s ease, transform 0.2s ease, color 0.2s ease;
  backdrop-filter: blur(12px);
}

.auth-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-1px);
}

.pricing-light .auth-btn {
  border-color: rgba(15, 37, 51, 0.15);
  background: rgba(255, 255, 255, 0.92);
  color: #0f2533;
}

.auth-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 2.75rem;
  width: 2.75rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  background: rgba(255, 255, 255, 0.12);
  padding: 0.15rem;
  transition: transform 0.2s ease, background 0.2s ease;
  backdrop-filter: blur(12px);
}

.auth-avatar:hover {
  transform: translateY(-1px);
  background: rgba(255, 255, 255, 0.2);
}

.pricing-light .auth-avatar {
  border-color: rgba(15, 37, 51, 0.15);
  background: rgba(255, 255, 255, 0.92);
}
</style>
