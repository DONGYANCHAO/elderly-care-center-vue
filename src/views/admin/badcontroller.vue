<template>
  <div class="layout">
    <el-container>
      <el-container direction="vertical">
        <el-header>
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
            <el-form-item label="姓名" prop="name">
              <el-input
                v-model="queryParams.name"
                placeholder="请输入姓名"
                clearable
                style="width: 150px"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="el-icon-search" @click="handleQuery">搜索</el-button>
              <el-button icon="el-icon-refresh" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-header>
        <el-main>
          <el-row style="margin-bottom: 20px;">
            <el-col v-for="room in filteredRooms" :key="room.id" :span="10" style="margin-left: 20px;">
              <el-card class="room-card" style="margin-left: 20px; padding: 20px;">
                <h3>房间号：{{ room.roomNumber }}</h3>
                <div class="bed-info" style="display: flex; flex-wrap: wrap;">
                  <div v-for="bed in room.beds" :key="bed.id" style="width: 50%; padding: 10px;">
                    <p>床号：{{ bed.bedNumber }}</p>
                    <p>姓名：{{ bed.name || '无' }}</p>
                    <p>是否入住：<span class="status">{{ bed.status ? '有人' : '空闲' }}</span></p>
                    <el-button 
                      v-if="bed.status" 
                      type="danger" 
                      @click="checkout(bed)">退住</el-button>
                    <el-button 
                      v-else 
                      type="success" 
                      @click="() => openUserSelectDialog(bed)">住入</el-button>
                  </div>
                </div>
              </el-card>
            </el-col>
          </el-row>
          <el-pagination
            layout="prev, pager, next"
            :total="totalPages * 10"
            :page-size="10"
            @current-change="handlePageChange">
          </el-pagination>
        </el-main>
      </el-container>
    </el-container>

    <!-- 用户选择对话框 -->
    <el-dialog title="选择用户" v-model="userSelectDialogVisible">
      <el-select v-model="selectedUserId" placeholder="请选择用户">
        <el-option
          v-for="user in users"
          :key="user.id"
          :label="user.name"
          :value="user.id"
        />
      </el-select>
      <template #footer >
        <el-button @click="userSelectDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirmCheckin(bed)">确 定</el-button>
      </template>
    </el-dialog>
  </div>
</template>
<script>
export default {
  data() {
    return {
      floorQuery: '',
      nameQuery: '',
      queryParams: {
        floor: '',
        roomNumber: '',
        name: ''
      },
      rooms: [
        {
          id: 1,
          roomNumber: '101',
          beds: [
            { id: 1, bedNumber: '1', name: '张三', status: true },
            { id: 2, bedNumber: '2', name: '李四', status: false }
          ]
        },
        {
          id: 2,
          roomNumber: '102',
          beds: [
            { id: 3, bedNumber: '1', name: '', status: false },
            { id: 4, bedNumber: '2', name: '王五', status: true }
          ]
        }
      ],
      totalPages: 1,
      filteredRooms: [],
      showSearch: true,
      floorOptions: [
        { value: '1', label: '一楼' },
        { value: '2', label: '二楼' },
        { value: '3', label: '三楼' }
      ],
      users: [
        { id: 1, name: '张三' },
        { id: 2, name: '李四' },
        { id: 3, name: '王五' }
      ],
      userSelectDialogVisible: false,
      selectedUserId: null,
      currentBed: null
    };
  },
  mounted() {
    this.handleQuery(); // 页面加载时自动展示数据
  },
  methods: {
    handleQuery() {
      this.filteredRooms = this.rooms.filter(room => {
        return (!this.queryParams.floor || room.floor === this.queryParams.floor) &&
               (!this.queryParams.roomNumber || room.roomNumber.includes(this.queryParams.roomNumber)) &&
               (!this.queryParams.name || room.beds.some(bed => bed.name.includes(this.queryParams.name)));
      });
    },
    checkout(bed) {
      // 退住逻辑
      bed.status = false; // 设置床位状态为空闲
      bed.name = ''; // 清空床位内信息
    },
    openUserSelectDialog(bed) {
      this.currentBed = bed;
      this.userSelectDialogVisible = true;
    },
    confirmCheckin() {
      const user = this.users.find(user => user.id === this.selectedUserId);
      if (user && this.currentBed) {
        this.currentBed.name = user.name;
        this.currentBed.status = true;
        this.userSelectDialogVisible = false;
        this.selectedUserId = null; // 重置选择的用户
      }
    },
    handlePageChange(page) {
      // 分页逻辑
    }
  }
};
</script>

<style scoped>
.search-bar {
  display: flex;
  gap: 10px;
  width: 100%;
}
.user-menu {
  position: relative;
  display: inline-block;
}
.bed-info {
  margin-bottom: 8px;
}
.layout {
  min-height: 100vh;
}
.header {
  background-color: #fff;
  padding: 0 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 1px 4px rgba(0,21,41,.08);
}
.room-card {
  margin-bottom: 20px; /* 增加间隔 */
}
.el-form-item {
  margin-bottom: 8px;
}
.el-form-item:last-child {
  margin-bottom: 0;
}
.bed-info p {
  display: inline-block;
  margin-right: 10px;
}
.el-pagination {
  margin-top: 30px;
}
</style>
