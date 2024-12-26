<template>
  <div>
    <h1>护理级别管理</h1>
    <el-row :gutter="20">
      <el-col :span="1"></el-col>
      <el-col :span="4">
        <el-form>
          <el-form-item label="护理级别状态:">
            <el-select v-model="statusFilter" @change="fetchNursingLevels">
              <el-option label="启用" value="enabled"></el-option>
              <el-option label="停用" value="disabled"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-table :data="nursingLevels" style="width: 100%">
          <el-table-column prop="name" label="护理级别名称"></el-table-column>
          <el-table-column prop="status" label="状态">
            <template #default="scope">
              {{ scope.row.status === 'enabled' ? '启用' : '停用' }}
            </template>
          </el-table-column>
          <el-table-column label="操作">
            <template #default="scope">
              <el-button type="danger" size="small" @click="toggleStatus(scope.row)">修改状态</el-button>
              <el-button type="warning" size="small" @click="configureProjects(scope.row)">配置项目</el-button>
            </template>
          </el-table-column>
          <el-table-column>
            <template #header>
              <el-button type="success" size="small" @click="showAddModal = true">添加护理级别</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-col>
    </el-row>

    <!-- 添加护理级别模态框 -->
    <el-dialog title="添加护理级别" v-model="showAddModal" width="30%">
      <el-form :model="newLevel" label-width="120px">
        <el-form-item label="护理级别名称">
          <el-input v-model="newLevel.name"></el-input>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="newLevel.status">
            <el-option label="启用" value="enabled"></el-option>
            <el-option label="停用" value="disabled"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showAddModal = false">取消</el-button>
          <el-button type="primary" @click="addNursingLevel">确认添加</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 配置项目模态框 -->
    <el-dialog title="配置项目" v-model="showConfigureModal" width="50%">
      <el-table :data="projects" @selection-change="handleSelectionChange" style="width: 100%">
        <el-table-column type="selection" width="55"></el-table-column>
        <el-table-column prop="name" label="项目名称"></el-table-column>
        <el-table-column prop="description" label="描述"></el-table-column>
      </el-table>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showConfigureModal = false">取消</el-button>
          <el-button type="primary" @click="saveConfiguredProjects">确认配置</el-button>
        </span>
      </template>
    </el-dialog>


    
    <h1>护理项目表格</h1>
    <el-row :gutter="20">
      <el-col :span="1"></el-col>
      <el-col :span="4">
        <el-form>
          <el-form-item label="&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;护理级别:">
            <el-select v-model="selectedNursingLevel" @change="filterFetchNursingProjects">
              <el-option
                v-for="level in nursingLevelsProject"
                :key="level.value"
                :label="level.label"
                :value="level.value"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-table :data="filteredNursingProjects" style="width: 100%">
          <el-table-column prop="name" label="护理项目名称"></el-table-column>
          <el-table-column prop="price" label="价格"></el-table-column>
          <el-table-column prop="status" label="状态"></el-table-column>
          <el-table-column prop="executionCycle" label="执行周期"></el-table-column>
          <el-table-column prop="executionTimes" label="执行次数"></el-table-column>
          <el-table-column prop="description" label="描述"></el-table-column>
          <el-table-column prop="nursinglevel" label="护理级别"></el-table-column>
          <el-table-column label="操作">
            <template #default="scope">
              <el-button type="primary" size="small" @click="removeNursinglevel(scope.row)">移除护理级别</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-col>
    </el-row>
  </div>



</template>

<script>
import axios from 'axios';

export default {
  data() {
    return {
      nursingLevels: [
        { id: 1, name: '一级护理', status: 'enabled' },
        { id: 2, name: '二级护理', status: 'disabled' },
        { id: 3, name: '三级护理', status: 'enabled' },
      ],// 护理级别列表
      statusFilter: 'enabled',// 护理级别状态
      showAddModal: false,// 添加护理级别模态框
      newLevel: {
        name: '',
        status: 'enabled'
      },// 添加护理级别
      showConfigureModal: false,// 配置项目模态框
      currentLevel: null,// 当前选中的护理级别
      projects: [
        {
          name: '基础护理',
          price: 100,
          status: '可用',
          executionCycle: '每日',
          executionTimes: 1,
          description: '提供基本的生活护理服务',
          nursinglevel: '一级'
        },
        {
          name: '专业护理',
          price: 200,
          status: '可用',
          executionCycle: '每周',
          executionTimes: 3,
          description: '提供专业的医疗护理服务',
          nursinglevel: '二级'
        },
        {
          name: '高级护理',
          price: 300,
          status: '不可用',
          executionCycle: '每月',
          executionTimes: 1,
          description: '提供高级的个性化护理服务',
          nursinglevel: '三级'
        }
      ],// 项目列表
      selectedProjects: [],// 选中的项目
      selectedNursingLevel: '',// 选中的护理级别
      nursingLevelsProject: [
        { value: 1, label: '初级护理' },
        { value: 2, label: '中级护理' },
        { value: 3, label: '高级护理' },
      ],// 护理级别下拉框数据,
      filteredNursingProjects: [],// 过滤后的护理项目
    };
  },
  created() {
    this.fetchNursingLevels();
    this.fetchNursingLevelsAll();
    this.fetchProjects();
    this.filteredNursingProjects = this.projects;
  },
  methods: {
    async fetchNursingLevels() {
      try {
        const response = await axios.get(`/api/nursing-levels?status=${this.statusFilter}`);
        this.nursingLevels = response.data;
      } catch (error) {
        console.error('获取护理级别列表失败', error);
      }
    },
    async toggleStatus(level) {
      try {
        const newStatus = level.status === 'enabled' ? 'disabled' : 'enabled';
        await axios.put(`/api/nursing-levels/${level.id}`, { status: newStatus });
        //这里写的是修改本地数据
        //当然页可以调用fetchNursingLevels()重新获取数据
        level.status = newStatus;
      } catch (error) {
        console.error('修改护理级别状态失败', error);
      }
    },
    async addNursingLevel() {
      try {
        await axios.post('/api/nursing-levels', this.newLevel);
        this.fetchNursingLevels();
        this.showAddModal = false;
        this.newLevel = { name: '', status: 'enabled' };
      } catch (error) {
        console.error('添加护理级别失败', error);
      }
    },
    configureProjects(level) {
      this.currentLevel = level;
      this.fetchProjects();
      this.showConfigureModal = true;
    },
    async fetchProjects() {
      //护理项目的API
      try {
        const response = await axios.get('/api/projects');
        this.projects = response.data;
      } catch (error) {
        console.error('获取项目列表失败', error);
      }
    },
    handleSelectionChange(selection) {
      this.selectedProjects = selection;
    },
    async saveConfiguredProjects() {
      try {
        const payload = {
          nursingLevelId: this.currentLevel.id,
          projectIds: this.selectedProjects.map(project => project.id)
        };
        await axios.post('/api/nursing-levels/configure-projects', payload);
        this.showConfigureModal = false;
        this.currentLevel = null;
        this.selectedProjects = [];
        // this.fetchNursingLevels(); // 可以重新获取护理级别列表,但是觉得没必要
      } catch (error) {
        console.error('配置项目失败', error);
      }
    },
    async fetchNursingLevelsAll() {
      try {
        const response = await fetch('/api/nursing-levels'); // 假设这是获取护理级别的API
        const data = await response.json();
        this.nursingLevelsProject = data;
      } catch (error) {
        console.error('获取护理级别失败:', error);
      }
    },
    async removeNursinglevel(row) {
      try {
        const response = await fetch(`/api/nursing-projects/${row.id}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          console.log('护理项目删除成功:', row);
          // 从本地数据中移除该项目
          // this.nursingProject = this.nursingProject.filter(project => project.id !== row.id);
          
          await this.filterFetchNursingProjects();
        } else {
          console.error('删除护理项目失败');
        }
      } catch (error) {
        console.error('删除护理项目时出错:', error);
      }
    },
    async filterFetchNursingProjects() {
      await this.fetchProjects();
      if (this.selectedNursingLevel === '') {
        this.filteredNursingProjects = this.projects;
      } else {
        this.filteredNursingProjects = this.projects.filter(
          project => project.level === this.selectedNursingLevel
        );
      }
    },
    
  },

  
};
</script>

<style scoped>

</style>