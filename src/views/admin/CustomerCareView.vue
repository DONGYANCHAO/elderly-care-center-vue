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
    <el-table :data="filteredCustomers" style="width: 100%">
      <el-table-column type="selection" width="55">
        <template #default="scope">
          <el-checkbox 
            v-model="scope.row.selected" 
            @change="handleCheckboxChange(scope.row)"
          />
        </template>
      </el-table-column>
      <el-table-column prop="name" label="客户名字" />
      <el-table-column prop="careType" label="护理类型" >
        <template #default="scope">
          <el-tag>
            {{ scope.row.careType == 0 ? '自理老人' : '护理老人' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="success" size="small" @click="setCareLevel(scope.row)">设置护理类型</el-button>
        </template>
      </el-table-column>
      <el-table-column>
        <template #header>
          <el-button type="primary" size="small" @click="batchAddCareItems">添加护理项目</el-button>
          <el-button type="danger" size="small" @click="showRemoveCareItemsDialog">移除护理项目</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 设置护理级别弹窗 -->
    <el-dialog title="设置护理类型" v-model="careLevelDialogVisible" width="30%">
      <el-select v-model="selectedCareType" placeholder="请选择护理类型">
        <el-option label="自理老人" value="0" />
        <el-option label="护理老人" value="1" />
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
            v-model="careItemForm.serviceId"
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
        <el-form-item label="护工人员">
          <el-select v-model="selectedHealthkeeperId" placeholder="请选择护工人员">
            <el-option
              v-for="item in healthkeeperOptions"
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
    <!-- 移除护理项目弹窗 -->
    <el-dialog title="移除护理项目" v-model="removeCareItemsDialogVisible" width="50%">
      <el-table :data="selectedCustomerCareItems" style="width: 100%">
        <el-table-column prop="name" label="护理项目名" />
        <el-table-column prop="careQuantity" label="数量" />
        <el-table-column label="操作">
          <template #default="scope">
            <el-button type="danger" size="small" @click="removeCareItem(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="removeCareItemsDialogVisible = false">取 消</el-button>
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
      customers: [],
      careLevelDialogVisible: false,
      selectedCustomer: null,
      selectedCareLevel: '',
      selectedCareType: '',
      careItems: [],
      addCareItemsDialogVisible: false,
      careItemForm: {
        serviceName: '',
        purchaseDate: new Date(),
        quantity: 1,
        expiryDate: new Date(new Date().setMonth(new Date().getMonth() + 3))
      },
      serviceOptions: [],
      selectedHealthkeeper: null,
      loading: false,
      selectedCustomers: [],
      healthkeeperOptions:[],
      selectedHealthkeeperId:'',
      selectedCustomerRow:null,
      removeCareItemsDialogVisible: false,
      selectedCustomerCareItems: [],
    };
  },
  computed: {
    filteredCustomers() {
      return this.customers.filter(customer => customer.name.includes(this.searchName));
    }
  },
  mounted() {
    this.handleSearch();
    this.fetchHealthkeepers();
  },
  methods: {
    handleCheckboxChange(row) {
      console.log('复选框状态改变:', row);
      // 更新选中的客户列表
      this.updateSelectedCustomers();
      this.selectedCustomerRow = row;
    },
    updateSelectedCustomers() {
      this.selectedCustomers = this.customers.filter(customer => customer.selected);
      console.log('当前选中的客户:', this.selectedCustomers);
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
      axios.get('http://localhost:9000/careModel/updateClientCareType',{
        params: {
          clientId: this.selectedCustomer.id,
          careTypeId: this.selectedCareType
        }
      })
      this.selectedCareType = ''
      this.handleSearch()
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
      axios.post('http://localhost:9000/careModel/addRecord', {
        clientId: this.selectedCustomerRow.id,
        serviceId: this.careItemForm.serviceId,
        healthkeeperId: this.selectedHealthkeeperId,
        careTime: this.careItemForm.purchaseDate,
        careQuantity: this.careItemForm.quantity,
        status: 1
      })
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
      axios.get('http://localhost:9000/careModel/getClient', {
        params: {
          name: this.searchName
        }
      })
      .then(res => {
        this.customers = res.data.data;
      })
      .catch(error => {
        console.error('搜索客户失败', error);
      });
    },
    fetchAvailableServices(query) {
      if (query !== '') {
        this.loading = true;
        setTimeout(() => {
          this.loading = false;
          axios.get('http://localhost:9000/careModel/findAllCare')
          .then(res => {
            this.serviceOptions = res.data.data.map(item => ({
              value: item.id,
              label: item.name
            }));
          })
          .catch(error => {
            console.error('搜索服务失败', error);
          })
          // 假设 this.list 是一个包含服务选项的数组
          this.serviceOptions = this.serviceOptions.filter(item => {
            return item.label.toLowerCase().indexOf(query.toLowerCase()) > -1;
          });
        }, 200);
      } else {
        this.serviceOptions = [];
      }
    },
    fetchHealthkeepers() {
      axios.get('http://localhost:9000/careModel/findHealthKeeper')
      .then(res => {
        this.healthkeeperOptions = res.data.data.map(item => ({
          value: item.id,
          label: item.name
        }));
      })
      .catch(error => {
        console.error('搜索服务失败',error);
      })
    },
    showRemoveCareItemsDialog() {
      if (this.selectedCustomers.length === 0) {
        this.$message.warning('请先选择需要移除护理项目的客户');
        return;
      }
      // 假设每个客户只有一个护理项目，实际应用中可能需要根据实际情况调整
      this.selectedCustomerCareItems = this.selectedCustomers.flatMap(customer => 
        this.careItems.filter(item => item.clientId === customer.id)
      );
      this.removeCareItemsDialogVisible = true;
      axios.get('http://localhost:9000/careModel/findClientById',{
        params: {
          clientId: this.selectedCustomerRow.id
        }
      })
        .then(res => {
          this.selectedCustomerCareItems = res.data.data;
        })
        .catch(error => {
          console.error('Error fetching client:', error);
        });
    },
  removeCareItem(item) {
    // 删除护理项目逻辑
    // 发送删除请求到后端
    axios.delete('http://localhost:9000/careModel/deleteRecordByServiceId', {
      params: {
        serviceId: item.serviceId,
        clientId: this.selectedCustomerRow.id
      }
    })
    .then(() => {
      this.$message.success('护理项目删除成功');
      this.removeCareItemsDialogVisible = false;
    })
    .catch(error => {
      console.error('删除护理项目失败', error);
      this.$message.error('删除护理项目失败');
    });
    },
  },
  created() {
    this.fetchCustomers();
  }
};
</script>

<style scoped>
/* 添加一些样式 */
</style>