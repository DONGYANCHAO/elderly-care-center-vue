<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" label-width="120px">
      <el-form-item label="管家姓名">
        <el-input v-model="queryParams.name" placeholder="模糊查询" clearable @keyup.enter="fetchButlerData"></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="fetchButlerData">查询</el-button>
      </el-form-item>
    </el-form>

    <el-table :data="butlers" style="width: 100%">
      <el-table-column label="编号">
        <template #default="scope">
          {{ scope.$index + 1 }}
        </template>
      </el-table-column>
      <el-table-column prop="name" label="管家姓名"></el-table-column>
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="primary" size="small" @click="selectButler(scope.row)">选择</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-divider></el-divider>

    <el-form :model="customerQueryParams" ref="customerQueryForm" :inline="true" label-width="120px">
      <el-form-item label="客户姓名">
        <el-input v-model="customerQueryParams.name" placeholder="模糊查询" clearable @keyup.enter="fetchCustomersWithoutButler"></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="fetchCustomersWithoutButler">查询</el-button>
      </el-form-item>
    </el-form>

    <el-table :data="customersWithoutButler" style="width: 100%">
      <el-table-column label="编号">
        <template #default="scope">
          {{ scope.$index + 1 }}
        </template>
      </el-table-column>
      <el-table-column prop="name" label="客户姓名"></el-table-column>
      <el-table-column prop="careType" label="老人状态"></el-table-column>
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="success" size="small" @click="addCustomerToButler(scope.row)">添加</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-divider></el-divider>

    <h3>当前管家的服务客户列表</h3>
    <el-table :data="currentButlerCustomers" style="width: 100%">
      <el-table-column label="编号">
        <template #default="scope">
          {{ scope.$index + 1 }}
        </template>
      </el-table-column>
      <el-table-column prop="name" label="客户姓名"></el-table-column>
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="danger" size="small" @click="removeCustomerFromButler(scope.row)">移除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';

const queryParams = ref({ name: '' });
const customerQueryParams = ref({ name: '' });
const butlers = ref([]);
const customersWithoutButler = ref([]);
const currentButlerCustomers = ref([]);
const selectedButler = ref(null);

const fetchButlerData = async () => {
  // 调用API获取管家数据
  const response = await axios.get('/api/butlers', { params: queryParams.value });
  butlers.value = response.data;
};

const selectButler = (butler) => {
  selectedButler.value = butler;
  fetchCurrentButlerCustomers();
};

const fetchCurrentButlerCustomers = async () => {
  if (!selectedButler.value) return;
  const response = await axios.get(`/api/butlers/${selectedButler.value.id}/customers`);
  currentButlerCustomers.value = response.data;
};

const fetchCustomersWithoutButler = async () => {
  const response = await axios.get('/api/customers/without-butler', { params: customerQueryParams.value });
  customersWithoutButler.value = response.data;
};

const addCustomerToButler = async (customer) => {
  await axios.post(`/api/butlers/${selectedButler.value.id}/customers`, { customerId: customer.id });
  fetchCurrentButlerCustomers();
};

const removeCustomerFromButler = async (customer) => {
  await axios.delete(`/api/butlers/${selectedButler.value.id}/customers/${customer.id}`);
  fetchCurrentButlerCustomers();
};
</script>
