<template>
  <div>
    <h1>护理项目</h1>
    <el-form :inline="true" :model="queryForm" @submit.prevent="fetchData">
      <el-form-item label="护理项目名称">
        <el-input v-model="queryForm.name" placeholder="模糊查询"></el-input>
      </el-form-item>
      <el-form-item label="护理项目状态">
        <el-select v-model="queryForm.status" placeholder="请选择状态"   >
          <el-option label="启用" value="enabled" ></el-option>
          <el-option label="停用" value="disabled"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="fetchData">查询</el-button>
        <el-button @click="resetForm">重置</el-button> <!-- 添加重置按钮 -->
      </el-form-item>
    </el-form>

    <el-table :data="projects" style="width: 100%">
      <el-table-column prop="id" label="编号"></el-table-column>
      <el-table-column prop="name" label="名称"></el-table-column>
      <el-table-column prop="price" label="价格"></el-table-column>
      <el-table-column prop="status" label="状态"></el-table-column>
      <el-table-column prop="executionCycle" label="执行周期"></el-table-column>
      <el-table-column prop="executionTimes" label="执行次数"></el-table-column>
      <el-table-column prop="description" label="描述"></el-table-column>
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="primary" size="small" @click="editProject(scope.row)">修改</el-button>
        </template>
      </el-table-column>
      <el-table-column>
        <template #header>
          <el-button type="success" size="small" @click="addProject">添加护理项目</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog title="添加/修改护理项目" v-model="dialogVisible" width="50%">
      <el-form :model="projectForm" label-width="120px">
        <el-form-item label="编号">
          <el-input v-model="projectForm.id" disabled></el-input>
        </el-form-item>
        <el-form-item label="名称">
          <el-input v-model="projectForm.name"></el-input>
        </el-form-item>
        <el-form-item label="价格">
          <el-input v-model="projectForm.price"></el-input>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="projectForm.status" placeholder="请选择状态">
            <el-option label="启用" value="enabled"></el-option>
            <el-option label="停用" value="disabled"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="执行周期">
          <el-input v-model="projectForm.executionCycle"></el-input>
        </el-form-item>
        <el-form-item label="执行次数">
          <el-input v-model="projectForm.executionTimes"></el-input>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="projectForm.description" type="textarea"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="saveProject">确 定</el-button>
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
      queryForm: {
        name: '',
        status: 'enabled'
      },
      projects: [],
      dialogVisible: false,
      projectForm: {
        id: '',
        name: '',
        price: '',
        status: '',
        executionCycle: '',
        executionTimes: '',
        description: ''
      },
      editingIndex: -1
    };
  },
  methods: {
    resetForm() { // 添加重置表单的方法
      this.queryForm = {
        name: '',
        status: 'enabled'
      };
    },
    fetchData() {
      axios.get('/api/projects', { params: this.queryForm })
        .then(response => {
          this.projects = response.data;
        })
        .catch(error => {
          console.error('获取护理项目信息失败', error);
        });
    },
    fetchDataFirst() {
      axios.get('/api/projects')
        .then(response => {
          this.projects = response.data;
        })
        .catch(error => {
          console.error('获取护理项目信息失败', error);
        });
    },
    addProject() {
      this.dialogVisible = true;
      this.projectForm = {
        id: '',
        name: '',
        price: '',
        status: 'enabled',
        executionCycle: '',
        executionTimes: '',
        description: ''
      };
      this.editingIndex = -1;
    },
    editProject(project) {
      this.dialogVisible = true;
      this.projectForm = { ...project };
      this.editingIndex = this.projects.indexOf(project);
    },
    saveProject() {
      if (this.editingIndex === -1) {
        // 添加新项目
        axios.post('/api/projects', this.projectForm)
          .then(response => {
            this.projects.push(response.data);
            this.dialogVisible = false;
          })
          .catch(error => {
            console.error('添加护理项目失败', error);
          });
      } else {
        // 更新现有项目
        axios.put(`/api/projects/${this.projectForm.id}`, this.projectForm)
          .then(response => {
            this.projects.splice(this.editingIndex, 1, response.data);
            this.dialogVisible = false;
          })
          .catch(error => {
            console.error('更新护理项目失败', error);
          });
      }
    }
  },
  mounted() {
    this.fetchDataFirst();
        // 填充一些示例数据
        this.projects = [
      {
        id: '1',
        name: '基础护理',
        price: '100',
        status: 'enabled',
        executionCycle: '每周一次',
        executionTimes: '10',
        description: '提供基本的生活护理服务'
      },
      {
        id: '2',
        name: '专业护理',
        price: '200',
        status: 'disabled',
        executionCycle: '每天一次',
        executionTimes: '30',
        description: '提供专业的医疗护理服务'
      }
    ];
  }
};
</script>

<style scoped>
/* 你的样式 */
:deep(.el-select) {
    width: 150px; /* 根据需要调整宽度 */
  }
</style>