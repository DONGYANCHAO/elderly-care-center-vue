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
    path: '/nurseparder',
    name: 'nurseparder',
    component: () => import('@/views/nurse/nurseparder.vue'),
    children:[
      {
        path: '/outingapply',
        name: 'outingapply', 
        component: () => import('@/views/nurse/outingapply.vue'),
        meta: { dict: { type: {} } } // 添加 dict type 元数据
      },
      {
        path: '/healthButlerNursingRecordsView',
        name: 'healthButlerNursingRecordsView', 
        component: () => import('@/views/nurse/HealthButlerNursingRecordsView.vue'),
        meta: { dict: { type: {} } } // 添加 dict type 元数据
      },
      {
        path: '/dailyCareView',
        name: 'dailyCareView', 
        component: () => import('@/views/nurse/DailyCareView.vue'),
        meta: { dict: { type: {} } } // 添加 dict type 元数据
      },
      {
        path: '/nurseWithdra',
        name: 'nurseWithdra', 
        component: () => import('@/views/nurse/nurseWithdra.vue'),
        meta: { dict: { type: {} } } // 添加 dict type 元数据
      },
    ]
  },
  {
    path: '/parder',
    name: 'parder',
    component: () => import('@/views/admin/parder.vue'),
    children: [
      {
        path: '/withdrawalrecord',
        name: 'withdrawalrecord', 
        component: () => import('@/views/admin/withdrawalrecord.vue'),
        meta: { dict: { type: {} } } // 添加 dict type 元数据
      },
     
      {
        path: '/serviceFocus',
        name: 'serviceFocus', 
        component: () => import('@/views/admin/ServiceFocus.vue'),
        meta: { dict: { type: {} } } // 添加 dict type 元数据
      },
      {
        path: '/serviceObject',
        name: 'serviceObject', 
        component: () => import('@/views/admin/ServiceObject.vue'),
        meta: { dict: { type: {} } } // 添加 dict type 元数据
      },
      {
        path: '/basicDataView',
        name: 'basicDataView', 
        component: () => import('@/views/admin/BasicDataView.vue'),
        meta: { dict: { type: {} } } // 添加 dict type 元数据
      },
      {
        path: '/client',
        name: 'client', 
        component: () => import('@/views/admin/client.vue'),
        meta: { dict: { type: {} } } // 添加 dict type 元数据
      },
      {
        path: '/customerCareView',
        name: 'customerCareView', 
        component: () => import('@/views/admin/CustomerCareView.vue'),
        meta: { dict: { type: {} } } // 添加 dict type 元数据
      },
      {
        path: '/badview',
        name: 'badview', 
        component: () => import('@/views/admin/badview.vue'),
      },
      {
        path: '/nursinglevelView',
        name: 'nursinglevelView', 
        component: () => import('@/views/admin/NursinglevelView.vue'),
      },
      {
        path: '/nursingRecordsView',
        name: 'nursingRecordsView', 
        component: () => import('@/views/admin/NursingRecordsView.vue'),
      },
      {
        path: '/nursingProjectView',
        name: 'nursingProjectView', 
        component: () => import('@/views/admin/NursingProjectView.vue'),
      },
      {
        path: '/badcontroller',
        name: 'badcontroller', 
        component: () => import('@/views/admin/badcontroller.vue'),
      },
      {
        path: '/outingrecord',
        name: 'outingrecord', 
        component: () => import('@/views/admin/outingrecord.vue'),
        meta: { dict: { type: {} } } // 添加 dict type 元数据
      }
    ]
  },
  {
    path: '/',
    redirect: '/login'
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  next();
});

export default router
