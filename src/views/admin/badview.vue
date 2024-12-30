<template>
  <div class="app-container">
    <!-- 楼层选择框 -->
    <el-form :inline="true" style="margin-bottom: 20px">
      <el-form-item label="当前楼层">
        <el-select style="width: 80px;" v-model="queryParams.floor" placeholder="请选择楼层" @change="handleQuery">
          <el-option
            v-for="option in floorOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="统计数据">
        <span>总床数: {{ totalBeds }}</span>
        <span>有人数: {{ occupiedBeds }}</span>
        <span>空闲数: {{ availableBeds }}</span>
        <span>外出人数: {{ outBeds }}</span>
      </el-form-item>
    </el-form>

    <!-- 房间信息展示区域 -->
    <el-table v-if="roomList.length > 0" :data="roomList" style="width: 100%">
      <el-table-column prop="roomNumber" label="房间编号" width="150">
        <template #default="scope">
          <div :style="{ backgroundColor: getRoomColor(scope.row.roomNumber) }">
            {{ scope.row.roomNumber }}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        v-for="(bed, index) in scope.row.beds ?? []"
        :key="index"
        :label="`床位 ${bed.bedNumber}`"
      >
        <template #default="scope">
          <img
            v-if="scope.row.beds && scope.row.beds[index]"
            :src="
              scope.row.beds[index].status === 1
                ? bedOccupiedImage
                : bedAvailableImage
            "
            alt="Bed Status"
            style="width: 20px; height: 20px"
          />
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <el-pagination
      v-show="total > 0"
      :total="total"
      v-model:current-page="queryParams.pageNum"
      v-model:page-size="queryParams.pageSize"
      @current-change="getList"
      @size-change="getList"
      layout="total, sizes, prev, pager, next, jumper"
    />
  </div>
</template>

<script setup>
import axios from 'axios';

export default {
  name: "BadView",
  data() {
    return {
      loading: true,
      showSearch: true,
      total: 0,
      roomList: 
      [
        {
          "roomNumber": "101",
          "floor": 1,
          "beds": [
            { "bedNumber": 1, "status": 1 },
            { "bedNumber": 2, "status": 0 }
          ]
        },
        {
          "roomNumber": "102",
          "floor": 1,
          "beds": [
            { "bedNumber": 1, "status": 1 },
            { "bedNumber": 2, "status": 1 }
          ]
        }
      ],
      queryParams: {
        pageNum: 1,
        pageSize: 4,
        floor: 1, // 默认楼层设置为1楼
        roomNumber: undefined,
      },
      floorOptions: [],
      currentFloor: 1,
      totalBeds: 0,
      occupiedBeds: 0,
      availableBeds: 0,
      outBeds: 0,
      bedOccupiedImage: "@/assets/bedcontroller (have).png",
      bedAvailableImage: "@/assets/bedcontroller (no).png",
    };
  },
  created() {
    this.getFloorOptions();
    this.getList();
  },
  methods: {
    async getList() {
      this.loading = true;
      try {
        // 模拟请求
        const response = await axios.get('/api/rooms', {
          params: {
            pageNum: this.queryParams.pageNum,
            pageSize: this.queryParams.pageSize,
            floor: this.queryParams.floor,
          }
        });

        const floorData = response.data;

        // 过滤出当前楼层的数据，并确保每个房间都有 beds 数组
        this.roomList = floorData.filter(
          (room) => room.floor === this.queryParams.floor
        ).map(room => ({
          ...room,
          beds: room.beds || [] // 确保 beds 是一个数组
        }));
        this.total = this.roomList.length; // 更新总数为房间列表的长度
        this.loading = false;

        // 计算统计数据
        this.calculateStats();
      } catch (error) {
        console.error('获取房间数据失败:', error);
        this.loading = false;
      }
    },
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    resetQuery() {
      this.$refs.queryForm.resetFields();
      this.handleQuery();
    },
    calculateStats() {
      this.totalBeds = 0;
      this.occupiedBeds = 0;
      this.availableBeds = 0;
      this.outBeds = 0;

      this.roomList.forEach((room) => {
        if (Array.isArray(room.beds)) {
          room.beds.forEach((bed) => {
            if (bed.status === 1) {
              this.occupiedBeds++;
            } else {
              this.availableBeds++;
            }
            this.totalBeds++;
          });
        }
      });
    },
    getRoomColor(roomNumber) {
      switch (roomNumber) {
        case "1001":
          return "#808080"; // 灰色 - 电梯厅
        case "1002":
          return "#ADD8E6"; // 浅蓝色 - 洗衣房
        case "1003":
          return "#32CD32"; // 绿色 - 活动中心
        case "1004":
          return "#8B4513"; // 棕色 - 走道
        default:
          return "#FFFFFF"; // 白色 - 其他房间
      }
    },
    async getFloorOptions() {
      try {
        const response = await axios.get('/api/floors'); // 假设后端提供楼层数据的API
        this.floorOptions = response.data.map(floor => ({
          value: floor.id, // 假设后端返回的楼层ID为id
          label: `${floor.name}楼` // 假设后端返回的楼层名称为name
        }));
      } catch (error) {
        console.error('获取楼层选项失败:', error);
      }
    },
  }
}
</script>

<style scoped>
.app-container {
  padding: 20px;
}
</style>