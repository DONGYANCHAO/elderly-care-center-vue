<template>
  <div class="login-container" style="">
    <div class="logo" style="flex: 2; position: relative; height: 100vh">
      <img
        src="../assets/login.jpg"
        alt="Logo"
        style="
          width: 100%;
          height: 100vh;
          object-fit: cover;
          position: absolute;
          top: 0;
          left: 0;
        "
      />
      <h2
        style="
          position: absolute;
          top: 20px;
          left: 20px;
          color: white;
          text-align: center;
        "
      >
        颐养中心
      </h2>
    </div>
    <div
      class="form-container"
      style="
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        background-color: #e6f2ff;
      "
    >
      <div
        style="
          background-color: #d3e0f5;
          width: 80%;
          border-radius: 4px;
          display: flex;
          flex-direction: column;
          align-items: center;
        "
      >
        <h2
          style="
            text-align: center;
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 20px;
          "
        >
          颐养中心
        </h2>
        <input
          v-model="username"
          type="text"
          placeholder="请输入用户名"
          style="width: 70%; padding: 12px; text-align: left"
        />
        <input
          v-model="password"
          type="password"
          placeholder="请输入密码"
          style="width: 70%; padding: 12px; text-align: left"
        />
        <select
          v-model="role"
          style="width: 75%; padding: 12px; text-align: left"
        >
          <option value="">请选择角色</option>
          <option value="0">护工</option>
          <option value="1">管理员</option>
        </select>
        <div style="width: 70%; display: flex; flex-direction: column">
          <button
            @click="login"
            style="
              margin-bottom: 5px;
              width: 328px;
              margin-left: -10px;
              align-items: center;
            "
          >
            登录
          </button>
          <router-link
            to="/register"
            class="register-link"
            style="
              color: #4a90e2;
              margin-bottom: 10px;
              text-decoration: none;
              text-align: right;
            "
            >注册</router-link
          >
        </div>
      </div>
    </div>
  </div>
</template>
  
  <script>
import axios from "axios";
export default {
  data() {
    return {
      username: "",
      password: "",
      role: "",
    };
  },
  methods: {
    login() {
      // 登录逻辑
      if (!this.username || !this.password || !this.role) {
        alert("请输入用户名、密码和选择角色");
        return;
      }
      axios
        .post("http://localhost:9000/admin/login", {
          username: this.username,
          password: this.password,
          roleType: this.role,
        })
        .then((response) => {
          console.log(response.data);
          if (response.data.code == 200&&this.role==1) {
            // 登录成功后跳转到首页
            this.$router.push("/parder");
          } else if (response.data.code == 200&&this.role==0) {
            // 登录成功后跳转到首页
            this.$router.push("/nurseparder");
          }
          console.log("登陆成功");
        })
        .catch((error) => {
          console.log(error);
        });
    },
  },
};
</script>
  
  <style scoped>
body {
  font-family: Arial, sans-serif;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  width: 100%;
  background-color: #f5f5f5;
}
.login-container {
  width: 100%;
  height: 100%; /* 修改为100vh以铺满整个页面 */
  display: flex;
  background-color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border-radius: 8px; /* 设置合适的圆角 */
}
.logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #e6f2ff;
  position: relative;
}
.logo img {
  width: 100%; /* 调整图片宽度以适应容器 */
  height: 100%; /* 确保图片高度铺满 */
  object-fit: cover; /* 保持图片比例 */
}
.form-container {
  padding: 20px;
  border-radius: 8px; /* 设置合适的圆角 */
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center; /* 将右侧内容div居中 */
}
.form-container h2 {
  margin-bottom: 30px; /* 增加间距 */
  text-align: center; /* h2标签居中 */
}
.form-container input[type="text"],
.form-container input[type="password"],
.form-container select {
  width: 100%;
  padding: 12px; /* 调整输入框的内边距 */
  margin-bottom: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  text-align: center; /* 输入框居中 */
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
  text-align: center; /* 将注册链接居中 */
  margin-top: 10px;
  color: #4a90e2;
  text-decoration: none;
}
.form-container .register-link:hover {
  text-decoration: underline;
}
</style>