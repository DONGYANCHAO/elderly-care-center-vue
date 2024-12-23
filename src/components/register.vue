<template>
  <div class="register-container">
    <div class="logo" style="flex: 2; position: relative; height: 100vh; display: flex; align-items: center; justify-content: center;">
        <img src="../assets/login.jpg" alt="Logo" style="width: 100%; height: 100vh; object-fit: cover; position: absolute; top: 0; left: 0;" />
        <h2 style="position: absolute; top: 20px; left: 20px; color: white; text-align: center;">颐养中心</h2>
      </div>
      <div class="form-container" style="flex: 1; flex-direction: column; justify-content: center; align-items: center; background-color: #e6f2ff; height: 100vh; display: flex; align-items: center; justify-content: center;">
        <div style="background-color: #d3e0f5; width: 80%; padding: 20px; border-radius: 4px; display: flex; flex-direction: column; align-items: center;">
          <h2 style="text-align: center; font-size: 24px; font-weight: bold; margin-bottom: 20px;">颐养中心</h2>
          <el-form :model="form" :rules="rules" ref="form">
        <el-row>
          <el-col :span="24">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" placeholder="请输入姓名" style="width: 90%; text-align: left;"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="联系方式" prop="contactInfo" style="margin-left: -27px;">
              <el-input
                v-model="form.contactInfo"
                placeholder="请输入联系方式"
                style="width: 90%; text-align: left;"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="用户名" prop="username" style="margin-left: -13px;">
              <el-input
                v-model="form.username"
                placeholder="请输入用户名"
                style="width: 90%; text-align: left;"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="密码" prop="password" style="margin-left: 1px;">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            style="width: 90%; text-align: left;"
          ></el-input>
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword" style="margin-left: -26px;">
          <el-input
            v-model="form.confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            style="width: 90%; text-align: left;"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click.prevent="register">注册</el-button>
        </el-form-item>
      </el-form>
      <router-link to="/login" class="register-link"
        >已有帐号，返回登录</router-link
      >
    </div>
  </div>
  </div>
</template>

<script>
import axios from "axios";
import { ElForm, ElFormItem, ElInput, ElButton } from "element-plus";

export default {
  components: {
    ElForm,
    ElFormItem,
    ElInput,
    ElButton,
  },
  data() {
    const validateConfirmPassword = (rule, value, callback) => {
      if (value !== this.form.password) {
        callback(new Error("两次输入的密码不一致"));
      } else {
        callback();
      }
    };
    return {
      form: {
        name: "",
        contactInfo: "",
        username: "",
        password: "",
        confirmPassword: "",
      },
      rules: {
        username: [
          { required: true, message: "请输入用户名", trigger: "blur" },
          { min: 2, max: 10, message: "用户名的长度为2-10位", trigger: "blur" },
        ],
        password: [
          { required: true, message: "请输入密码", trigger: "change" },
          { min: 6, max: 20, message: "密码的长度为6-20位", trigger: "blur" },
        ],
        confirmPassword: [
          { required: true, message: "请再次输入密码", trigger: "change" },
          { min: 6, max: 20, message: "密码的长度为6-20位", trigger: "blur" },
          { validator: validateConfirmPassword, trigger: "change" },
        ],
        name: [
          { required: true, message: "请输入姓名", trigger: "change" },
          { min: 2, max: 4, message: "姓名的长度为2-4位", trigger: "blur" },
        ],
        contactInfo: [
          { required: true, message: "请输入电话号码", trigger: "change" },
          {
            min: 11,
            max: 11,
            message: "电话号码的长度为11位",
            trigger: "blur",
          },
        ],
      },
    };
  },
  methods: {
    register() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          axios
            .post("http://localhost:9000/admin/register", {
              username: this.form.username,
              password: this.form.password,
              name: this.form.name,
              contactInfo: this.form.contactInfo,
            })
            .then((response) => {
              if (response.data.code === 200) {
                // 注册成功后跳转到登录页面
                this.$router.push("/login");
                console.log("注册成功");
              } else {
                // 注册失败
                alert(response.data.msg);
              }
            })
            .catch((error) => {
              console.log(error);
            });
        } else {
          alert("请填写所有字段");
          return false;
        }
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
  height: 100vh;
  margin: 0;
  background-color: #f5f5f5;
}
.register-container {
  width: 100%;
  height: 100%;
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
}
.logo img {
  width: 50px;
  height: 50px;
}
.form-container {
  padding: 20px;
  width: 40%;
  height: auto; /* 修改高度为auto以适应内容 */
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
  display: flex;
  text-align: right;
  margin-top: 10px;
  color: #4a90e2;
  text-decoration: none;
}
.form-container .register-link:hover {
  text-decoration: underline;
}
</style>