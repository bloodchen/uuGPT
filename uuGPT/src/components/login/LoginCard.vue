<!-- 登录卡片 -->
<!-- 登录卡片已经废弃，使用maxthon通用登录页面代替 -->
<template>
  <teleport to="body">
    <transition name="fade">
      <div class="fixed inset-0 z-[9999] w-screen flex items-center justify-center"
        :style="{ height: '100dvh' }"
        :class="isPage ? '' : 'bg-black/60 backdrop-blur-sm'">
        <div
          class="px-2 bg-white md:shadow-md w-full max-w-[100vw] md:w-[30rem] flex flex-col relative"
          :style="{
            height: '100dvh',
            maxHeight: 'min(32rem, calc(100dvh - 2rem))',
            paddingBottom: 'env(safe-area-inset-bottom)'
          }"
          :class="[isPage ? 'rounded-xl' : 'md:rounded-xl', 'md:h-auto', 'md:max-h-[min(32rem,calc(100dvh-2rem))]']" @click.stop>
          <!-- 固定的关闭按钮区域 -->
          <div class="flex-shrink-0 relative px-4 pt-4">
            <button
              class="absolute top-4 right-4 p-1.5 rounded-full hover:bg-gray-100 active:scale-95 transition-colors duration-200 text-textmain/40 z-10"
              @click="close">
              <IconClose size="20" class="text-textmain/40" />
            </button>
          </div>

          <!-- 可滚动的内容区域 -->
          <div class="flex-1 overflow-y-auto px-3 sm:px-24 md:px-14 pb-10 pt-4">
            <!-- 邮箱登录 -->
            <transition name="fade">
              <div v-if="loginPageName === status_email" class="w-full flex flex-col items-center justify-center">
                <h1 class="mb-8 mt-6 text-2xl font-bold text-center flex items-center justify-center space-x-3">
                  <img :src="UUGPTPIcon" alt="UUGPT" class="w-10 h-10" />
                  <span class="text-textmain">{{ $t("login.title") }}</span>
                </h1>
                <form class="w-full">
                  <!-- 邮箱输入 -->
                  <div class="relative w-full">
                    <label for="email" class="sr-only">
                      {{ $t("login.email", { default: "Email" }) }}
                    </label>
                    <IconAccount class="absolute left-3 top-3 w-5 h-5 text-themegreen" />
                    <input type="email" v-model="email" required autofocus :placeholder="$t('login.emailPlaceholder', { default: 'Email' })
                      "
                      class="w-full pl-10 py-2 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-themegreen focus:border-transparent placeholder-gray-300" />
                  </div>

                  <!-- 同意条款 -->
                  <div class="mt-2 flex items-center cursor-pointer px-3 py-2 gap-3 hover:bg-gray-100 rounded-md"
                    @click="isAgree = !isAgree">
                    <input type="checkbox" id="terms" :checked="isAgree" class="w-4 h-4 accent-themegreen"
                      @click.stop="isAgree = !isAgree" @change.prevent />
                    <label class="text-sm flex-1">{{
                      t("login.agreeTerms", { default: "I agree with the" })
                    }}
                      <a class="hover:font-bold transition-all duration-200" href="./terms" target="_blank"
                        @click.stop>{{
                          t("login.serviceTermsLink", { default: "EULA" })
                        }}</a>
                      &
                      <a class="hover:font-bold transition-all duration-200" href="./privacy" target="_blank"
                        @click.prevent.stop>{{
                          t("home.footer.privacy", {
                            default: "Privacy Policy",
                          })
                        }}</a></label>
                  </div>

                  <!-- 下一步按钮 -->
                  <button @click.prevent="handleCheckEmail" type="submit" :disabled="isWaitting"
                    :class="isMaxthon ? 'mt-10' : 'mt-5'"
                    class="w-full bg-themegreen py-2 rounded-md hover:bg-themegreenhover active:scale-95 transition-all duration-200 disabled:opacity-50 flex items-center justify-center space-x-2">
                    <span class="ml-2 text-white">{{
                      t("login.nextStep", { default: "Next" })
                    }}</span>
                    <IconLoading v-if="isWaitting" class="w-5 h-5 text-white/60" />
                    <IconArrowRight v-else class="w-5 h-5 text-white" />
                  </button>
                </form>
                <div v-if="isMaxthon || canGoogleLogin" class="flex w-full items-center my-6">
                  <div class="flex-grow h-px bg-gray-300"></div>
                  <span class="px-4 text-gray-500 text-sm whitespace-nowrap">{{
                    t("login.or", { default: "or" })
                  }}</span>
                  <div class="flex-grow h-px bg-gray-300"></div>
                </div>

                <div v-if="isMaxthon" class="text-center w-full">
                  <button
                    class="w-full bg-white border border-gray-300 text-gray-700 text-sm py-2 rounded-md hover:bg-gray-100 flex items-center justify-center transition-all duration-200 active:scale-95">
                    <IconMaxthon class="w-5 h-5 mr-2" />
                    {{
                      t("login.loginWithMaxthon", {
                        default: "Continue with Maxthon",
                      })
                    }}
                    <span v-if="isLoginLoading && loginType === 'maxthon'" class="message-loader w-6 h-6 ml-3"></span>
                  </button>
                </div>
                <div v-if="canGoogleLogin" class="text-center w-full mt-3">
                  <div id="gis-login-button" :style="{ display: showGisButton ? 'block' : 'none' }">
                    <div id="g_id_onload"
                      data-client_id="111015791863-mvevc0jau39k9mrocfisr6cn9nr39pqj.apps.googleusercontent.com"
                      data-callback="handleCredentialResponse" data-auto_prompt="false"></div>

                    <div class="g_id_signin" data-type="standard" data-size="large" data-theme="outline"
                      data-text="signin_with" data-shape="rectangular"></div>
                  </div>
                  <button v-if="canFedCM" id="fedcm-login" @click="handleLoginWithGoogle_FedCM"
                    class="w-full bg-white border border-gray-300 text-gray-700 text-sm py-2 rounded-md hover:bg-gray-100 flex items-center justify-center transition-all duration-200 active:scale-95">
                    <IconGoogle class="w-5 h-5 mr-2" />
                    {{
                      t("login.loginWithGoogle", {
                        default: "Continue with Google",
                      })
                    }}
                    <!-- <span v-if="isLoginLoading && loginType === 'google'" class="message-loader w-6 h-6 ml-3"></span> -->
                    <span v-if="isWaitting" class="message-loader w-6 h-6 ml-3"></span>
                  </button>
                </div>
              </div>
            </transition>
            <!-- 密码登录 -->
            <transition name="fade">
              <div v-if="loginPageName === status_password" class="w-full flex flex-col items-center justify-center">
                <!-- 登录框左上角标题栏 -->
                <div class="flex items-center mt-4 mb-6 justify-start w-full">
                  <button @click.prevent="back" :aria-label="t('login.back', { default: 'back' })"
                    class="-ml-2 mr-2 p-1.5 rounded-full text-gray-700 text-xl cursor-pointer transition-colors duration-300 hover:bg-gray-200 focus:outline-none rounded">
                    <IconBack size="24" class="text-gray-700" />
                  </button>
                  <span class="text-lg font-semibold">{{
                    t("login.loginTitle", { default: "Password" })
                  }}</span>
                </div>

                <!-- 填写密码表单 -->
                <form class="w-full">
                  <h3 class="ml-1 mb-5 text-themegreen text-base font-semibold leading-tight">
                    <span class="mr-3">🎉</span>{{ t("login.welcomeBack") }}
                  </h3>
                  <div class="mb-5 flex">
                    <div class="flex items-center bg-gray-100 rounded-md p-2 pr-4 text-sm">
                      <IconUserDefault class="w-5 h-5 mr-2" />
                      <span>{{ email ? email : "User" }}</span>
                    </div>
                  </div>
                  <div class="relative w-full mb-4">
                    <span class="absolute inset-y-0 left-0 flex items-center pl-3">
                      <IconPassword class="w-5 h-5 text-themegreen" />
                    </span>
                    <input :type="showPassword ? 'text' : 'password'" v-model="password" :placeholder="t('login.passwordPlaceholder', { default: 'Password' })
                      "
                      class="w-full pl-10 py-2 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-themegreen focus:border-transparent placeholder-gray-300" />
                    <button @click.prevent="showPassword = !showPassword" type="button"
                      class="absolute inset-y-1 right-1 flex items-center px-2.5 cursor-pointer bg-white hover:bg-gray-100 rounded-md"
                      aria-label="Toggle password visibility">
                      <IconEyeClose v-if="showPassword" class="w-4 h-4 text-gray-400" />
                      <IconEyeOpen v-else class="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                  <button @click.prevent="handleLogin" :disabled="isWaitting" type="submit"
                    class="w-full mt-8 bg-themegreen py-2 rounded-md hover:bg-themegreenhover active:scale-95 transition-all duration-200 disabled:opacity-50 flex items-center justify-center space-x-2">
                    <span class="ml-2 text-white">{{
                      t("login.login", { default: "Login" })
                    }}</span>
                    <IconLoading v-if="isWaitting" class="w-5 h-5 text-white/60" />
                    <IconArrowRight v-else class="w-5 h-5 text-white" />
                  </button>
                  <div class="my-4 text-center">
                    <button @click.prevent="nextStep(status_forgetPassword)"
                      class="w-full py-2.5 text-sm text-themegreen hover:text-themegreenhover hover:bg-themegreen/10 px-5 rounded-md transition-all active:scale-95 duration-200">
                      {{
                        t("login.forgotPassword", {
                          default: "Forgot Password?",
                        })
                      }}
                    </button>
                  </div>
                </form>
              </div>
            </transition>
            <!-- 输验证码 -->
            <transition name="fade">
              <div v-if="loginPageName === status_vcode" class="w-full flex flex-col items-center justify-center">
                <!-- 左上角输入验证码标题栏 -->
                <div class="flex items-center mt-4 mb-6 justify-start w-full">
                  <button @click="back" :aria-label="t('login.back', { default: 'back' })"
                    class="-ml-2 mr-2 p-1.5 rounded-full text-gray-700 text-xl cursor-pointer transition-colors duration-300 hover:bg-gray-200 focus:outline-none rounded">
                    <IconBack size="24" class="text-gray-700" />
                  </button>
                  <span class="text-lg font-semibold">{{
                    t("login.enterVerificationTitle", {
                      default: "Enter Verification Code",
                    })
                  }}</span>
                </div>
                <form @submit.prevent class="w-full">
                  <p class="mb-2 text-sm text-gray-500 px-2">
                    {{
                      t("login.enterVerificationCode", {
                        email: email
                      })
                    }}
                  </p>
                  <!-- 发送验证码按钮，有倒计时，加载完成后先自动发送一次 -->
                  <button @click.prevent="handleSendRigisterVcode" :disabled="sendedVcode" type="button"
                    class="text-themegreen text-sm hover:underline p-2 mb-5">
                    {{
                      sendedVcode
                        ? t("login.resendVerificationCode", {
                          timeLeft: timeLeft,
                        })
                        : t("login.sendVerificationCode")
                    }}
                  </button>
                  <div class="relative w-full mb-4">
                    <span class="absolute inset-y-0 left-0 flex items-center pl-3">
                      <IconVerify class="w-5 h-5 text-themegreen" />
                    </span>
                    <input type="text" v-model="verifyCode" :placeholder="t('login.verificationCodePlaceholder', {
                      default: 'Verification Code',
                    })
                      "
                      class="w-full pl-10 py-2 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-themegreen focus:border-transparent placeholder-gray-300" />
                  </div>
                  <button @click.prevent="handleVerifyRigisterVcode"
                    :disabled="isWaitting || !validateInput(verifyCode, 'verifyCode')" type="submit"
                    class="w-full mt-8 bg-themegreen py-2 rounded-md hover:bg-themegreenhover active:scale-95 transition-all duration-200 disabled:opacity-50 flex items-center justify-center space-x-2">
                    <span class="ml-2 text-white">{{
                      t("login.nextStep", { default: "Next" })
                    }}</span>
                    <IconLoading v-if="isWaitting" class="w-5 h-5 text-white/60" />
                    <IconArrowRight v-else class="w-5 h-5 text-white" />
                  </button>
                </form>
              </div>
            </transition>
            <!-- 忘记密码重置 -->
            <transition name="fade">
              <div v-if="loginPageName === status_forgetPassword"
                class="w-full flex flex-col items-center justify-center">
                <!-- 登录框左上角标题栏 -->
                <div class="flex items-center mt-4 mb-6 justify-start w-full">
                  <button @click.prevent="back" :aria-label="t('login.back', { default: 'back' })"
                    class="-ml-2 mr-2 p-1.5 rounded-full text-gray-700 text-xl cursor-pointer transition-colors duration-300 hover:bg-gray-200 focus:outline-none rounded">
                    <IconBack size="24" class="text-gray-700" />
                  </button>
                  <span class="text-lg font-semibold">{{
                    t("login.resetPasswordTitle", { default: "Reset Password" })
                  }}</span>
                </div>
                <form class="w-full">
                  <p class="mb-2 text-sm text-gray-500 px-2">
                    {{
                      t('login.enterVerificationCode', {
                        email: email
                      })
                    }}
                  </p>
                  <!-- 发送验证码按钮，有倒计时，加载完成后先自动发送一次 -->
                  <button @click.prevent="handleSendForgetPasswordVcode" :disabled="sendedVcode" type="button"
                    class="text-themegreen text-sm hover:underline p-2 mb-4">
                    {{
                      sendedVcode
                        ? t("login.resendVerificationCode", {
                          timeLeft: timeLeft
                        })
                        : t("login.sendVerificationCode")
                    }}
                  </button>
                  <div class="relative w-full mb-4">
                    <span class="absolute inset-y-0 left-0 flex items-center pl-3">
                      <IconVerify class="w-5 h-5 text-themegreen" />
                    </span>
                    <input type="text" v-model="f_verifyCode"
                      :placeholder="t('login.verificationCodePlaceholder', { default: 'Verification Code' })"
                      class="w-full pl-10 py-2 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-themegreen focus:border-transparent placeholder-gray-300" />
                  </div>
                  <div class="relative w-full mb-4">
                    <span class="absolute inset-y-0 left-0 flex items-center pl-3">
                      <IconPassword class="w-5 h-5 text-themegreen" />
                    </span>
                    <input type="password" v-model="f_password"
                      :placeholder="t('login.resetPasswordPlaceholder', { default: 'Reset Password' })"
                      class="w-full pl-10 py-2 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-themegreen focus:border-transparent placeholder-gray-300" />
                    <button @click="showPassword = !showPassword" type="button"
                      class="absolute inset-y-1 right-1 flex items-center px-2.5 cursor-pointer bg-white hover:bg-gray-100 rounded-md"
                      aria-label="Toggle password visibility">
                      <IconEyeClose v-if="showPassword" class="w-4 h-4 text-gray-400" />
                      <IconEyeOpen v-else class="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                  <div class="relative w-full mb-4">
                    <span class="absolute inset-y-0 left-0 flex items-center pl-3">
                      <IconResetPassword class="w-5 h-5 text-themegreen" />
                    </span>
                    <input type="password" v-model="f_confirmPassword"
                      :placeholder="t('login.confirmPasswordPlaceholder', { default: 'Enter Password again' })"
                      class="w-full pl-10 py-2 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-themegreen focus:border-transparent placeholder-gray-300" />
                    <button @click="showPassword = !showPassword" type="button"
                      class="absolute inset-y-1 right-1 flex items-center px-2.5 cursor-pointer bg-white hover:bg-gray-100 rounded-md"
                      aria-label="Toggle password visibility">
                      <IconEyeClose v-if="showPassword" class="w-4 h-4 text-gray-400" />
                      <IconEyeOpen v-else class="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                  <button :disabled="isWaitting ||
                    !validateInput(f_verifyCode, 'verifyCode') ||
                    !validateInput(f_password, 'password') ||
                    !validateInput(f_confirmPassword, 'password') ||
                    f_password !== f_confirmPassword" @click.prevent="handleResetPassword" type="submit"
                    class="w-full mt-8 bg-themegreen py-2 rounded-md hover:bg-themegreenhover active:scale-95 transition-all duration-200 disabled:opacity-50 flex items-center justify-center space-x-2">
                    <span class="ml-2 text-white">{{
                      t("login.confirmAndLogin", { default: "Next" })
                    }}</span>
                    <IconLoading v-if="isWaitting" class="w-5 h-5 text-white/60" />
                    <IconArrowRight v-else class="w-5 h-5 text-white" />
                  </button>
                </form>
              </div>
            </transition>
            <!-- 注册设置密码 -->
            <transition name="fade">
              <div v-if="loginPageName === status_setPassword" class="w-full flex flex-col items-center justify-center">
                <!-- 登录框左上角标题栏 -->
                <div class="flex items-center mt-4 mb-6 justify-start w-full">
                  <button @click="back" :aria-label="t('login.back', { default: 'back' })"
                    class="-ml-2 mr-2 p-1.5 rounded-full text-gray-700 text-xl cursor-pointer transition-colors duration-300 hover:bg-gray-200 focus:outline-none rounded">
                    <IconBack size="24" class="text-gray-700" />
                  </button>
                  <span class="text-lg font-semibold">{{
                    t("login.setPasswordTitle", { default: "Set Password" })
                  }}</span>
                </div>
                <form class="w-full">
                  <p class="mb-4 text-sm text-gray-500 px-2">
                    {{ t("login.setPasswordText", { default: "Set Password" }) }}
                  </p>
                  <div class="relative w-full mb-4">
                    <span class="absolute inset-y-0 left-0 flex items-center pl-3">
                      <IconPassword class="w-5 h-5 text-themegreen" />
                    </span>
                    <input type="password" v-model="r_password"
                      :placeholder="t('login.setPasswordPlaceholder', { default: 'Set Password' })"
                      class="w-full pl-10 py-2 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-themegreen focus:border-transparent placeholder-gray-300" />
                  </div>
                  <div class="relative w-full mb-4">
                    <span class="absolute inset-y-0 left-0 flex items-center pl-3">
                      <IconResetPassword class="w-5 h-5 text-themegreen" />
                    </span>
                    <input type="password" v-model="r_confirmPassword"
                      :placeholder="t('login.confirmPasswordPlaceholder', { default: 'Enter Password again' })"
                      class="w-full pl-10 py-2 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-themegreen focus:border-transparent placeholder-gray-300" />
                  </div>
                  <button @click.prevent="handleRigister" :disabled="isWaitting ||
                    !validateInput(r_password, 'password') ||
                    !validateInput(r_confirmPassword, 'password') ||
                    r_password !== r_confirmPassword" type="submit"
                    class="w-full mt-8 mb-4 bg-themegreen py-2 rounded-md hover:bg-themegreenhover active:scale-95 transition-all duration-200 disabled:opacity-50 flex items-center justify-center space-x-2">
                    <span class="ml-2 text-white">{{
                      t("login.confirmAndLogin", { default: "Next" })
                    }}</span>
                    <IconLoading v-if="isWaitting" class="w-5 h-5 text-white/60" />
                    <IconArrowRight v-else class="w-5 h-5 text-white" />
                  </button>
                </form>
              </div>
            </transition>
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>
<script setup>
import { ref, defineEmits, defineProps, computed, onMounted, watch } from "vue";
import { useI18n } from "vue-i18n";
import UUGPTPIcon from "/favicon.ico";
import { toast } from "@/manages/toast.js";
import {
  IconAccount,
  IconBack,
  IconEyeClose,
  IconEyeOpen,
  IconForgot,
  IconPassword,
  IconResetPassword,
  IconVerify,
  IconGoogle,
  IconMaxthon,
  IconClose,
  IconLoading,
  IconArrowRight,
  IconUserDefault,
} from "@/components/icons";
import {
  userVerifyRigisterVcode,
  userSendRigisterVcode,
  userCheckEmail,
  userLoginWithEmail,
  userGetInfo, 
  userSendForgetPasswordVcode, 
  userResetPassword, 
  userLoginWithGoogle_verify_google_token,
  userLoginWithMaxthon,
  userRegister
} from "@/manages/userManager";
import { useUserStore } from "@stores/userStores";
const userStore = useUserStore();
const { t } = useI18n();
const emit = defineEmits(["close-card", "login-success"]);

const props = defineProps({
  isPage: {
    type: Boolean,
    default: false,
  },
});

const isPage = computed(() => props.isPage);
const isMaxthon = ref(true);
const canGoogleLogin = ref(true);

// 响应式数据
const email = ref("");
const password = ref("");
const confirmPassword = ref("");
const verifyCode = ref("");
const isAgree = ref(true);
const showPassword = ref(false);

//忘记密码-重置密码
const f_password = ref("");
const f_confirmPassword = ref("");
const f_verifyCode = ref("");
//注册-设置密码
const r_password = ref("");
const r_confirmPassword = ref("");
// 加载状态
const isWaitting = ref(false); // 是否正在加载中，用于控制按钮的禁用和loading状态
const sendedVcode = ref(false); // 是否正在发送验证码
const timeLeft = ref(0); //验证码倒计时
const isLoginLoading = ref(false); // 第三方登录加载状态
const loginType = ref(""); // 登录类型：'maxthon' 或 'google'
const canFedCM = ref(false); // 是否支持FedCM
const showGisButton = ref(false); // 是否显示GIS按钮
//状态常量
const status_email = "email";
const status_password = "password";
const status_vcode = "vcode";
const status_forgetPassword = "forgetPassword";
const status_setPassword = "setPassword";
const currentStatus = ref([]);
const loginPageName = ref("");
loginPageName.value = status_email;

let startCountdownTimer = null;
let code_id = '';
watch(sendedVcode, (newVal) => {
  if (newVal) {
    if (startCountdownTimer) clearInterval(startCountdownTimer);
    startCountdownTimer = null;
    startCountdownTimer = startCountdown(5 * 60);
  }
});


onMounted(() => {
  // email.value = '18636399676@163.com';
  // loginPageName.value = status_setPassword;
  window.handleCredentialResponse = CredentialResponseCallback;

  const script = document.createElement('script');
  script.src = 'https://accounts.google.com/gsi/client';
  script.onload = () => {
    canGoogleLogin.value = true;
    if (isFedCMCapable()) {
      canFedCM.value = true;
      showGisButton.value = false;
    } else {
      canFedCM.value = false;
      showGisButton.value = true;
    }
  }
  document.head.appendChild(script)
});

const close = () => {
  emit("close-card");
};

const loginSuccess = () => {
  emit('login-success');
}

const back = () => {
  // 返回到上一个状态或邮箱登录页面
  if (currentStatus.value.length > 0) {
    currentStatus.value.pop();
  }
  loginPageName.value = currentStatus.value[currentStatus.value.length - 1] || status_email;
};
const nextStep = (nextStatus) => {
  currentStatus.value.push(nextStatus);
  loginPageName.value = nextStatus;
}

const handleCheckEmail = async (event) => {

  try {
    isWaitting.value = true;
    let data = await userCheckEmail(email.value);
    if (data) {
      nextStep(status_password);
    } else {
      nextStep(status_vcode);
    }
  } catch (error) {
    // Login error
  } finally {
    isWaitting.value = false;
  }

}

const handleLogin = async (event) => {

  try {
    isWaitting.value = true;
    await userLoginWithEmail(email.value, password.value);
    await userGetInfo();
    loginSuccess();
  } catch (error) {
  } finally {
    isWaitting.value = false;
  }
}

const handleResetPassword = async (event) => {
  try {
    isWaitting.value = true;
    let data = await userResetPassword(email.value, f_password.value, f_verifyCode.value);
    password.value = f_password.value;
    handleLogin();
  } catch (error) {
    if (error.message.msg === 'ERR_CODE_ERROR') f_verifyCode.value = "";
  } finally {
    isWaitting.value = false;
  }
}

const handleSendForgetPasswordVcode = async (event) => {
  try {
    sendedVcode.value = true;
    await userSendForgetPasswordVcode(email.value);
    toast.success(t('login.verificationCodeSentSuccess'));
  } catch (error) {
    sendedVcode.value = false;
  }
}

const handleSendRigisterVcode = async (event) => {
  code_id = Math.random().toString(36).substring(2, 15);
  try {
    sendedVcode.value = true;
    await userSendRigisterVcode(email.value, code_id);
    toast.success(t('login.verificationCodeSentSuccess'));
  } catch (error) {
    sendedVcode.value = false;
  }
}

const handleVerifyRigisterVcode = async (event) => {
  try {
    isWaitting.value = true;
    await userVerifyRigisterVcode(verifyCode.value, code_id);
    toast.success(t('login.verifySuccess'));
    code_id = '';
    nextStep(status_setPassword);
  } catch (error) {
    verifyCode.value = "";
  } finally {
    isWaitting.value = false;
  }
}

const handleRigister = async (event) => {
  try {
    isWaitting.value = true;
    await userRegister(email.value, r_password.value);
    toast.success(t('login.rigisterSuccess'));
    loginSuccess();
  } catch (error) {
  } finally {
    isWaitting.value = false;
  }
}

const handleLoginWithGoogle_FedCM = async (event) => {
  try {
    isWaitting.value = true;
    const credential = await navigator.credentials.get({
      identity: {
        providers: [
          {
            configURL: "https://accounts.google.com/gsi/fedcm.json",
            clientId:
              "111015791863-mvevc0jau39k9mrocfisr6cn9nr39pqj.apps.googleusercontent.com",
          },
        ],
      },
      mediation: "optional",
    });

    if (credential) {
      // FedCM 成功登录
      toast.success(t("login.loginSuccess", { default: "Login success" }));
      CredentialResponseCallback({ credential: credential.token });
    } else {
      throw new Error();
    }
  } catch (err) {
    canFedCM.value = false;
    showGisButton.value = true;
    toast.error(t("login.loginError", { default: "Login error" }));
  }finally{
    isWaitting.value = false;
  }
}

const handleLoginWithMaxthon = async (event) => {
  try{
    isWaitting.value = true;
    await userLoginWithMaxthon();
  }catch(error){
    toast.error(error.message);
  }finally{
    isWaitting.value = false;
  }
}

//倒计时
const startCountdown = (time) => {
  timeLeft.value = time;
  let timer = setInterval(() => {
    timeLeft.value--;
    if (timeLeft.value <= 0) {
      sendedVcode.value = false;
      clearInterval(timer);
    }
  }, 1000);
  return timer;
}

//验证输入内容格式
const validateInput = (input, type = 'email') => {
  if (input.length === 0) return false;
  if (type === 'email') {
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(input);
  } else if (type === 'password') {
    //验证6-24位,必须包含数字和字母
    return /^.{6,24}$/.test(input) && /[a-zA-Z]/.test(input) && /[0-9]/.test(input);
  } else if (type === 'verifyCode') {
    return /^[0-9]{6}$/.test(input);
  }
  return false;
}

const isFedCMCapable = () => {
  try {
    const ua = navigator.userAgent;
    // 显式排除 Safari / iOS
    const isIOS = /iP(hone|ad|od)/.test(ua);
    const isSafari = /^((?!chrome|android).)*safari/i.test(ua);

    // Chromium-based 浏览器，并且支持 navigator.credentials.get()
    const supportsFedCM =
      "credentials" in navigator &&
      typeof navigator.credentials.get === "function" &&
      ua.includes("Chrome") &&
      !isIOS &&
      !isSafari;

    return supportsFedCM;
  } catch (e) {
    return false;
  }
}

const CredentialResponseCallback = async (response) => {
  try{
    isWaitting.value = true;
    await userLoginWithGoogle_verify_google_token(response.credential);
    await userGetInfo();
    loginSuccess();
  }catch(error){
    toast.error(error.message);
  }finally{
    isWaitting.value = false;
  }
}
</script>
