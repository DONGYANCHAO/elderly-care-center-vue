import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/components/login.vue')
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/components/register.vue')
  },
  // {
  //   path: '/header', 
  //   name: 'header', 
  //   component: () => import('@/components/Header.vue')
  // },
  {
    path: '/', // 添加根路径
    redirect: '/login' // 默认重定向到登录页面
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// 确保路由实例被正确导出
router.beforeEach((to, from, next) => {
  next(); // 确保路由可以跳转
});

export default router
