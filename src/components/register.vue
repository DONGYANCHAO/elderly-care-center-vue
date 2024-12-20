<template>
    <div class="register-container">
      <div class="logo">
        <img src="../assets/log.png" alt="logo" />
        <h2>颐养中心</h2>
      </div>
      <div class="form-container">
        <h2>注册</h2>
        <input v-model="username" type="text" placeholder="请输入用户名" required />
        <input v-model="password" type="password" placeholder="请输入密码" required />
        <select v-model="role" required>
          <option value="">请选择角色</option>
          <option value="1">管理员</option>
          <option value="0">用户</option>
        </select>
        <button @click.prevent="register">注册</button>
        <router-link to="/login" class="register-link">已有帐号，返回登录</router-link>
      </div>
    </div>
  </template>
  
  <script>
  export default {
    data() {
      return {
        username: '',
        password: '',
        role: ''
      };
    },
    methods: {
      register() {
        if (this.username && this.password && this.role) {
          // 注册逻辑
          console.log('注册信息:', this.username, this.password, this.role);
        } else {
          alert('请填写所有字段');
        }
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
  .register-container {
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