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

    <el-table :data="paginatedButlers" style="width: 100%">
      <el-table-column label="编号" >
        <template #default="scope">
          {{ (butlerCurrentPage - 1) * butlerPageSize + scope.$index + 1 }}
        </template>
      </el-table-column>
      <el-table-column prop="name" label="管家姓名"></el-table-column>
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="primary" size="small" @click="selectButler(scope.row)">选择</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-model:current-page="butlerCurrentPage"
      v-model:page-size="butlerPageSize"
      :total="butlers.length"
      :page-sizes="[5, 10, 20]"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="handleButlerSizeChange"
      @current-change="handleButlerCurrentChange"
    />

    <el-divider></el-divider>

    <el-form :model="customerQueryParams" ref="customerQueryForm" :inline="true" label-width="120px">
      <el-form-item label="客户姓名">
        <el-input v-model="customerQueryParams.name" placeholder="模糊查询" clearable @keyup.enter="fetchCustomersWithoutButler"></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="fetchCustomersWithoutButler">查询</el-button>
      </el-form-item>
    </el-form>

    <el-table :data="paginatedCustomersWithoutButler" style="width: 100%">
      <el-table-column label="编号">
        <template #default="scope">
          {{ (customerCurrentPage - 1) * customerPageSize + scope.$index + 1 }}
        </template>
      </el-table-column>
      <el-table-column prop="name" label="客户姓名"></el-table-column>
      <el-table-column prop="careType" label="老人状态">
        <template #default="scope">
          {{ scope.row.careType === 0 ? '自理老人' : '护理老人' }}
        </template>
      </el-table-column>
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="success" size="small" @click="addCustomerToButler(scope.row)">添加</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-model:current-page="customerCurrentPage"
      v-model:page-size="customerPageSize"
      :total="customersWithoutButler.length"
      :page-sizes="[5, 10, 20]"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="handleCustomerSizeChange"
      @current-change="handleCustomerCurrentChange"
    />

    <el-divider></el-divider>

    <h3>当前管家的服务客户列表</h3>
    <el-table :data="paginatedCurrentButlerCustomers" style="width: 100%">
      <el-table-column label="编号">
        <template #default="scope">
          {{ (currentButlerCurrentPage - 1) * currentButlerPageSize + scope.$index + 1 }}
        </template>
      </el-table-column>
      <el-table-column prop="name" label="客户姓名"></el-table-column>
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="danger" size="small" @click="removeCustomerFromButler(scope.row)">移除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-model:current-page="currentButlerCurrentPage"
      v-model:page-size="currentButlerPageSize"
      :total="currentButlerCustomers.length"
      :page-sizes="[5, 10, 20]"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="handleCurrentButlerSizeChange"
      @current-change="handleCurrentButlerCurrentChange"
    />
  </div>
</template>

<script setup>
import { ref, computed,onMounted } from 'vue';
import axios from 'axios';
import { ElMessage } from 'element-plus';

const queryParams = ref({ name: '' });
const customerQueryParams = ref({ name: '' });
const butlers = ref([]);
const customersWithoutButler = ref([]);
const currentButlerCustomers = ref([]);
const selectedButler = ref(null);

onMounted(() => {
  fetchButlerData();
  fetchCurrentButlerCustomers();
  fetchCustomersWithoutButler();
});
// 分页相关的数据
const butlerCurrentPage = ref(1);
const butlerPageSize = ref(10);
const customerCurrentPage = ref(1);
const customerPageSize = ref(10);
const currentButlerCurrentPage = ref(1);
const currentButlerPageSize = ref(10);

// 计算分页后的数据
const paginatedButlers = computed(() => {
  const start = (butlerCurrentPage.value - 1) * butlerPageSize.value;
  const end = start + butlerPageSize.value;
  return butlers.value.slice(start, end);
});

const paginatedCustomersWithoutButler = computed(() => {
  const start = (customerCurrentPage.value - 1) * customerPageSize.value;
  const end = start + customerPageSize.value;
  return customersWithoutButler.value.slice(start, end);
});

const paginatedCurrentButlerCustomers = computed(() => {
  const start = (currentButlerCurrentPage.value - 1) * currentButlerPageSize.value;
  const end = start + currentButlerPageSize.value;
  return currentButlerCustomers.value.slice(start, end);
});

const fetchButlerData = async () => {
  // 调用API获取管家数据
  const response = await axios.get('http://localhost:9000/careModel/findHealthKeeper', { params: queryParams.value });
  butlers.value = response.data.data;
};

const selectButler = (butler) => {
  selectedButler.value = butler;
  fetchCurrentButlerCustomers();
};

const fetchCurrentButlerCustomers = async () => {
  if (!selectedButler.value) return;
  const response = await axios.get('http://localhost:9000/careModel/findHealthAndClient', { params: { healthkeeperId: selectedButler.value.id } });
  console.log(response.data.data);
  currentButlerCustomers.value = response.data.data;
};

const fetchCustomersWithoutButler = async () => {
  const response = await axios.get('http://localhost:9000/admin/find', { params: customerQueryParams.value });
  customersWithoutButler.value = response.data.data;
};

const addCustomerToButler = async (customer) => {
  await axios.get('http://localhost:9000/careModel/addClientAndHealthkeeper', {
    params: {
      healthkeeperId: selectedButler.value.id,
      clientId: customer.id
    }
  })
    .catch(error => {
      ElMessage.error('未选择护工，无法添加');
    });
  fetchCurrentButlerCustomers();
};

const removeCustomerFromButler = async (customer) => {
  await axios.delete('http://localhost:9000/careModel/deleteClientAndHealthkeeper', {
    params: {
      healthkeeperId: selectedButler.value.id,
      clientId: customer.id
    }
  })
    .then(response => {
      ElMessage.success('移除成功');
    })
    .catch(error => {
      ElMessage.error('移除失败');
    });
  fetchCurrentButlerCustomers();
};

// 分页处理方法
const handleButlerSizeChange = (val) => {
  butlerPageSize.value = val;
  butlerCurrentPage.value = 1;
};

const handleButlerCurrentChange = (val) => {
  butlerCurrentPage.value = val;
};

const handleCustomerSizeChange = (val) => {
  customerPageSize.value = val;
  customerCurrentPage.value = 1;
};

const handleCustomerCurrentChange = (val) => {
  customerCurrentPage.value = val;
};

const handleCurrentButlerSizeChange = (val) => {
  currentButlerPageSize.value = val;
  currentButlerCurrentPage.value = 1;
};

const handleCurrentButlerCurrentChange = (val) => {
  currentButlerCurrentPage.value = val;
};
</script>