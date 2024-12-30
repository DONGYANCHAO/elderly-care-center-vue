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
      <el-table-column prop="contact" label="联系方式" width="180" />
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
        { id: 1, name: '张三', contact: '13800138000' },
        { id: 2, name: '李四', contact: '13900139000' },
        { id: 3, name: '王五', contact: '13700137000' },
        { id: 4, name: '赵六', contact: '13600136000' },
        { id: 5, name: '孙七', contact: '13500135000' },
      ],
      searchQuery: '',
      filteredCustomers: [],
      dialogVisible: false,
      selectedCustomer: null,
      careItems: [],
      selectedCareItem: null,
      careQuantity: 1,
      currentTime: new Date().toLocaleString(),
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
  methods: {
    async fetchCustomers() {
      try {
        // const response = await axios.get('/api/customers');// 从服务器获取客户信息
        // this.customers = response.data;// 将获取到的客户信息保存到 customers 中
        // this.filteredCustomers = response.data;// 将获取到的客户信息保存到 filteredCustomers 中
        this.filteredCustomers = this.customers;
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
      this.selectedCustomer = customer; // 保存当前选中的客户
      try {
        // const response = await axios.get(`/api/care-items/${customer.id}`);// 从服务器获取护理项目
        // this.careItems = response.data;// 将获取到的护理项目保存到 careItems 中
        this.careItems = [
          { id: 1, name: '基础护理', description: '包括基本的生活照料', status: '未进行', quantity: 1 },
          { id: 2, name: '康复训练', description: '帮助恢复身体功能', status: '未进行', quantity: 1 },
          { id: 3, name: '心理辅导', description: '提供心理支持和咨询', status: '未进行', quantity: 1 },
          { id: 4, name: '饮食指导', description: '提供饮食建议和指导', status: '未进行', quantity: 1 },
          { id: 5, name: '康复训练', description: '帮助恢复身体功能', status: '未进行', quantity: 1 },
        ];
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
        await axios.post('/api/care-records', {
          customerId: this.selectedCustomer.id,
          careItemId: this.selectedCareItem.id,
          timestamp: this.selectedCareItem.selectedTime, // 使用当前时间作为护理记录的时间戳
          quantity: this.selectedCareItem.quantity, // 添加护理数量
        });
        this.$message.success('护理记录提交成功');
        this.dialogVisible = false;
      } catch (error) {
        console.error('提交护理记录失败', error);
        this.$message.error('护理记录提交失败');
      }
    },
    updateCurrentTime() {
      setInterval(() => {
        this.currentTime = new Date().toLocaleString();
      }, 1000); // 每秒更新一次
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