<template>
  <div class="app-container">
    <!-- 搜索区域 -->
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch">
      <el-form-item label="楼层" prop="floor">
        <el-select style="width: 200px;" v-model="queryParams.floor" placeholder="请选择楼层" clearable>
          <el-option
            v-for="floor in floorOptions"
            :key="floor.value"
            :label="floor.label" 
            :value="floor.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="房间号" prop="roomNumber">
        <el-input
          v-model="queryParams.roomNumber"
          placeholder="请输入房间号"
          clearable
          style="width: 150px" 
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-divider></el-divider> <!-- 添加分割线 -->

    <!-- 房间信息展示区域 -->
    <el-row :gutter="20" class="room-list">
      <el-col :span="24 / roomList.length" v-for="room in roomList" :key="room.id">
        <el-card class="room-card">
          <template #header>
            <span>{{ room.floor }}楼 {{ room.roomNumber }}房</span>
          </template>
          <div class="bed-info">
            <div v-for="bed in room.beds" :key="bed.id" class="bed-item">
              <span>床位号: {{ bed.bedNumber }}</span>
              <span :style="{ color: bed.status === 1 ? 'red' : 'green' }">
                状态: {{ bed.status === 1 ? '已占用' : '空闲' }}
              </span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 分页 -->
    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </div>
</template>

<script>
import axios from 'axios';
export default {
  name: "BadView",
  data() {
    return {
      loading: true,
      showSearch: true,
      total: 0,
      roomList: [],
      queryParams: {
        pageNum: 1,
        pageSize: 4,
        floor: undefined,
        roomNumber: undefined
      },
      floorOptions: [
        { value: 1, label: '1楼' },
        { value: 2, label: '2楼' },
        { value: 3, label: '3楼' },
        { value: 4, label: '4楼' },
        { value: 5, label: '5楼' }
      ]
    };
  },
  created() {
    // this.getList();
  },
  mounted() {
    axios.get("http://localhost:9000/admin/getAllBedAvailable")
      .then(res => {
        this.roomList = res.data.data
        console.log(this.roomList)
      })
  },
  methods: {
    getList() {
      this.loading = true;
      setTimeout(() => {
        this.roomList = [
          {
            id: 1,
            floor: 1,
            roomNumber: '101',
            beds: [
              { id: 1, bedNumber: '1', status: 0 },
              { id: 2, bedNumber: '2', status: 1 },
              { id: 3, bedNumber: '3', status: 0 }
            ]
          },
          {
            id: 2,
            floor: 1,
            roomNumber: '102',
            beds: [
              { id: 4, bedNumber: '1', status: 1 },
              { id: 5, bedNumber: '2', status: 0 },
              { id: 6, bedNumber: '3', status: 0 }
            ]
          },
          // 可以根据后端返回的数据动态添加更多房间
        ];
        this.total = this.roomList.length; // 更新总数为房间列表的长度
        this.loading = false;
      }, 500);
    },
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();

    },
    resetQuery() {
      this.$refs.queryForm.resetFields();
      this.handleQuery();
    }
  }
};
</script>

<style scoped>
.room-list {
  margin-top: 20px;
}
.room-card {
  margin-bottom: 20px;
}
.bed-info {
  padding: 10px;
}
.bed-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}
</style>
