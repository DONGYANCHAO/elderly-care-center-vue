<template>
  <div>
    <h1>客户护理</h1>
    <el-form>
      <el-form-item label="客户姓名:">
        <el-input v-model="searchName" placeholder="请输入客户名字" style="width: 200px; margin-bottom: 10px;" />
        <el-button type="primary" 
          @click="handleSearch"
          style="margin-left: 10px;margin-bottom: 10px;"
        >搜索</el-button>
      </el-form-item>
    </el-form>
    <el-table :data="filteredCustomers" style="width: 100%" @selection-change="handleSelectionChange" row-key="id">
      <el-table-column type="selection" width="55" />
      <el-table-column prop="name" label="客户名字" />
      <el-table-column prop="careLevel" label="护理级别" />
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="success" size="small" @click="setCareLevel(scope.row)">设置护理级别</el-button>
          <el-button type="warning" size="small" @click="modifyCareLevel(scope.row)">修改</el-button>
        </template>
      </el-table-column>
      <el-table-column>
        <template #header>
          <el-button type="primary" size="small" @click="batchAddCareItems">批量添加护理项目</el-button>
          <el-button type="danger" size="small" @click="batchRemoveCareLevel">批量移除护理级别</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 设置护理级别弹窗 -->
    <el-dialog title="设置护理级别" v-model="careLevelDialogVisible" width="30%">
      <el-select v-model="selectedCareLevel" placeholder="请选择护理级别">
        <el-option label="一级护理" value="level1" />
        <el-option label="二级护理" value="level2" />
        <el-option label="三级护理" value="level3" />
      </el-select>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="careLevelDialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="confirmSetCareLevel">确 定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 批量添加护理项目弹窗 -->
    <el-dialog title="批量添加护理项目" v-model="addCareItemsDialogVisible" width="30%">
      <el-form :model="careItemForm" label-width="120px">
        <el-form-item label="护理项目名">
          <el-select
            v-model="purchaseParams.serviceName"
            filterable
            remote
            reserve-keyword
            placeholder="请输入关键词"
            :remote-method="fetchAvailableServices"
            :loading="loading"
          >
            <el-option
              v-for="item in serviceOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="购买服务日期">
          <el-date-picker v-model="careItemForm.purchaseDate" type="date" placeholder="选择日期" />
        </el-form-item>
        <el-form-item label="购买数量">
          <el-input-number v-model="careItemForm.quantity" :min="1" />
        </el-form-item>
        <el-form-item label="服务到期日期">
          <el-date-picker v-model="careItemForm.expiryDate" type="date" placeholder="选择日期" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="addCareItemsDialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="confirmAddCareItems">确 定</el-button>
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
      searchName: '',
      customers: [
        { id: 1, name: '张三', careLevel: 'level1', selected: false },
        { id: 2, name: '李四', careLevel: 'level2', selected: false },
        { id: 3, name: '王五', careLevel: '', selected: false },
        { id: 4, name: '赵六', careLevel: 'level3', selected: false },
        { id: 5, name: '孙七', careLevel: 'level1', selected: false }
      ],
      careLevelDialogVisible: false,
      selectedCustomer: null,
      selectedCareLevel: '',
      careItems: [],
      addCareItemsDialogVisible: false,
      careItemForm: {
        purchaseDate: new Date(),
        quantity: 1,
        expiryDate: new Date(new Date().setMonth(new Date().getMonth() + 3))
      }
    };
  },
  computed: {
    filteredCustomers() {
      return this.customers.filter(customer => customer.name.includes(this.searchName));
    }
  },
  mounted() {
    this.handleSearch()
  },
  methods: {
    handleSelectionChange(selection) {
      // 更新 customers 数组中每个客户的 selected 属性
      this.customers.forEach(customer => {
        customer.selected = selection.some(selectedCustomer => selectedCustomer.id === customer.id);
      });
      console.log('当前选中的客户:', selection);
    },
    fetchCustomers() {
      // 模拟获取客户信息
      this.customers = [
        { id: 1, name: '张三', careLevel: 'level1', selected: false },
        { id: 2, name: '李四', careLevel: 'level2', selected: false },
        { id: 3, name: '王五', careLevel: '', selected: false },
        { id: 4, name: '赵六', careLevel: 'level3', selected: false },
        { id: 5, name: '孙七', careLevel: 'level1', selected: false }
      ];
    },
    setCareLevel(customer) {
      this.selectedCustomer = customer;
      this.selectedCareLevel = customer.careLevel || '';
      this.careItems = [];
      this.careLevelDialogVisible = true;
    },
    confirmSetCareLevel() {
      // 模拟设置护理级别
      this.selectedCustomer.careLevel = this.selectedCareLevel;
      this.careLevelDialogVisible = false;
    },
    modifyCareLevel(customer) {
      // 模拟修改护理级别
      console.log('修改护理级别:', customer);
    },
    batchAddCareItems() {
      this.addCareItemsDialogVisible = true;
    },
    confirmAddCareItems() {
      // 模拟批量添加护理项目
      const selectedCustomers = this.customers.filter(customer => customer.selected);
      for (const customer of selectedCustomers) {
        if (!customer.careLevel) {
          customer.careLevel = 'level1'; // 假设默认添加一级护理
        }
      }
      this.addCareItemsDialogVisible = false;
    },
    batchRemoveCareLevel() {
      const selectedCustomers = this.customers.filter(customer => customer.selected);
      if (selectedCustomers.length === 0) {
        this.$message.warning('请先选择需要移除护理级别的客户');
        return;
      }

      // 模拟批量移除护理级别
      selectedCustomers.forEach(customer => {
        customer.careLevel = '';
      });
      this.$message.success('护理级别移除成功');
    },
    handleSearch() {
      // 模拟搜索逻辑
      console.log('搜索关键字:', this.searchName);
      axios.get('http://localhost:9000/careModel/findRecordByName',{
        params:{
          name: this.searchName
        }
      })
      .then(res => {
        this.customers = res.data.data;
      })
    }
  },
  created() {
    this.fetchCustomers();
  }
};
</script>

<style scoped>
/* 添加一些样式 */
</style>