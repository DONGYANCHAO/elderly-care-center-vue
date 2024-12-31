<template>
  <div>
    <h1>日常护理</h1>
    <el-form :inline="true" class="demo-form-inline">
      <el-form-item label="客户名称">
        <el-input v-model="searchQuery" placeholder="请输入客户名称" @input="displayedCustomers"></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSearch">查询</el-button>
      </el-form-item>
    </el-form>
    <el-table :data="filteredCustomers" style="width: 100%">
      <el-table-column prop="name" label="客户名称" width="180" />
      <el-table-column prop="phone" label="联系方式" width="180" />
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="success" size="small" @click="handleDailyCare(scope.row)">日常护理</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog title="选择护理项目" v-model="dialogVisible" width="960">
      <el-table :data="careItems" @row-click="selectCareItem" highlight-current-row>
        <el-table-column prop="name" label="护理项目名称" width="180" />
        <el-table-column prop="description" label="描述" />
        <el-table-column prop="status" label="状态" />
        <el-table-column label="护理时间">
          <template #default>
            {{ currentTime }}
          </template>
        </el-table-column>
        <el-table-column label="护理数量">
          <template #default="scope">
            <el-input-number v-model="scope.row.quantity" :min="1" :max="10" label="护理数量"></el-input-number>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="submitCareRecord">进行护理</el-button>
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
      customers: [
        // 你的客户数据保持不变
      ],
      searchQuery: '',
      filteredCustomers: [],
      dialogVisible: false,
      selectedCustomer: null,
      careItems: [],
      selectedCareItem: null,
      careQuantity: 1,
      currentTime: this.formatDate(new Date()), // 使用 formatDate 方法格式化当前时间
    };
  },
  computed: {
    displayedCustomers() {
      if (this.searchQuery.trim() === '') {
        return this.filteredCustomers = this.customers.filter(customer =>
          customer.name.toLowerCase().includes(this.searchQuery.toLowerCase()));
      }
    },
  },
  created() {
    axios.get('http://localhost:9000/careModel/findAllCare')
      .then(res => {
        this.careItems = res.data.data;
      })
      .catch(error => {
        console.error('获取护理项目失败', error);
      });
    console.log(Date.now());
  },
  methods: {
    async fetchCustomers() {
      try {
        const response = await axios.get('http://localhost:9000/admin/find', { 
          params: { 
            name: this.searchQuery 
          }
        });
        this.customers = response.data.data;
        this.filteredCustomers = response.data.data;
      } catch (error) {
        console.error('获取客户信息失败', error);
      }
    },
    handleSearch() {
      this.filteredCustomers = this.customers.filter(customer =>
        customer.name.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    },
    async handleDailyCare(customer) {
      this.selectedCustomer = customer;
      try {
        this.dialogVisible = true;
      } catch (error) {
        console.error('获取护理项目失败', error);
        this.$message.error('获取护理项目失败');
      }
    },
    selectCareItem(row) {
      this.selectedCareItem = { ...row, selectedTime: this.currentTime };
      console.log('当前选中的护理项目:', row);
      console.log('当前选中的护理项目:', this.selectedCareItem);
    },
    async submitCareRecord() {
      if (!this.selectedCareItem) {
        this.$message.warning('请选择一个护理项目');
        return;
      }
      try {
        await axios.post('http://localhost:9000/careModel/addRecord', {
          clientId: this.selectedCustomer.id,
          serviceId: this.selectedCareItem.id,
          healthkeeperId: 1,
          careTime: this.formatDate(new Date()), // 使用 formatDate 方法格式化当前时间
          careItemId: this.selectedCareItem.id,
          careQuantity: this.selectedCareItem.quantity,
          status: this.selectedCareItem.status === 0 ? 1 : 1
        });
        this.$message.success('护理记录提交成功');
        this.dialogVisible = false;
      } catch (error) {
        console.error('提交护理记录失败', error);
        this.$message.error('护理记录提交失败');
      }
    },
    formatDate(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    },
    updateCurrentTime() {
      setInterval(() => {
        this.currentTime = this.formatDate(new Date());
      }, 1000);
    },
  },
  mounted() {
    this.fetchCustomers();
    this.updateCurrentTime();
  }
};
</script>


<style scoped>
/* 添加一些样式以美化页面 */
/* 修改当前行高亮颜色 */
.el-table__row.highlight-current-row {
  background-color: #dc1c1c !important; /* 你可以替换为任何你想要的颜色 */
}
</style>