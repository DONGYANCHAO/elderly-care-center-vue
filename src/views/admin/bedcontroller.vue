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
            style="width: auto" @input="debouncedHandleQuery(false)" />
        </el-col>
        <el-col :lg="1" class="base_search_height" style="margin-top:10px;">
          日期:
        </el-col>
        <el-col :lg="6" class="base_search_height" style="margin-top:10px;">
          <el-date-picker v-model="date" type="daterange" unlink-panels range-separator="至" start-placeholder="开始日期"
            end-placeholder="结束日期" :shortcuts="shortcuts" style="width: auto" size="default"
            @input="debouncedHandleQuery" @clear="clearDate" />
        </el-col>
        <el-col :lg="1" class="base_search_height" style="margin:10px;">
          性别:
        </el-col>
        <el-col :lg="3" class="base_search_height" style="margin: 10px;">
          <el-select clearable v-model="bedInfo.sex" placeholder="请选择..." style="width: 140px;" size="default"
            @change="debouncedHandleQuery">
            <el-option v-for="item in SexKV" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-col>
        <el-col :lg="4" class="base_search_height" style="margin:10px;">
          <el-button type="primary" @click="debouncedHandleQuery">搜索</el-button>
          <el-button type="warning" @click="resetForm">重置</el-button>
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
              <el-icon>
                <Switch />
              </el-icon>
              <span class="hidden-sm-and-down">&nbsp;床位调换</span>
            </el-button>
            <el-button v-if="bedInfo.usingOrHistory == 'USING'" type="info" @click="() => {
              dialogStatus = 2
              isVisibility = true
              newList = {
                ...newList,
                id: scope.row.id,
                customerSex: scope.row.sex,
                customerName: scope.row.customer,
                newFloorNo: '606',
                startDate: scope.row.startDate,
                endDate: scope.row.endDate
              }
            }">
              <el-icon>
                <Edit />
              </el-icon>
              <span class="hidden-sm-and-down">&nbsp;修改</span>
            </el-button>
            <el-popconfirm v-if="bedInfo.usingOrHistory !== 'USING'" width="220" :icon="InfoFilled" icon-color="red"
              title="确定删除吗?" @confirm="deleteOne(scope.row)">
              <template #reference>
                <el-button type="danger">
                  <el-icon>
                    <DocumentDelete />
                  </el-icon>
                  <span class="hidden-sm-and-down">&nbsp;删除</span>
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
              <el-icon>
                <DocumentDelete />
              </el-icon>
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

const editCascaderVisible = ref(true)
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
  id: 0,
  customerName: '',
  customerSex: 1,
  newFloorNo: '606',
  newRoomNo: '',
  newBedNo: '',
  startDate: '',
  endDate: ''
})

const changedRoom = ref([])

// Cascader 级联选择器 Child options expand when hovered
const CascaderProps = {
  expandTrigger: 'hover'
}

const roomsTree = ref([])

// 获取日期范围
function getDateRange(days) {
  const end = new Date()
  const start = new Date()
  end.setTime(start.getTime() + 3600 * 1000 * 24 * days)
  return [start, end]
}

// 清空日期
const clearDate = async () => {
  date.value = []
  bedInfo.startDate = ''
  bedInfo.endDate = ''
  await handleQuery()
}

// 侦听日期变化
watch(date, (newDate) => {
  bedInfo.startDate = newDate?.[0] ? new Date(newDate[0]).toISOString() : ''
  bedInfo.endDate = newDate?.[1] ? new Date(newDate[1]).toISOString() : ''
})

// 组件加载完成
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

// 获取床位详情
async function getBedDetails() {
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
      total.value = bedList.value.length // 假设后端返回 total 字段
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

// 获取所有房间信息
async function fetchRooms() {
  try {
    const response = await axios.get('http://localhost:9000/room/getAllRooms')
    roomsTree.value = JSON.parse(JSON.stringify(response.data || []))
  } catch (error) {
    console.error('获取所有房间信息失败:', error)
  }
}

// 搜索页面查询
const handleQuery = async (resetPage = true) => {
  if (resetPage) {
    bedInfo.current = 1
  }
  await getBedDetails()
}

// 防抖处理
const debouncedHandleQuery = debounce(handleQuery, 300)

// 当前页数改变
const handleCurrentChange = (newPage) => {
  bedInfo.current = newPage
  handleQuery(false) // 不重置页码
}

// 选择变化
const handleSelectionChange = (val) => {
  multipleSelection.value = val
}

// 清除全选
const clearSelection = () => {
  multipleTableRef.value.clearSelection()
}

// 删除床位
const deleteOne = async (row) => {
  try {
    const url = `/api/bed/details/${row.id}`
    const response = await fetch(url, { method: 'DELETE' })
    const res = await response.json()

    if (res.code === 200) {
      ElMessage.success('删除成功')
      await getBedDetails()
    } else {
      ElMessage.error(res.msg)
    }
  } catch (error) {
    console.error('删除床位失败:', error)
    ElMessage.error('删除床位失败，请稍后再试')
  }
}

// 删除选择的全部床位
const deleteSelection = async () => {
  try {
    const url = `/api/bed/details`
    const ids = multipleSelection.value.map(item => item.id)
    const response = await fetch(url, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids })
    })
    const res = await response.json()

    if (res.code === 200) {
      ElMessage.success('删除成功')
      await getBedDetails()
    } else {
      ElMessage.error(res.msg)
    }
  } catch (error) {
    console.error('删除选择的全部床位失败:', error)
    ElMessage.error('删除选择的全部床位失败，请稍后再试')
  }
}

// 床位调换
const changeBed = async (scope) => {
  dialogStatus.value = 1
  isVisibility.value = true
  newList.value = {
    id: scope.row.id,
    customerSex: scope.row.sex,
    customerName: scope.row.customer,
    newFloorNo: '606',
    startDate: scope.row.startDate,
    endDate: scope.row.endDate
  }
}

const isVisibility = ref(false)
const dialogStatus = ref(1)

// 请求更换床位
const reqChangeBed = async (data) => {
  // 实现更换床位的请求逻辑
  return await axios.post('http://localhost:9000/bed/change', data)
}

// 请求更新床位详情
const reqUpdateBedDetails = async (data) => {
  // 实现更新床位详情的请求逻辑
  return await axios.post('http://localhost:9000/bed/update', data)
}

// 计算分页后的列表
const paginatedBedList = computed(() => {
  const start = (bedInfo.current - 1) * bedInfo.pageSize
  const end = start + bedInfo.pageSize
  return bedList.value.slice(start, end)
})

// 重置表单
const resetForm = () => {
  bedInfo.customer = ''
  bedInfo.sex = ''
  date.value = []
  bedInfo.startDate = ''
  bedInfo.endDate = ''
  handleQuery()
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
</style>