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
        <el-button type="danger" @click="reset" style="margin-left: 10px;margin-bottom: 10px;">
          重置
        </el-button>
      </el-form-item>
    </el-form>

    <el-table :data="paginatedClients" style="width: 100%">
      <el-table-column type="selection" align="center" width="55"/>
      <el-table-column prop="name" label="客户名字" />
      <el-table-column prop="phone" label="联系方式" />
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="primary" size="small" @click="showNursingRecords(scope.row)">查看护理记录</el-button>
          <el-button type="danger" size="small" @click="removeNursingRecord(scope.row)">移除护理记录</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-show="total > 0"
      :total="total"
      v-model:current-page="currentPage"
      :page-size="pageSize"
      layout="total, prev, pager, next"
      @current-change="handlePageChange"
    />

    <el-dialog title="护理记录" v-model="dialogVisible" width="50%">
      <el-table :data="nursingRecords" style="width: 100%">
        <el-table-column prop="name" label="项目名称"/>
        <el-table-column prop="price" label="价格" />
        <el-table-column prop="description" label="描述" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script>
import axios from 'axios';
import { ElMessageBox, ElMessage } from 'element-plus'; // 引入 ElMessageBox 和 ElMessage

export default {
  data() {
    return {
      clients: [],
      searchName: '',
      dialogVisible: false,
      nursingRecords: [],
      filteredClients: [], // 新增属性
      currentPage: 1, // 当前页码
      pageSize: 10, // 每页显示的数据条数
      serviceId:'',
      clientId:''
    };
  },
  computed: {
    total() {
      return this.filteredClients.length;
    },
    paginatedClients() {
      const start = (this.currentPage - 1) * this.pageSize;
      const end = start + this.pageSize;
      return this.filteredClients.slice(start, end);
    }
  },
  created() {
    this.fetchClients();
  },
  methods: {
    async fetchClients() {
      try {
        // 假设这里是从后端获取所有客户信息
        const response = await axios.get('http://localhost:9000/careModel/getAllClients');
        this.clients = response.data.data;
        this.handleSearch(); // 初始化搜索结果
      } catch (error) {
        console.error('获取客户信息失败', error);
      }
    },
    handleSearch() {
      // 模糊查询
      if (this.searchName.trim()) {
        axios.get('http://localhost:9000/careModel/findRecordByName', {
          params: { name: this.searchName }
        }).then(res => {
          this.filteredClients = res.data.data;
        });
      } else {
        this.filteredClients = [...this.clients]; // 显示所有客户数据
      }
      this.currentPage = 1; // 搜索后重置到第一页
    },
    reset(){
      this.searchName = '';
      this.fetchClients();
    },
    async showNursingRecords(client) {
      console.log('showNursingRecords called with client:', client); // 调试信息
      this.nursingRecords = [];
      try {
        
        const response = await axios.get('http://localhost:9000/careModel/findRecordByServiceId', {
          params: { serviceId: client.serviceId }
        });
        this.nursingRecords = response.data.data;
        this.dialogVisible = true;
        console.log('Fetched nursing records:', this.nursingRecords); // 调试信息
      } catch (error) {
        console.error('获取护理记录失败', error);
        ElMessage({
          type: 'error',
          message: '获取护理记录失败，请重试'
        });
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
          await axios.delete('http://localhost:9000/careModel/deleteRecordByServiceId', {
            params: {
              serviceId: record.serviceId,
              clientId: record.clientId
            }
          });
          // 刷新护理记录列表
          this.handleSearch();
        }).catch(() => {
          // 用户点击取消
          ElMessage({
            type: 'info',
            message: '已取消删除'
          });
        });
      } catch (error) {
        console.error('移除护理记录失败', error);
        ElMessage({
          type: 'error',
          message: '删除护理记录失败，请重试'
        });
      }
    },
    handlePageChange(newPage) {
      this.currentPage = newPage;
    }
  },
};
</script>

<style scoped>
/* 添加一些样式 */
</style>