<template>
  <div>
    <h1>护理级别管理</h1>
    <el-row :gutter="20">
      <el-col :span="1"></el-col>
        <el-form :inline="true">
          <el-form-item label="护理级别状态:">
            <el-select style="width: 150px;" placeholder="请选择级别状态" v-model="statusFilter" @change="fetchNursingLevels">
              <el-option label="启用" value="1"  ></el-option>
              <el-option label="停用" value="0"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
          <el-button @click="resetStatus">重置</el-button>
        </el-form-item>
        </el-form>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-table :data="filternursingLevels" style="width: 100%">
          <el-table-column prop="name" label="护理级别名称"></el-table-column>
          <el-table-column prop="status" label="状态">
            <template #default="scope">
              {{ scope.row.status === 1 ? "启用" : "停用" }}
            </template>
          </el-table-column>
          <el-table-column label="操作">
            <template #default="scope">
              <el-button
                type="danger"
                size="small"
                @click="toggleStatus(scope.row)"
                >修改状态</el-button
              >
              <el-button
                type="warning"
                size="small"
                @click="configureProjects(scope.row)"
                >配置项目</el-button
              >
            </template>
          </el-table-column>
          <el-table-column>
            <template #header>
              <el-button
                type="success"
                size="small"
                @click="showAddModal = true"
                >添加护理级别</el-button
              >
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
            <el-option label="启用" value="1"></el-option>
            <el-option label="停用" value="0"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showAddModal = false">取消</el-button>
          <el-button type="primary" @click="addNursingLevel"
            >确认添加</el-button
          >
        </span>
      </template>
    </el-dialog>

    <!-- 配置项目模态框 -->
    <el-dialog title="配置项目" v-model="showConfigureModal" width="50%">
      <el-table
        :data="projects"
        @selection-change="handleSelectionChange"
        style="width: 100%"
      >
        <el-table-column type="selection" width="55"></el-table-column>
        <el-table-column prop="name" label="项目名称"></el-table-column>
        <el-table-column prop="description" label="描述"></el-table-column>
      </el-table>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showConfigureModal = false">取消</el-button>
          <el-button type="primary" @click="saveConfiguredProjects"
            >确认配置</el-button
          >
        </span>
      </template>
    </el-dialog>

    <h1>护理项目表格</h1>
    <el-row :gutter="20">
      <el-col :span="1"></el-col>
      <el-form :inline="true">
        <el-form-item label="护理级别:">
          <el-select
            style="width: 150px;"
            v-model="selectedNursingLevel"
            @change="filterFetchNursingProjects"
            placeholder="请选择护理级别"
          >
            <el-option
              v-for="level in filternursingLevels"
              :key="level.value"
              :label="level.name"
              :value="level.id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-table :data="filteredNursingProjects" style="width: 100%">
          <el-table-column prop="careServiceName" label="护理项目名称"></el-table-column>
          <el-table-column prop="price" label="价格"></el-table-column>
          <el-table-column prop="careServiceStatus" label="状态"></el-table-column>
          <el-table-column
            prop="executionCycle"
            label="执行周期"
          ></el-table-column>
          <el-table-column
            prop="executionTimes"
            label="执行次数"
          ></el-table-column>
          <el-table-column prop="description" label="描述"></el-table-column>
          <el-table-column
            prop="careLevelName"
            label="护理级别"
          ></el-table-column>
          <el-table-column label="操作">
            <template #default="scope">
              <el-button
                type="primary"
                size="small"
                @click="removeNursinglevel(scope.row)"
                >移除护理级别</el-button
              >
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
        { id: 1, name: "一级护理", status: "1" },
        { id: 2, name: "二级护理", status: "0" },
        { id: 3, name: "三级护理", status: "1" },
      ], // 护理级别列表
      filternursingLevels:[], // 过滤后的护理级别列表
      statusFilter: null, // 护理级别状态
      showAddModal: false, // 添加护理级别模态框
      newLevel: {
        name: "",
        status: "1",
      }, // 添加护理级别
      showConfigureModal: false, // 配置项目模态框
      currentLevel: null, // 当前选中的护理级别
      projects: [
        {
          id: 1,
          name: "基础护理",
          price: 100,
          status: "可用",
          executionCycle: "每日",
          executionTimes: 1,
          description: "提供基本的生活护理服务",
          nursinglevel: 1, // 修改为对应的护理级别ID
        },
        {
          id: 2,
          name: "专业护理",
          price: 200,
          status: "可用",
          executionCycle: "每周",
          executionTimes: 3,
          description: "提供专业的医疗护理服务",
          nursinglevel: 2, // 修改为对应的护理级别ID
        },
        {
          id: 3,
          name: "高级护理",
          price: 300,
          status: "停用",
          executionCycle: "每月",
          executionTimes: 1,
          description: "提供高级的个性化护理服务",
          nursinglevel: 3, // 修改为对应的护理级别ID
        },
      ], // 项目列表
      selectedProjects: [], // 选中的项目
      selectedNursingLevel: "", // 选中的护理级别
      nursingLevelsProject: [
        { value: 1, label: "一级护理" },
        { value: 2, label: "二级护理" },
        { value: 3, label: "三级护理" },
      ], // 护理级别下拉框数据,
      filteredNursingProjects: [], // 过滤后的护理项目
    };
  },
  created() {
    this.fetchNursingLevels();
    this.fetchNursingLevelsAll();
    this.fetchProjects();
    this.fetchGetAllProjects();
  },
  methods: {
    fetchNursingLevels() {
      // 获取护理级别列表
      axios.get('http://localhost:9000/careModel/findCareLevel')
        .then(res => {
          this.filternursingLevels = res.data.data
          })
      if (this.statusFilter) {
        this.filternursingLevels = this.nursingLevels.filter(
          (level) => level.status === this.statusFilter
        );
      } else {
        // 如果 statusFilter 为空，则显示所有护理级别
        this.filternursingLevels = [
          { id: 1, name: "一级护理", status: "1" },
          { id: 2, name: "二级护理", status: "0" },
          { id: 3, name: "三级护理", status: "1" },
        ];
      }
    },
    resetStatus() {
      this.statusFilter = ""; // 重置状态过滤器
      this.fetchNursingLevels(); // 更新护理级别列表
      this.filternursingLevels = this.nursingLevels; 
    },

    resetQuery() {
      this.statusFilter = ""; // 重置状态过滤器
      this.selectedNursingLevel = ""; // 重置选中的护理级别
      this.fetchNursingLevels(); // 更新护理级别列表
      this.fetchGetAllProjects() // 重置护理项目列表
    },
    toggleStatus(level) {
      // 修改护理级别状态
      level.status = level.status === 1 ? 0 : 1;
      console.log(level)
      axios.put('http://localhost:9000/careModel/updateCareLevel',{
        name: level.name,
        status: level.status
      }).then(res =>{
        console.log(res.data.data)
      })
    },
    addNursingLevel() {
      // 新增护理级别
      axios.post('http://localhost:9000/careModel/addCareLevel',{
        name:this.newLevel.name,
        status:this.newLevel.status
      }).then(res =>{
        console.log(res.data.data)
      })
      const newId = this.nursingLevels.length + 1;
      this.nursingLevels.push({
        id: newId,
        name: this.newLevel.name,
        status: this.newLevel.status,
      });
      this.newLevel = { name: "", status: "1" };
      this.showAddModal = false;
    },
    configureProjects(level) {
      this.currentLevel = level;
      this.showConfigureModal = true;
    },
    fetchProjects() {
      // 获取未分配级别的项目列表
      // this.projects = [
      //   {
      //     id: 1,
      //     name: "基础护理",
      //     price: 100,
      //     status: "可用",
      //     executionCycle: "每日",
      //     executionTimes: 1,
      //     description: "提供基本的生活护理服务",
      //     nursinglevel: 1,
      //   },
      //   {
      //     id: 2,
      //     name: "专业护理",
      //     price: 200,
      //     status: "可用",
      //     executionCycle: "每周",
      //     executionTimes: 3,
      //     description: "提供专业的医疗护理服务",
      //     nursinglevel: 2,
      //   },
      //   {
      //     id: 3,
      //     name: "高级护理",
      //     price: 300,
      //     status: "停用",
      //     executionCycle: "每月",
      //     executionTimes: 1,
      //     description: "提供高级的个性化护理服务",
      //     nursinglevel: 3,
      //   },
      // ];
      axios.get('http://localhost:9000/careModel/findAllNoCareLevel')
        .then(res => {
          this.filteredNursingProjects = res.data.data
        })
    },
    handleSelectionChange(selection) {
      this.selectedProjects = selection;
    },
    saveConfiguredProjects() {
      // 保存配置的护理项目
      axios.put('http://localhost:9000/careModel/findCareServiceToCareLevel',{
        careServiceIds: this.selectedProjects.map(project => project.id),
        careLevelId: this.currentLevel.id
      }).then(res =>{
        console.log(res.data.data)
      })
      this.showConfigureModal = false;
      this.currentLevel = null;
      this.selectedProjects = [];
      
    },
    fetchNursingLevelsAll() {
      // 模拟 API 请求
      this.nursingLevelsProject = [
        { value: 1, label: "一级护理" },
        { value: 2, label: "二级护理" },
        { value: 3, label: "三级护理" },
      ];
    },
    removeNursinglevel(row) {
      // 移除护理级别
      // this.projects = this.projects.filter((project) => pr
      axios.delete('http://localhost:9000/careModel/deleteCareLevelServiceById',{
        params: {
          careLevelId: row.careLevelId,
          serviceId: row.id
        }
      })
      this.fetchGetAllProjects()
    },
    filterFetchNursingProjects() {
      // 模拟 API 请求
      if (this.selectedNursingLevel === "") {
      } else {
        // this.filteredNursingProjects = this.filteredNursingProjects.filter(
        //   (project) => project.nursinglevel === parseInt(this.selectedNursingLevel)
        // );
        axios.get('http://localhost:9000/careModel/findCareLevelService',{
          params:{
            careLevelId: this.selectedNursingLevel
          }
        }).then(res =>{
          this.filteredNursingProjects = res.data.data
        })
      }
    },
    async fetchGetAllProjects(){
      await axios.get('http://localhost:9000/careModel/findCareLevelService')
        .then(res => {
          this.filteredNursingProjects = res.data.data
        })
    },
  },
};
</script>

<style scoped>
</style>