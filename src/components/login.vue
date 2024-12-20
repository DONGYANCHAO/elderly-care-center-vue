<!-- Start of Selection -->
<template>
    <div class="login-container">
      <div class="logo">
        <img src="registertu.png" alt="Logo" />
        <h2>颐养中心</h2>
      </div>
      <div class="form-container">
        <h2>登录</h2>
        <input v-model="username" type="text" placeholder="请输入用户名" />
        <input v-model="password" type="password" placeholder="请输入密码" />
        <select v-model="role">
          <option value="">请选择角色</option>
          <option value="0">护工</option>
          <option value="1">管理员</option>
        </select>
        <button @click="login">登录</button>
        <router-link to="/register" class="register-link">注册</router-link>
      </div>
    </div>
  </template>
  
  <script>
  import axios from 'axios';
  export default {
    
    data() {
      return {
        username: '',
        password: '',
        role: ''
      };
    },
    methods: {
      login() {
        // 登录逻辑
        // console.log('登录信息:', this.username, this.password, this.role);
        axios.post('http://localhost:9000/admin/login', {
          username: this.username,
          password: this.password,
          roleType: this.role
        })
        .then(response => {
          console.log(response.data);
          // 登录成功后跳转到首页
          // this.$router.push('/');
          console.log("登陆成功")
        })
        .catch(error => {
          console.log(error);
        })
      }
    }
  };
  </script>
  
  <style scoped>
  body {
    font-family: Arial, sans-serif;
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    margin: 0;
    background-color: #f5f5f5;
  }
  .login-container {
    display: flex;
    background-color: white;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  .logo {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background-color: #e6f2ff;
  }
  .logo img {
    width: 50px;
    height: 50px;
  }
  .form-container {
    padding: 20px;
  }
  .form-container h2 {
    margin-bottom: 20px;
  }
  .form-container input[type="text"],
  .form-container input[type="password"],
  .form-container select {
    width: 100%;
    padding: 10px;
    margin-bottom: 10px;
    border: 1px solid #ddd;
    border-radius: 4px;
  }
  .form-container button {
    width: 100%;
    padding: 10px;
    background-color: #4a90e2;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
  }
  .form-container button:hover {
    background-color: #357ab8;
  }
  .form-container .register-link {
    display: block;
    text-align: right;
    margin-top: 10px;
    color: #4a90e2;
    text-decoration: none;
  }
  .form-container .register-link:hover {
    text-decoration: underline;
  }
  </style>
<!-- End of Selection -->