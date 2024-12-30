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
 
    <el-dialog title="选择护理项目" v-model="dialogVisible">
      <el-table :data="careItems" @row-click="selectCareItem" highlight-current-row>
        <el-table-column prop="name" label="护理项目名称" width="180" />
        <el-table-column prop="number" label="数量" />
        <el-table-column prop="description" label="描述" />
        <el-table-column label="操作">
          <template #default="scope">
            <el-button type="primary" size="small" @click="showAddCareItemDialog(scope.row)">添加</el-button>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="submitCareRecord">确 定</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog title="添加护理项目" v-model="addCareItemDialogVisible">
      <el-form :model="newCareItem" label-width="100px">
        <el-form-item label="退住时间" prop="withdrawalTime">
          <el-date-picker clearable
            v-model="form.withdrawalTime"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择退住时间"
            :disabled="!isEdit">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="护理数量">
          <el-input v-model="newCareItem.quantity" placeholder="请输入护理数量" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="addCareItemDialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="submitAddCareItem">确 定</el-button>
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
      addCareItemDialogVisible: false,
      newCareItem: {
        time: '',
        quantity: '',
      },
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
      this.selectedCustomer = customer;
      try {
        this.careItems = [
          { id: 1, name: '基础护理', description: '包括基本的生活照料' },
          { id: 2, name: '康复训练', description: '帮助恢复身体功能' },
          { id: 3, name: '心理辅导', description: '提供心理支持和咨询' },
        ];
        this.dialogVisible = true;
      } catch (error) {
        console.error('获取护理项目失败', error);
        this.$message.error('获取护理项目失败');
      }
    },
    selectCareItem(row) {
      this.selectedCareItem = row;
      console.log('当前选中的护理项目:', row);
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
          timestamp: new Date().toISOString(),
        });
        this.$message.success('护理记录提交成功');
        this.dialogVisible = false;
      } catch (error) {
        console.error('提交护理记录失败', error);
        this.$message.error('护理记录提交失败');
      }
    },
    showAddCareItemDialog(row) {
      this.selectedCareItem = row;
      this.addCareItemDialogVisible = true;
    },
    async submitAddCareItem() {
      if (!this.newCareItem.time || !this.newCareItem.quantity) {
        this.$message.warning('请填写护理时间和护理数量');
        return;
      }
      try {
        await axios.post('/api/care-items', {
          careItemId: this.selectedCareItem.id,
          time: this.newCareItem.time,
          quantity: this.newCareItem.quantity,
        });
        this.$message.success('护理项目添加成功');
        this.addCareItemDialogVisible = false;
        this.newCareItem.time = '';
        this.newCareItem.quantity = '';
        this.handleDailyCare(this.selectedCustomer); // 刷新护理项目列表
      } catch (error) {
        console.error('添加护理项目失败', error);
        this.$message.error('添加护理项目失败');
      }
    },
  },
  mounted() {
    this.fetchCustomers();
  }
};
</script>

<style scoped>
.el-table__row.highlight-current-row {
  background-color: #dc1c1c !important;
}
</style>