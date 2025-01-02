<template>
  <div>
    <el-form>
      <el-form-item label="用户名">
        <el-input
          v-model="search.name"
          placeholder="请输入用户名"
          style="width: 200px; margin-bottom: 20px;"
        />
        <el-form-item label="角色">
          <el-select v-model="search.role" placeholder="请选择角色" style="width: 200px; margin-bottom: 20px;">
            <el-option label="管理员" value="1" />
            <el-option label="健康管家" value="0" />
          </el-select>
        </el-form-item>
        <el-button
         type="primary"
         @click="handleSearch"
         style="margin-bottom: 20px;margin-left: 10px;"
         >查询</el-button> <!-- 添加查询按钮 -->
      </el-form-item>
    </el-form>


    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          :disabled="single"
          @click="handleAdd"
          v-hasPermi="['system:record:edit']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['system:record:remove']"
        >删除</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>


    <el-table :data="filteredUsers" style="width: 100%">
      <el-table-column prop="username" label="用户名" width="180" />
      <!-- <el-table-column prop="role" label="角色" width="180" >
        <template #default="scope">
          {{ scope.row.role === 1 ? '管理员' : '健康管家' }}
        </template>
      </el-table-column> -->
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="primary" size="small" @click="handleEdit(scope.$index, scope.row)">修改</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-dialog title="修改用户信息" v-model="dialogVisible" width="30%">
      <el-form :model="form" label-width="80px">
        <el-form-item label="用户名">
          <el-input v-model="form.username" />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="form.role" placeholder="请选择角色">
            <el-option label="管理员" value="1"></el-option>
            <el-option label="健康管家" value="0"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="handleSave">确 定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 新增弹出对话框 -->
    <el-dialog title="新增用户信息" v-model="addDialogVisible" width="30%">
      <el-form :model="addForm" label-width="80px">
        <el-form-item label="用户名">
          <el-input v-model="addForm.username" />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="addForm.role" placeholder="请选择角色">
            <el-option label="管理员" value="1"></el-option>
            <el-option label="健康管家" value="0"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="addDialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="handleAddSave">确 定</el-button>
        </span>
      </template>
    </el-dialog>

  </div>


</template>

<script>
import axios from 'axios';

export default {
  data() {
    return {
      users: [
        { id: 1, username: 'user1', role: 'admin' },
        { id: 2, username: 'user2', role: 'user' },
        { id: 3, username: 'user3', role: 'guest' },
      ],
      search:{
        name:'',
        role: 1
      },
      dialogVisible: false,
      addDialogVisible: false,
      form: {
        id: '',
        username: '',
        role: 1
      },
      addForm: {
        id: '',
        username: '',
        role: 1
      },
      filteredUsers: []
    };
  },
  mounted() {
    this.fetchUsers();
  },
  methods: {
    async fetchUsers() {
      try {
        const response = await axios.get('http://localhost:9000/admin/findUsername',{params: this.search}); // 假设后端API地址为 /api/users
        this.users = response.data.data;
        this.filteredUsers = response.data.data; // 初始化 filteredUsers
        this.filteredUsers = this.users;
        console.log(this.filteredUsers);
      } catch (error) {
        console.error('获取用户列表失败', error);
      }
    },
    // 查询用户
    handleSearch() {
      this.fetchUsers();
      // this.filteredUsers = this.users.filter(user =>
      //   user.username.toLowerCase().includes(this.search.toLowerCase())
      // );
    },
    handleEdit(index, row) {
      this.form = { ...row };
      this.dialogVisible = true;
    },
    async handleSave() {
      try {
        await axios.put(`/api/users/${this.form.id}`, this.form); // 假设后端API地址为 /api/users/:id
        this.dialogVisible = false;
        this.fetchUsers(); // 刷新用户列表
      } catch (error) {
        console.error('更新用户信息失败', error);
      }
    },
    handleAdd() {
      this.addDialogVisible = true;
    },
    async handleAddSave() {
      try {
        await axios.post('/api/users', this.addForm); // 假设后端API地址为 /api/users
        this.addDialogVisible = false;
        this.fetchUsers(); // 刷新用户列表
      } catch (error) {
        console.error('添加用户信息失败', error);
      }
    },
    async handleDelete() {
      try {
        await axios.delete(`/api/users/${this.form.id}`); // 假设后端API地址为 /api/users/:id
        this.fetchUsers(); // 刷新用户列表
      } catch (error) {
        console.error('删除用户信息失败', error);
      }
    }
  }
};
</script>

<style scoped>
/* 你可以在这里添加样式 */
</style>