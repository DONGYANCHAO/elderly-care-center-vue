// src/utils/request.js
import axios from 'axios';
import { ElMessage } from 'element-plus';

/**
 * axios 封装
 */
// 创建 axios 实例
console.log('VUE_APP_BASE_API:', process.env.VUE_APP_BASE_API); // 添加日志
const request = axios.create({
  // 使用 process.env 而不是 import.meta.env
  baseURL: process.env.VUE_APP_BASE_API, 
  timeout: 5000
});

// // 添加请求拦截器
// request.interceptors.request.use(function(config) {
//   // 在发送请求之前做些什么
//   // 设置请求头
//   config.headers['Content-Type'] = 'application/json;charset=utf-8';
//   // 如果需要 token，可以在这里设置
//   // config.headers['token'] = localStorage.getItem('token') || '';
//   return config;
// }, function(error) {
//   // 对请求错误做些什么
//   return Promise.reject(error);
// });

// 添加响应拦截器
request.interceptors.response.use(function(response) {
  // 对响应数据做点什么
  if (response.data.code === 0) {
    router.push('/login');
  }

  return response.data;
}, function(error) {
  // 对响应错误做点什么
  console.log('error', error);
  // 处理网络错误
  let msg = '';
  const status = error.response ? error.response.status : null;
  switch (status) {
    case 401:
      msg = 'token过期';
      break;
    case 403:
      msg = '无权访问';
      break;
    case 404:
      msg = '请求地址错误';
      break;
    case 500:
      msg = '服务器出现问题';
      break;
    default:
      msg = '无网络';
  }
  ElMessage.error(msg); // 显示错误信息
  return Promise.reject(error);
});

export default request;
