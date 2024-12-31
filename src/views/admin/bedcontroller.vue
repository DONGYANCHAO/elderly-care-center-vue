<template>
  <div class="CheckOutContainer">
    <!--    高级搜索    -->
    <el-card class="infoListSearch">
      <!--      TODO      -->
      <el-row :gutter="2" style="height: auto;">
        <el-col :lg="1" class="base_search_height" style="margin-top:10px;">
          姓名:
        </el-col>
        <el-col :lg="4" class="base_search_height" style="margin-top:10px;">
          <!-- 姓名 -->
          <el-input v-model="bedInfo.customer" class="infoSearch" placeholder="请输入客户姓名" size="default"
            style="width: auto" @change="handleQuery(false)" />
        </el-col>
        <el-col class="base_search_height" :lg="1" style="margin-top:10px;">
          日期:
        </el-col>
        <el-col class="base_search_height" :lg="8" style="margin-top:10px;">
          <!--          租床日期          -->
          <el-date-picker v-model="date" type="daterange" unlink-panels range-separator="至" start-placeholder="开始日期"
            end-placeholder="结束日期" :shortcuts="shortcuts" style="width: auto" size="default" @clear="async () => {
              console.log(123)
              date = []
              bedInfo.startDate = ''
              bedInfo.endDate = ''
              await handleQuery()
            }" @visible-change="handleQuery" />
        </el-col>
        <el-col class="base_search_height" :lg="1" style="margin:10px;">
          性别:
        </el-col>
        <el-col class="base_search_height" :lg="4" style="margin: 10px;">
          <el-select clearable v-model="bedInfo.sex" placeholder="请选择..." style="width: 140px;" size="default"
            @change="getBedDetails">
            <el-option v-for="item in SexKV" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-col>
      </el-row>
      <!-- <el-button style="margin-right: 20px" type="info" :icon="Search" circle /> -->
    </el-card>

    <el-card class="showInfoList">
      <el-segmented style="margin-bottom: 10px" @change="getBedDetails" v-model="bedInfo.usingOrHistory"
        :options="BedUsingOrHistory" size="default" />
      <!-- 展示列表 删除功能 -->
      <el-table ref="multipleTableRef" :border="true" :data="bedList" fit style="width: 100%"
        @selection-change="handleSelectionChange">
        <!--    TODO 列表属性 需更改    -->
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
            <!--         #default="scope"   scope.row scope.$index-->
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
      <el-pagination v-show="total > 0" :total="total" v-model:current-page="bedInfo.pageNum"
        v-model:page-size="bedInfo.pageSize" @current-change="handleCurrentChange"
        layout="total, sizes, prev, pager, next, jumper" />

      <!--     床位互换    -->
      <UpdateForm :modelValue="{
        isVisibility,
        propKey: propKey + 1,
      }" :value="{
        ...newList,
        startDate: new Date(newList.startDate).toLocaleDateString().replaceAll('/', '-'),
        endDate: new Date(newList.endDate).toLocaleDateString().replaceAll('/', '-'),
      }" :editCascaderVisible="editCascaderVisible" :dialogStatus="dialogStatus" @update:modelValue="args => {
        isVisibility = args.isVisibility
        handleCurrentChange(bedInfo.current)
      }" @update:value="args => {
        newList = {
          ...args
        }
      }" @update:submit="async (args) => {
        newList = {
          ...newList,
          newRoomNo: args[0],
          newBedNo: args[1],
        }
        let res = null;
        console.log('newList-->', newList);
        if (dialogStatus === 1) {
          res = await reqChangeBed(newList);
        } else if (dialogStatus === 2) {
          res = await reqUpdateBedDetails(newList);
        }

        const flag = dialogStatus === 1 ? '更换' : '修改';
        if (res && res.data.code === 200) {
          ElMessage({
            type: 'success',
            message: flag + '成功'
          });
          newList.newRoomNo = '';
          newList.newBedNo = '';
        } else {
          ElMessage({
            type: 'error',
            message: flag + '失败'
          });
        }
      }" />
    </el-card>


    <el-dialog
    destroy-on-close
    v-model="model.isVisibility" :title="dialogStatus == 1 ? '床位互换' : '信息修改'" width="500">
    <el-form :inline="true" :model="newList" class="demo-form-inline">
      <el-form-item prop="customerName" label="客户姓名">
        <el-input
          :readonly="dialogStatus == 1"
          v-model="newList.customerName"
          placeholder="请输入客户姓名"
          clearable
        />
      </el-form-item>
      <el-form-item prop="customerSex" label="性别">
        <el-select
          style="width: 100px"
          v-model="newList.customerSex"
          placeholder="请输入性别"
          :readonly="dialogStatus == 1"
          clearable
        >
          <el-option v-for="item in SexKV" :key="item.label" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item prop="newFloorNo" :style="{
        display: dialogStatus !== 1 ? 'none' : '',
      }" label="新房号/床号">
        <el-cascader
          v-model="changedRoom"
          :options="roomsTree"
          :props="CascaderProps"
          clearable
          @change="() => {
            emit('update:value', {
              newRoomNo: changedRoom[0],
              newBedNo: changedRoom[1]
            })
            newList.newRoomNo = changedRoom[0]
            newList.newBedNo = changedRoom[1]
          }"
        >
          <template #default="{ data }">
            <span>{{ data.label }}</span>
            <span v-if="data.children && (data.status === '' || data.status === null)"> ({{ data.children.length }}) </span>
            <span v-else>
              {{ data.status ? '(有人)' : '(空闲)' }}
            </span>
          </template>
        </el-cascader>
      </el-form-item>
      <el-form-item prop="startDate" label="起始日期">
        <el-date-picker
          v-model="newList.startDate"
          type="date"
          placeholder="起始日期"
          size="small"
          @change="() => {
            console.log(model.newList)
          }"
          :readonly="dialogStatus == 1"
        />
      </el-form-item>
      <el-form-item prop="endDate" label="结束日期">
        <el-date-picker
          v-model="newList.endDate"
          type="date"
          placeholder="结束日期"
          size="small"
          :readonly="dialogStatus == 1"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="model.isVisibility = false">取消</el-button>
        <el-button type="primary" @click="async () => {
          newList.endDate = new Date(newList.endDate).toLocaleDateString().replaceAll('/', '-')
          newList.startDate = new Date(newList.startDate).toLocaleDateString().replaceAll('/', '-')
          console.log('changedRoom', changedRoom)
          newList.newRoomNo = changedRoom[0]
          newList.newBedNo = changedRoom[1]
          console.log(changedRoom[0])
          emit('update:submit', changedRoom)
          changedRoom.value = []
          model.isVisibility = false
        }">
          确定
        </el-button>
      </div>
    </template>
  </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref, reactive, watch } from 'vue'
import { ElInput, ElMessage } from 'element-plus'
import UpdateForm from '@/views/component/UpdateForm.vue'
defineOptions({
  // 组件名
  name: 'BedManage'
})

const editCascaderVisible = ref(true)
const changeVisible = () => {
  editCascaderVisible.value = false
  // 这里搞个定时器重新载入一下组件就可以触发组件拉取数据
  setTimeout(() => {
    editCascaderVisible.value = true
  }, 1)
}
const bedList = ref([])

const bedInfo = reactive({
  // 当前页数
  current: 1,
  // 每页显示多少条
  pageSize: 10,
  // 性别
  sex: '',
  // 开始日期
  startDate: '',
  endDate: '',
  // 用户姓名
  customer: '',
  // 使用中 还是 历史记录 USING OR HISTORY
  usingOrHistory: 'USING'
})

const date = ref([])
const total = ref(0)
// 是否小尺寸
const small = ref(false)
// 是否为背景色
const background = ref(true)

const multipleTableRef = ref()
// 选中的元素
const multipleSelection = ref([])

// 选择日期时 固定的时间段
const shortcuts = [
  {
    text: '一天',
    value: () => {
      const end = new Date()
      const start = new Date()
      end.setTime(start.getTime() + 3600 * 1000 * 24)
      return [start, end]
    }
  },
  {
    text: '三天',
    value: () => {
      const end = new Date()
      const start = new Date()
      end.setTime(start.getTime() + 3600 * 1000 * 24 * 3)
      return [start, end]
    }
  },
  {
    text: '一周',
    value: () => {
      const end = new Date()
      const start = new Date()
      end.setTime(start.getTime() + 3600 * 1000 * 24 * 7)
      return [start, end]
    }
  },
  {
    text: '一个月',
    value: () => {
      const end = new Date()
      const start = new Date()
      end.setTime(start.getTime() + 3600 * 1000 * 24 * 30)
      return [start, end]
    }
  },
  {
    text: '三个月',
    value: () => {
      const end = new Date()
      const start = new Date()
      end.setTime(start.getTime() + 3600 * 1000 * 24 * 90)
      return [start, end]
    }
  }
]

// 定义性别选项
const SexKV = [
  { label: '男', value: 1 },
  { label: '女', value: 0 }
];

// TODO 添加页面的属性
let newList = ref({
  id: 0,
  customerName: '',
  customerSex: 1, // 默认为男
  newFloorNo: '606',
  newRoomNo: '',
  newBedNo: '',
  startDate: '',
  endDate: ''
});

/**
 * 床位调换
 * @param scope
 */
// const changeBed = async (scope) => {
//   dialogStatus.value = 1;
//   isVisibility.value = true;
//   changeVisible();
//   newList.value = {
//     ...newList.value,
//     id: scope.row.id,
//     customerSex: scope.row.sex,
//     customerName: scope.row.customer,
//     newFloorNo: '606',
//     startDate: scope.row.startDate,
//     endDate: scope.row.endDate
//   };
// };

// date 侦听器
watch(date, (newDate) => {
  bedInfo.startDate = newDate?.[0] ? new Date(newDate[0]).toLocaleString() : '';
  bedInfo.endDate = newDate?.[1] ? new Date(newDate[1]).toLocaleString() : '';
});

// 组件加载完成
onMounted(async () => {
  await getBedDetails();
});

/**
 * 获取床位详情
 */
async function getBedDetails() {
  try {
    // 定义 API 请求路径
    const url = 'http://localhost:9000/room/details';
    const params = new URLSearchParams({
      sex: bedInfo.sex,
      startDate: bedInfo.startDate,
      endDate: bedInfo.endDate,
      customer: bedInfo.customer,
      usingOrHistory: bedInfo.usingOrHistory,
      current: bedInfo.current,
      pageSize: bedInfo.pageSize
    });


    // 使用 fetch API 发送请求
    const response = await fetch(`${url}?${params}`);
    const res = await response.json();
    console.log('res::::', res);
    if (res.code == 200) {
      bedList.value = res.data;
      total.value = bedList.value.length;
    } else {
      ElMessage.error('获取床位详情失败');
    }
  } catch (error) {
    console.error('获取床位详情失败:', error);
    ElMessage.error('获取床位详情失败，请稍后再试');
  }
}

/**
 * 搜索页面查询
 */
const handleQuery = async (visibility = false) => {
  if (!visibility) await getBedDetails();
  console.log(date.value);
};

/**
 * 分页的尺寸大小改变的函数
 * @param val
 */
const handleSizeChange = async (val) => {
  console.log(`current pageSize: ${val}`);
  bedInfo.current = 1;
  bedInfo.pageSize = val;
  await getBedDetails();
};

/**
 * 当前页数改变
 * @param val
 */
const updatePagedData = () => {
  const start = (queryParams.pageNum - 1) * queryParams.pageSize;
  const end = start + queryParams.pageSize;
  recordList.value = bedList.value.slice(start, end);
  total.value = bedList.value.length;
}
const handleCurrentChange = (newPage) => {
  queryParams.pageNum = newPage;
  updatePagedData();
}

const handleSelectionChange = (val) => {
  multipleSelection.value = val
}

/**
 * 清除全选
 */
const clearSelection = () => {
  multipleTableRef.value.clearSelection()
}

/**
 * 删除床位
 * @param row
 */
const deleteOne = async (row) => {
  try {
    // 定义 API 请求路径
    const url = `/api/bed/details/${row.id}`;
    const response = await fetch(url, {
      method: 'DELETE'
    });
    const res = await response.json();

    if (res.data.code == 200) {
      ElMessage({
        message: '删除成功',
        type: 'success'
      });
      handleCurrentChange(1);
    } else {
      ElMessage({
        message: res.data.msg,
        type: 'error'
      });
    }
  } catch (error) {
    console.error('删除床位失败:', error);
    ElMessage.error('删除床位失败，请稍后再试');
  }
};

/**
 * 删除选择的全部床位
 */
const deleteSelection = async () => {
  try {
    // 定义 API 请求路径
    const url = `/api/bed/details`;
    const ids = multipleSelection.value.map(item => item.id);
    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ ids })
    });
    const res = await response.json();

    if (res.data.code == 200) {
      ElMessage({
        message: '删除成功',
        type: 'success'
      });
      handleCurrentChange(1);
    } else {
      ElMessage({
        message: res.data.msg,
        type: 'error'
      });
    }
  } catch (error) {
    console.error('删除选择的全部床位失败:', error);
    ElMessage.error('删除选择的全部床位失败，请稍后再试');
  }
};

// 增加或者更新图书的抽屉是否开启
const isVisibility = ref(false)
const propKey = ref(0)

// 1：床位更换 2：修改 3：添加
const dialogStatus = ref(1)



//////////////////////////////////////////////////
const props = defineProps({
  modelValue: {
    type: Object,
    required: true
  },
  dialogStatus: {
    type: Number,
    required: true
  },
  value: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['update:modelValue', 'update:value', 'update:submit'])

/**
 * 对象写法
 */
const model = computed({
  get() {
    return new Proxy(props.modelValue, {
      get(target, key) {
        return Reflect.get(target, key)
      },
      set(target, key, value) {
        emit('update:modelValue', {
          ...target,
          [key]: value
        })
        return true
      }
    })
  },
  set(val) {
    emit('update:modelValue', val)
  }
})


const changedRoom = ref([])

// Cascader 级联选择器 Child options expand when hovered
const CascaderProps = {
  expandTrigger: 'hover'
}

const roomsTree = ref([])


onMounted(async () => {
  try {
    const response = await axios.get('http://localhost:9000/room/getAllRooms'); // 确保使用正确的 URL
    roomsTree.value = JSON.parse(JSON.stringify(response.data || []))
    console.log(1)
  } catch (error) {
    console.error('获取所有房间信息失败:', error);
  }
})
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