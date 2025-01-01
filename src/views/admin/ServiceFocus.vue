<template>
  <div class="app-container">
    <el-form :model="searchParams" ref="searchForm" :inline="true" label-width="120px">
      <el-form-item label="客户姓名">
        <el-input v-model="searchParams.name" placeholder="模糊查询" clearable @keyup.enter="fetchClients"></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="fetchClients">查询</el-button>
      </el-form-item>
    </el-form>

    <el-table :data="paginatedClients" style="width: 100%" @row-click="fetchServiceProjects">
      <el-table-column label="客户姓名" prop="name"></el-table-column>
      <el-table-column label="联系方式" prop="phone"></el-table-column>
    </el-table>

    <el-pagination
      class="pagination"
      @current-change="handleCurrentChange"
      :current-page="currentPage"
      :page-size="pageSize"
      :total="clients.length"
      layout="total, prev, pager, next, jumper">
    </el-pagination>

    <el-divider></el-divider>

    <h3>已购买的护理服务项目</h3>
    <el-table :data="serviceProjects" style="width: 100%">
      <el-table-column label="服务项目名" prop="name"></el-table-column>
      <el-table-column label="状态" prop="status"></el-table-column>
      <el-table-column label="价格" prop="price"></el-table-column>
      <el-table-column label="周期" prop="executionCycle"></el-table-column>
      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="success" size="small" @click="renewService(scope.row)">续费</el-button>
          <el-button type="danger" size="small" @click="removeService(scope.row)">移除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog title="购买护理项目" v-model="dialogVisible">
      <el-form :model="purchaseParams" ref="purchaseForm">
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
        <el-form-item label="数量">
          <el-input-number v-model="purchaseParams.quantity" :min="1"></el-input-number>
        </el-form-item>
        <el-form-item label="服务到期时间">
          <el-date-picker v-model="purchaseParams.expiryDate" type="date" placeholder="选择日期"></el-date-picker>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="addService">确 定</el-button>
        </span>
      </template>
    </el-dialog>

    <el-button type="primary" @click="dialogVisible = true">购买护理项目</el-button>
  </div>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue';
import axios from 'axios';

const searchParams = ref({ name: '' });
const clients = ref([]);
const serviceProjects = ref([]);
const dialogVisible = ref(false);
const purchaseParams = ref([]);
const selectedClient = ref(null);
const currentPage = ref(1);
const pageSize = ref(10);

onMounted(() => {
  fetchClients();
  fetchServiceProjects();
});

const fetchClients = async () => {
  const response = await axios.get('http://localhost:9000/admin/find', { params: searchParams.value });
  clients.value = response.data.data;
};

const fetchServiceProjects = async (client) => {
  const response = await axios.get('http://localhost:9000/careModel/findServiceProjectByClientId',{params:{clientId:client.id}});
  serviceProjects.value = response.data.data;
  selectedClient.value = client;
};

const paginatedClients = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return clients.value.slice(start, start + pageSize.value);
});

const handleCurrentChange = (page) => {
  currentPage.value = page;
};

const renewService = async (service) => {
  // 续费逻辑
};

const removeService = async (service) => {
  await axios.delete('http://localhost:9000/careModel/deleteServiceProject',{
    params: {
      serviceId : service.id,
      clientId : selectedClient.value.id
    }
  });
  fetchServiceProjects(selectedClient.value);
};

const fetchAvailableServices = async (query) => {
  if (query !== '') {
    loading.value = true;
    try {
      const response = await axios.get('/api/services', { params: { name: query } });
      serviceOptions.value = response.data.map(service => ({
        value: service.id,
        label: service.name
      }));
    } catch (error) {
      console.error('获取服务项目失败', error);
    } finally {
      loading.value = false;
    }
  } else {
    serviceOptions.value = [];
  }
};

const addService = async () => {
  await axios.post(`/api/clients/${selectedClient.value.id}/services`, purchaseParams.value);
  dialogVisible.value = false;
  fetchServiceProjects(selectedClient.value);
};
</script>

<style scoped>
/* 添加样式 */
.pagination {
  margin: 20px 0;
}
</style>