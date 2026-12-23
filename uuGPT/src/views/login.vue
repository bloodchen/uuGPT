<!-- 登录页面 -->
<!-- 登录页面已经废弃，使用maxthon通用登录页面代替 -->
<template>
    <div class="flex items-center justify-center min-h-screen md:p-8 bg-gray-100">
        <LoginCard :isPage="isPage" />
    </div>
</template>
<script setup>
import { ref } from 'vue';
import LoginCard from '@/components/login/LoginCard.vue';

const isPage = ref(false);


</script>