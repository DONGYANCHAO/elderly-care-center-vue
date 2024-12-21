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
  {
    path: '/parder',
    name: 'parder',
    component: () => import('@/views/admin/parder.vue'),
    children: [
      {
        path: '/withdrawalrecord',
        name: 'withdrawalrecord', 
        component: () => import('@/views/admin/withdrawalrecord.vue')
      },
      {
        path: '/client',
        name: 'client', 
        component: () => import('@/views/admin/client.vue')
      },
      {
        path: '/outingrecord',
        name: 'outingrecord', 
        component: () => import('@/views/admin/outingrecord.vue')
      }
    ]
  },
  {
    path: '/',
    redirect: '/login' // 修改重定向路径为登录页面
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// 关闭登录校验
router.beforeEach((to, from, next) => {
  next();
});

export default router
