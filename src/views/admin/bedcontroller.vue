<template>
  <div class="CheckOutContainer">
    <!-- 高级搜索 -->
    <el-card class="infoListSearch">
      <el-row :gutter="2" style="height: auto;">
        <el-col :lg="1" class="base_search_height" style="margin-top:10px;">
          姓名:
        </el-col>
        <el-col :lg="4" class="base_search_height" style="margin-top:10px;">
          <el-input v-model="bedInfo.customer" class="infoSearch" placeholder="请输入客户姓名" size="default"
            style="width: auto" />
        </el-col>
        <el-col :lg="1" class="base_search_height" style="margin-top:10px;">
          日期:
        </el-col>
        <el-col :lg="6" class="base_search_height" style="margin-top:10px;">
          <el-date-picker v-model="date" type="daterange" unlink-panels range-separator="至" start-placeholder="开始日期"
            end-placeholder="结束日期" :shortcuts="shortcuts" style="width: auto" size="default" @clear="clearDate" />
        </el-col>
        <el-col :lg="1" class="base_search_height" style="margin:10px;">
          性别:
        </el-col>
        <el-col :lg="3" class="base_search_height" style="margin: 10px;">
          <el-select clearable v-model="bedInfo.sex" placeholder="请选择..." style="width: 140px;" size="default">
            <el-option v-for="item in SexKV" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-col>
        <el-col :lg="4" class="base_search_height" style="margin:10px;">
          <el-button type="primary" @click="search()">搜索</el-button>
          <el-button type="warning" @click="resetForm()">重置</el-button>
        </el-col>
      </el-row>
    </el-card>

    <el-card class="showInfoList">
      <el-segmented style="margin-bottom: 10px" @change="debouncedHandleQuery" v-model="bedInfo.usingOrHistory"
        :options="BedUsingOrHistory" size="default" />
      <!-- 展示列表 删除功能 -->
      <el-table ref="multipleTableRef" :border="true" :data="paginatedBedList" fit style="width: 100%"
        @selection-change="handleSelectionChange">
        <el-table-column v-if="bedInfo.usingOrHistory !== 'USING'" type="selection" width="55" align="center" />
        <el-table-column fixed label="id" width="55" prop="id" align="center" />
        <el-table-column label="客户姓名" prop="customer" align="center" />
        <el-table-column label="性别" prop="sex" align="center">
          <template #default="scope">
            {{ scope.row.sex === 1 ? '🚹-男' : '🚺-女' }}
          </template>
        </el-table-column>
        <el-table-column label="床位详情" prop="bedDetails" align="center" />
        <el-table-column label="床位使用起始日期" prop="startDate" align="center">
          <template #default="scope">
            {{ new Date(scope.row.startDate).toLocaleDateString().replaceAll('/', '-') }}
          </template>
        </el-table-column>
        <el-table-column label="床位使用结束日期" prop="endDate" align="center">
          <template #default="scope">
            {{ new Date(scope.row.endDate).toLocaleDateString().replaceAll('/', '-') }}
          </template>
        </el-table-column>
        <el-table-column fixed="right" label="操作" :min-width="bedInfo.usingOrHistory == 'USING' ? '110' : '50'"
          align="center">
          <template #header>
            操作
          </template>
          <template #default="scope">
            <el-button v-if="bedInfo.usingOrHistory == 'USING'" type="primary" @click="changeBed(scope)">
              <span class="hidden-sm-and-down">床位调换</span>
            </el-button>
            <!-- <el-button v-if="bedInfo.usingOrHistory == 'USING'" type="info" @click="change(scope)">
              <span class="hidden-sm-and-down">修改</span>
            </el-button> -->
            <el-button v-if="bedInfo.usingOrHistory == 'USING'" type="danger" @click="deleteOne(scope.row)">
              <span class="hidden-sm-and-down">删除</span>
            </el-button>
            <el-popconfirm v-if="bedInfo.usingOrHistory !== 'USING'" width="220" :icon="InfoFilled" icon-color="red"
              title="确定删除吗?" @confirm="deleteOne(scope.row)">
              <template #reference>
                <el-button type="danger">
                  <span class="hidden-sm-and-down">删除</span>
                </el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
      <!-- 批量删除 清楚所选 -->
      <div v-if="bedInfo.usingOrHistory !== 'USING'" style="margin-top: 20px">
        <el-button type="warning" @click="clearSelection()">全部清除</el-button>
        <el-popconfirm width="220" :icon="InfoFilled" icon-color="red" title="确定删除吗?" @confirm="deleteSelection">
          <template #reference>
            <el-button type="danger">
              批量删除
            </el-button>
          </template>
        </el-popconfirm>
      </div>


      <!-- 分页 -->
      <el-pagination v-show="total > 0" :total="total" v-model:current-page="bedInfo.current"
        v-model:page-size="bedInfo.pageSize" @current-change="handleCurrentChange"
        layout="total, sizes, prev, pager, next, jumper" />
    </el-card>

    <!-- 页面修改对话框 -->
    <el-dialog destroy-on-close v-model="isVisibility" :title="dialogStatus == 1 ? '床位互换' : '信息修改'" width="500">
      <el-form :inline="true" :model="newList" class="demo-form-inline">
        <el-form-item prop="customerName" label="客户姓名">
          <el-input :readonly="dialogStatus == 1" v-model="newList.customerName" placeholder="请输入客户姓名" clearable />
        </el-form-item>
        <el-form-item prop="customerSex" label="性别">
          <el-select style="width: 100px" v-model="newList.customerSex" placeholder="请输入性别"
            :readonly="dialogStatus == 1" clearable>
            <el-option v-for="item in SexKV" :key="item.label" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item prop="newRoomNo" label="新房号/床号">
          <el-select v-model="selectedRoom" placeholder="请选择空闲房间和床位" @change="handleChangeRoom" class="checkout-select">
            <el-option v-for="room in freeRoomList" :key="room.id"
              :label="`${room.floorNo}-${room.roomNo}-${room.bedNo}`" :value="room.id" />
          </el-select>
        </el-form-item>
        <el-form-item prop="startDate" label="起始日期">
          <el-date-picker v-model="newList.startDate" type="date" placeholder="起始日期" size="small"
            :readonly="dialogStatus == 1" />
        </el-form-item>
        <el-form-item prop="endDate" label="结束日期">
          <el-date-picker v-model="newList.endDate" type="date" placeholder="结束日期" size="small"
            :readonly="dialogStatus == 1" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="isVisibility = false">取消</el-button>
          <el-button type="primary" @click="handleUpdateBedDetails">
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>

  </div>
</template>

<script setup>
import { onMounted, ref, reactive, watch, computed } from 'vue'
import { ElInput, ElMessage, ElLoading } from 'element-plus'
import axios from 'axios'
import { debounce } from 'lodash'

defineOptions({
  name: 'BedManage'
})

const bedList = ref([])
const bedInfo = reactive({
  current: 1,
  pageSize: 10,
  sex: '',
  startDate: '',
  endDate: '',
  customer: '',
  usingOrHistory: 'USING'
})

const date = ref([])
const total = ref(0)
const multipleTableRef = ref()
const multipleSelection = ref([])

const shortcuts = [
  { text: '一天', value: () => getDateRange(1) },
  { text: '三天', value: () => getDateRange(3) },
  { text: '一周', value: () => getDateRange(7) },
  { text: '一个月', value: () => getDateRange(30) },
  { text: '三个月', value: () => getDateRange(90) }
]

const SexKV = [
  { label: '男', value: 1 },
  { label: '女', value: 0 }
]

let newList = ref({
  id: '',
  customerName: '',
  customerSex: 1,
  newFloorNo: '606',
  newRoomNo: '',
  newBedNo: '',
  startDate: '',
  endDate: '',
  freeRoomList: [],
})

const changedRoom = ref([])
const selectedRoom = ref('')

const CascaderProps = {
  expandTrigger: 'hover'
}

const roomsTree = ref([])
const freeRoomList = ref([
  { id: 1, floorNo: '606', roomNo: '1001', bedNo: '2' },
  { id: 2, floorNo: '606', roomNo: '1002', bedNo: '1' },
  { id: 3, floorNo: '606', roomNo: '1003', bedNo: '1' },
  { id: 4, floorNo: '606', roomNo: '1005', bedNo: '1' },
  { id: 5, floorNo: '606', roomNo: '1006', bedNo: '1' },
  { id: 6, floorNo: '606', roomNo: '1007', bedNo: '1' },
  { id: 7, floorNo: '606', roomNo: '1007', bedNo: '2' },
  { id: 8, floorNo: '606', roomNo: '1008', bedNo: '1' },
  { id: 9, floorNo: '606', roomNo: '1009', bedNo: '1' },
  { id: 10, floorNo: '606', roomNo: '1009', bedNo: '2' },
  { id: 11, floorNo: '606', roomNo: '1010', bedNo: '2' },
  { id: 12, floorNo: '606', roomNo: '1011', bedNo: '1' },
  { id: 13, floorNo: '606', roomNo: '1012', bedNo: '1' },
  { id: 14, floorNo: '606', roomNo: '1007', bedNo: '1' },
  { id: 15, floorNo: '606', roomNo: '1007', bedNo: '1' },
])

function getDateRange(days) {
  const end = new Date()
  const start = new Date()
  end.setTime(start.getTime() + 3600 * 1000 * 24 * days)
  return [start, end]
}

const clearDate = async () => {
  date.value = []
  bedInfo.startDate = ''
  bedInfo.endDate = ''
  await handleQuery()
}

watch(date, (newDate) => {
  bedInfo.startDate = newDate?.[0] ? new Date(newDate[0]).toISOString() : ''
  bedInfo.endDate = newDate?.[1] ? new Date(newDate[1]).toISOString() : ''
})

onMounted(async () => {
  window.addEventListener('keydown', (e) => {
    if (e.key === 'PageUp') {
      const newPage = Math.max(bedInfo.current - 1, 1)
      handleCurrentChange(newPage)
    } else if (e.key === 'PageDown') {
      const maxPage = Math.ceil(total.value / bedInfo.pageSize)
      const newPage = Math.min(bedInfo.current + 1, maxPage)
      handleCurrentChange(newPage)
    }
  })

  await getBedDetails()
  await fetchRooms()
})

const getBedDetails = async () => {
  const loading = ElLoading.service({
    target: document.body,
    text: '正在加载床位详情，请稍候...'
  })
  try {
    const url = 'http://localhost:9000/room/details'
    const params = new URLSearchParams({
      sex: bedInfo.sex,
      startDate: bedInfo.startDate,
      endDate: bedInfo.endDate,
      customer: bedInfo.customer,
      usingOrHistory: bedInfo.usingOrHistory
    })

    const response = await fetch(`${url}?${params}`)
    const res = await response.json()
    if (res.code === 200) {
      bedList.value = res.data
      total.value = res.total // 假设后端返回 total 字段
    } else {
      ElMessage.error('获取床位详情失败')
    }
  } catch (error) {
    console.error('获取床位详情失败:', error)
    ElMessage.error('获取床位详情失败，请稍后再试')
  } finally {
    loading.close()
  }
}

const fetchRooms = async () => {
  try {
    const response = await axios.get('http://localhost:9000/room/getAllRooms');

    if (Array.isArray(response.data.data)) {
      roomsTree.value = JSON.parse(JSON.stringify(response.data.data));
    } else {
      ElMessage.error('返回数据格式错误，期望为数组');
      roomsTree.value = [];
    }
  } catch (error) {
    console.error('获取所有房间信息失败:', error);
    ElMessage.error('获取所有房间信息失败，请稍后再试');
  }
}

const handleQuery = async (resetPage = true) => {
  if (resetPage) {
    bedInfo.current = 1
  }
  await getBedDetails()
}

const debouncedHandleQuery = debounce(handleQuery, 300)

const handleCurrentChange = (newPage) => {
  bedInfo.current = newPage
  handleQuery(false) // 不重置页码
}

const handleSelectionChange = (val) => {
  multipleSelection.value = val
}

const clearSelection = () => {
  multipleTableRef.value.clearSelection()
}

const deleteOne = async (row) => {
  try {
    const response = await axios.delete(`http://localhost:9000/room/deleteRoom?id=${row.id}`);
    const res = response.data;
    if (res.code === 200) {
      ElMessage.success('删除成功');
      getBedDetails();
    } else {
      ElMessage.error(res.msg);
    }
  } catch (error) {
    console.error('删除床位失败:', error);
    ElMessage.error('删除床位失败，请稍后再试');
  }
}

const changeBed = async (scope) => {
  dialogStatus.value = 1
  isVisibility.value = true
  newList.value = {
    id: scope.row.id,
    customerSex: scope.row.sex,
    customerName: scope.row.customer,
    newFloorNo: '606',
    freeRoomList: [],
    startDate: scope.row.startDate,
    endDate: scope.row.endDate
  }
}

const change = async (scope) => {
  dialogStatus.value = 2
  isVisibility.value = true
  newList.value = {
    ...newList.value,
    id: scope.row.id,
    customerSex: scope.row.sex,
    customerName: scope.row.customer,
    newFloorNo: '606',
    freeRoomList: [],
    startDate: scope.row.startDate,
    endDate: scope.row.endDate
  }
}

const isVisibility = ref(false)
const dialogStatus = ref(1)

const reqChangeBed = async () => {
  try {
    const response = await axios.get('http://localhost:9000/room/findFreeRoom');
    const res = response.data;
    if (res.code === 200) {
      freeRoomList.value = res.data.data
    }
  } catch (error) {
    console.error('获取空闲房间失败:', error);
    ElMessage.error('获取空闲房间失败，请稍后再试');
  }
}

const reqUpdateBedDetails = async (data) => {
  try {
    const response = await axios.post('http://localhost:9000/bed/update', data);
    const res = response.data;
    if (res.code === 200) {
      ElMessage.success('更新成功');
      getBedDetails();
      isVisibility.value = false
    } else {
      ElMessage.error(res.msg);
    }
  } catch (error) {
    console.error('更新床位详情失败:', error);
    ElMessage.error('更新床位详情失败，请稍后再试');
  }
}

const paginatedBedList = computed(() => {
  const start = (bedInfo.current - 1) * bedInfo.pageSize
  const end = start + bedInfo.pageSize
  return bedList.value.slice(start, end)
})

const resetForm = () => {
  bedInfo.customer = ''
  bedInfo.sex = ''
  date.value = []
  bedInfo.startDate = ''
  bedInfo.endDate = ''
  handleQuery()
}

const handleChangeRoom = (roomId) => {
  const selectedRoomData = freeRoomList.value.find(room => room.id === roomId);
  if (selectedRoomData) {
    newList.value.newFloorNo = selectedRoomData.floorNo;
    newList.value.newRoomNo = selectedRoomData.roomNo;
    newList.value.newBedNo = selectedRoomData.bedNo;
  }
}

const handleUpdateBedDetails = async () => {
  try {
    newList.value.startDate = new Date(newList.value.startDate).toLocaleDateString().replaceAll('/', '-')
    newList.value.endDate = new Date(newList.value.endDate).toLocaleDateString().replaceAll('/', '-')
    await reqUpdateBedDetails(newList.value)
  } catch (error) {
    console.error('更新床位详情失败:', error);
    ElMessage.error('更新床位详情失败，请稍后再试');
  }
}
</script>


<style lang="css" scoped>
.CheckOutContainer {
  width: 100%;
  height: 100%;
}

.infoSearch {
  width: 30%;
}

.addArticle {
  margin-bottom: 18px;
}

.showInfoList,
.infoListSearch {
  margin: 16px 0 0 16px;
}

.demo-pagination-block {
  margin-top: 20px;
}

.button-new-tag {
  margin: 0 6px 4px 6px;
}

.base_search_height {
  height: 40px;
  /* 使用具体的像素值 */
  line-height: 40px;
  /* 使用具体的像素值 */
}

.hidden-sm-and-down {
  text-align: center;
}
.checkout-select {
  width: 200px;
}
</style>