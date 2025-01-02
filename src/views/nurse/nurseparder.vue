<template>
  <div class="layout">
    <el-container>
      <el-aside width="240px" class="sidebar">
        <div class="logo">
          <img src="@/assets/log.png" alt="logo" class="logo-img" />
          <span class="logo-text">医院管理系统</span>
        </div>
        <el-menu default-active="2" class="el-menu-vertical-demo" @open="handleOpen" @close="handleClose"
          background-color="#001529" text-color="#fff" :collapse-transition="false" router>
          <el-sub-menu index="1">
            <template #title>
              <i class="el-icon-location"></i>
              <span>健康管家</span>
            </template>
            <el-menu-item-group>
              <el-menu-item index="/dailyCareView"
                :class="{ 'is-active': $route.path === '/dailyCareView' }">日常护理</el-menu-item>
            </el-menu-item-group>
            <el-menu-item-group>
              <el-menu-item index="/healthButlerNursingRecordsView"
                :class="{ 'is-active': $route.path === '/healthButlerNursingRecordsView' }">护理记录</el-menu-item>
            </el-menu-item-group>
          </el-sub-menu>
          <el-sub-menu index="2">
            <template #title>
              <i class="el-icon-location"></i>
              <span>客户管理</span>
            </template>
            <el-menu-item-group>
              <el-menu-item index="/outingapply"
                :class="{ 'is-active': $route.path === '/outingapply' }">外出申请</el-menu-item>
            </el-menu-item-group>
            <el-menu-item-group>
              <el-menu-item index="/nurseWithdra"
                :class="{ 'is-active': $route.path === '/nurseWithdra' }">退住申请</el-menu-item>
            </el-menu-item-group>
          </el-sub-menu>

        </el-menu>
      </el-aside>

      <el-container>
        <!-- 顶部导航栏 -->
        <el-header height="64px" class="header">
          <div class="nav-left">
            <el-button type="text" class="toggle-btn">
              <i class="el-icon-menu"></i>
            </el-button>
            <el-breadcrumb separator="/">
              <el-breadcrumb-item>首页</el-breadcrumb-item>
              <el-breadcrumb-item>当前页面</el-breadcrumb-item>
            </el-breadcrumb>
          </div>
          <div class="nav-right">
            <el-input placeholder="搜索..." prefix-icon="el-icon-search" size="small" class="search-input" />
            <el-dropdown>
              <span class="user-info">
                <el-avatar size="small" :src="require('@/assets/user.png')"></el-avatar>
                <span>{{ username }}</span>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>个人中心</el-dropdown-item>
                  <el-dropdown-item @click="logout()">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </el-header>

        <!-- 主要内容区域 -->
        <el-main>
          <router-view v-slot="{ Component }">
            <keep-alive>
              <component :is="Component" />
            </keep-alive>
          </router-view>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export default {
  name: 'Parder',
  setup() {
    const router = useRouter()
    const openSubmenu = ref('')

    const handleOpen = (key, keyPath) => {
      console.log(key, keyPath)
    }

    const handleClose = (key, keyPath) => {
      console.log(key, keyPath)
    }
    const username = localStorage.getItem('username')
    const logout = () => {
      router.push('/login')
    }

    return {
      openSubmenu,
      handleOpen,
      handleClose,
      logout,
      username
    }
  }
}
</script>

<style scoped>
.layout {
  min-height: 100vh;
  position: relative;
}

.sidebar {
  background-color: #001529;
  color: #fff;
  height: 100vh;
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: 1;
}

.logo {
  text-align: center;
  padding: 16px;
  height: 64px;
  display: flex;
  align-items: center;
  background-color: #002140;
}

.logo-img {
  width: 32px;
  height: 32px;
  margin-right: 12px;
}

.logo-text {
  color: #fff;
  font-size: 18px;
  font-weight: 600;
}

.el-header {
  background-color: #fff;
  padding: 0 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 1px 4px rgba(0, 21, 41, .08);
  position: fixed;
  width: calc(100% - 240px);
  right: 0;
  top: 0;
  z-index: 2;
}

.nav-left {
  display: flex;
  align-items: center;
}

.toggle-btn {
  font-size: 18px;
  margin-right: 20px;
  padding: 0;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.search-input {
  width: 200px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.el-main {
  background-color: #f0f2f5;
  padding: 24px;
  margin-left: 240px;
  margin-top: 64px;
}

.el-menu {
  border-right: none;
}

.is-active {
  background-color: #409EFF;
  /* 选中项的背景色 */
  color: #fff;
  /* 选中项的文字颜色 */
}
</style>