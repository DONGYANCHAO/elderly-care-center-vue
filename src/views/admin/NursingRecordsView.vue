<template>
  <div>
    <el-form>
      <el-form-item label="客户姓名:">
        <el-input
          v-model="searchName"
          placeholder="请输入客户名字"
          style="width: 200px; margin-bottom: 10px;" 
        />
        <el-button type="primary" @click="handleSearch" style="margin-left: 10px;margin-bottom: 10px;">
          搜索
        </el-button>
      </el-form-item>
    </el-form>



    <el-table :data="filteredClients" style="width: 100%">
      <el-table-column type="selection" align="center" width="55"/>
      <el-table-column prop="name" label="客户名字" />
      <el-table-column prop="contact" label="联系方式" />
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="primary" size="small" @click="showNursingRecords(scope.row)">新增护理记录</el-button>
          <el-button type="danger" size="small" @click="removeNursingRecord(scope.row)">移除护理记录</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog title="护理记录" v-model="dialogVisible" width="50%">
      <el-table :data="nursingRecords" style="width: 100%">
        <el-table-column prop="date" label="日期" />
        <el-table-column prop="description" label="描述" />
      </el-table>
    </el-dialog>


  </div>
</template>

<script>
import axios from 'axios';
import { ElMessageBox } from 'element-plus'; // 引入 ElMessageBox

export default {
  data() {
    return {
      clients: [ 
        { "id": 1, "name": "张三", "contact": "13800138000" },
        { "id": 2, "name": "李四", "contact": "13900139000" }
      ],
      searchName: '',
      dialogVisible: false,
      nursingRecords: [],
      filteredClients: [], // 新增属性
    };
  },
  created() {
    this.fetchClients();
  },
  methods: {
    async fetchClients() {
      try {
        // const response = await axios.get('/api/clients');
        // this.clients = response.data;
        // this.filteredClients = response.data; // 初始化时设置为所有客户
        this.filteredClients = this.clients
      } catch (error) {
        console.error('获取客户信息失败', error);
      }
    },
    handleSearch() {
      // 模糊查询
      if (this.searchName.trim() === '') {
        this.filteredClients = this.clients; // 如果搜索框为空，则显示所有客户
      } else {
        this.filteredClients = this.clients.filter(client =>
          client.name.toLowerCase().includes(this.searchName.toLowerCase())
        );
      }
    },
    async showNursingRecords(client) {
      try {
        console.log('查询护理记录', client);
        // const response = await axios.get(`/api/nursing-records/${client.id}`);
        // this.nursingRecords = response.data;
        this.nursingRecords = [
          { "id": 1, "date": "2022-01-01", "description": "早餐后测量血压" },
          { "id": 2, "date": "2022-01-02", "description": "午餐后测量血糖" }
        ];
        this.dialogVisible = true;
      } catch (error) {
        console.error('获取护理记录失败', error);
      }
    },
    async removeNursingRecord(record) {
      try {
        // 弹出确认框
        ElMessageBox.confirm('确定要移除这条护理记录吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(async () => {
          // 用户点击确定
          await axios.delete(`/api/nursing-records/${record.id}`);
          // 刷新护理记录列表
          this.showNursingRecords(record.client);
        }).catch((error) => {
          // 用户点击取消
          this.$message({
            type: 'info',
            message: '已取消删除'
          });
        });
      } catch (error) {
        console.error('移除护理记录失败', error);
        // 提示用户删除失败
        this.$message({
          type: 'error',
          message: '删除护理记录失败，请重试'
        });
      }
    },
  },
};
</script>

<style scoped>
/* 添加一些样式 */
</style>