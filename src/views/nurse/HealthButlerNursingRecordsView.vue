<template>
  <div>
    <h1>护理记录</h1>
    <el-form :inline="true">
      <el-form-item label="客户名称">
        <el-input v-model="searchQuery" placeholder="请输入客户名称" @input="displayedCustomers" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSearch">查询</el-button>
      </el-form-item>
    </el-form>
    <!-- <el-input
      v-model="searchQuery"
      placeholder="请输入客户名称"
      @input="handleSearch"
    />
    <el-button type="primary" @click="handleSearch">查询</el-button> -->
    <el-table :data="filteredCustomers" style="width: 100%" @row-click="selectCustomer">
      <el-table-column prop="name" label="客户名称" width="180" />
      <el-table-column prop="phone" label="联系方式" width="180" />
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="primary" size="small" @click="showCareRecords(scope.row)">护理记录</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog title="护理记录" v-model="dialogVisible">
      <el-table :data="careRecords" style="width: 100%">
        <el-table-column prop="price" label="价格" width="180" />
        <el-table-column prop="description" label="描述" />
        <el-table-column label="操作">
          <template #default="scope">
            <el-button type="danger" size="small" @click="removeCareRecord(scope.row)">移除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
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
            { id: 6, name: '周八', contact: '13400134000' },
            { id: 7, name: '吴九', contact: '13300133000' },
            { id: 8, name: '李十', contact: '13200132000' },
      ],
      searchQuery: '',
      filteredCustomers: [],
      dialogVisible: false,
      selectedCustomer: null,
      careRecords: [
            { id: 1, date: '2023-10-01', description: '基础护理' },
            { id: 2, date: '2023-10-02', description: '康复训练' },
            { id: 3, date: '2023-10-03', description: '心理辅导' },
            { id: 4, date: '2023-10-04', description: '康复训练' },
            { id: 5, date: '2023-10-05', description: '基础护理' },
      ],
    };
  },
  computed: {
    displayedCustomers() {
        if (this.searchQuery.trim() === '') {
          return  this.filteredCustomers = this.customers.filter(customer =>
          customer.name.toLowerCase().includes(this.searchQuery.toLowerCase())
        );
        }
      },
  },
  methods: {
    async fetchCustomers() {
      try {
        const response = await axios.get('http://localhost:9000/careModel/careFindClientOfMe',{
          params:{
            healthkeeperId: '1',
            name: this.searchQuery
          }
        }); // 从服务器获取客户信息
        this.customers = response.data.data;// 将获取到的客户信息保存到 customers 中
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
    async showCareRecords(customer) {
      this.selectedCustomer = customer;
      try {
        // const response = await axios.get(`/api/care-records/${customer.id}`); // 从服务器获取护理记录
        // this.careRecords = this.customers.careServiceVOList;// 将获取到的护理记录保存到 careRecords 中

        this.careRecords = this.selectedCustomer.careServiceVOList;
        this.dialogVisible = true;
      } catch (error) {
        console.error('获取护理记录失败', error);
        this.$message.error('护理记录查询失败');
      }
    },
    async removeCareRecord(record) {
      try {
        await axios.delete('http://localhost:9000/careModel/deleteRecordByServiceId',{
          params: {
            serviceId: record.id,
            clientId: this.selectedCustomer.id
          }
        }); // 从服务器删除护理记录
        this.careRecords = this.careRecords.filter(r => r.id !== record.id);
        this.$message.success('护理记录移除成功');
      } catch (error) {
        console.error('移除护理记录失败', error);
        this.$message.error('护理记录移除失败');
      }
    },
    selectCustomer(row) {
      this.selectedCustomer = row;
    },
  },
  created() {
    this.fetchCustomers();
  },
};
</script>

<style scoped>
/* 添加一些样式以美化页面 */
</style>