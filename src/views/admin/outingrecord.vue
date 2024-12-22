<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="客户姓名" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入姓名"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="客户身份证号" prop="idNumber">
        <el-input
          v-model="queryParams.idNumber"
          placeholder="请输入客户身份证号"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="返回时间">
        <el-date-picker
          v-model="daterangeActualReturnTime"
          style="width: 240px"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item >
        <el-button style="display: flex; justify-content: center;" type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button style="display: flex; justify-content: center;" icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-edit"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
        >导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="recordList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="客户姓名" align="center" prop="name" width="80" />
      <el-table-column label="原因" align="center" prop="reason" />
      <el-table-column label="外出时间" align="center" prop="outingTime" width="130">
        <template #default="scope">
          <span>{{ formatDate(scope.row.outingTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="返回时间" align="center" prop="expectedReturnTime" width="130">
        <template #default="scope">
          <span>{{ formatDate(scope.row.expectedReturnTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="实际返回时间" align="center" prop="actualReturnTime" width="130">
        <template #default="scope">
          <span>{{ formatDate(scope.row.actualReturnTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="审批状态" align="center" prop="approvalStatus" />
      <el-table-column label="审批时间" align="center" prop="approvalTime" width="150">
        <template #default="scope">
          <span>{{ formatDate(scope.row.approvalTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="审批人" align="center" prop="approvalPerson"  />
    
    </el-table>
    
    <pagination
      v-show="total>0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改外出登记对话框 -->
    <el-dialog v-model="open" :title="title" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="客户ID" prop="clientId">
          <el-input v-model="form.clientId" placeholder="请输入客户ID" />
        </el-form-item>
        <el-form-item label="原因" prop="reason">
          <el-input v-model="form.reason" placeholder="请输入原因" />
        </el-form-item>
        <el-form-item label="外出时间" prop="outingTime">
          <el-date-picker clearable
            v-model="form.outingTime"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择外出时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="返回时间" prop="expectedReturnTime">
          <el-date-picker clearable
            v-model="form.expectedReturnTime"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择返回时间">
          </el-date-picker>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import axios from 'axios';
import { ElMessageBox } from 'element-plus';
import {ElMessage} from 'element-plus'

const loading = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const showSearch = ref(true)
const total = ref(0)
const recordList = ref([])
const title = ref('')
const open = ref(false)
const daterangeActualReturnTime = ref([])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  name: null,
  idNumber: null,
  id: null,
  clientId: null,
  actualReturnTime: null,
  params: {}
})

const form = reactive({
  id: null,
  clientId: null,
  reason: null,
  outingTime: null,
  expectedReturnTime: null,
  actualReturnTime: null,
  approvalStatus: null,
  approvalTime: null,
  approvalPerson: null,
  delmark: null
})

const rules = {
  clientId: [
    { required: true, message: "客户姓名不能为空", trigger: "blur" },
    { min: 1, max: 5, message: '客户姓名的长度为1-5位', trigger: 'blur' }
  ],
  reason: [
    { required: true, message: "外出原因不能为空", trigger: "blur" },
    { min: 1, max: 50, message: '外出原因的长度为1-50位', trigger: 'blur' }
  ],
  outingTime: [
    { required: true, message: "外出时间不能为空", trigger: "blur" },
    { type: 'date', message: '外出时间必须为日期格式', trigger: 'blur' }
  ],
  expectedReturnTime: [
    { required: true, message: "预计返回时间不能为空", trigger: "blur" },
    { type: 'date', message: '预计返回时间必须为日期格式', trigger: 'blur'}
  ]
}

onMounted(() => {
  getList()
})

const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** 查询外出登记列表 */
const getList = () => {
  loading.value = true
  if (daterangeActualReturnTime.value?.length) {
    queryParams.params["beginActualReturnTime"] = daterangeActualReturnTime.value[0]
    queryParams.params["endActualReturnTime"] = daterangeActualReturnTime.value[1]
  }
  // 模拟API调用
  setTimeout(() => {
    recordList.value = [
      { id: 1, clientId: "001", reason: "出差", outingTime: "2022-01-01", expectedReturnTime: "2022-01-03", actualReturnTime: "2022-01-02", approvalStatus: "已批准", approvalTime: "2022-01-01", approvalPerson: "管理员" },
      { id: 2, clientId: "002", reason: "探亲", outingTime: "2022-02-01", expectedReturnTime: "2022-02-03", actualReturnTime: "2022-02-02", approvalStatus: "已批准", approvalTime: "2022-02-01", approvalPerson: "管理员" },
      { id: 3, clientId: "003", reason: "出差", outingTime: "2022-03-01", expectedReturnTime: "2022-03-03", actualReturnTime: "2022-03-02", approvalStatus: "已批准", approvalTime: "2022-03-01", approvalPerson: "管理员" }
    ]
    total.value = 3
    loading.value = false
  }, 500)
}

// 取消按钮
const cancel = () => {
  open.value = false
  reset()
}

// 表单重置
const reset = () => {
  Object.assign(form, {
    id: null,
    clientId: null,
    reason: null,
    outingTime: null,
    expectedReturnTime: null,
    actualReturnTime: null,
    approvalStatus: null,
    approvalTime: null,
    approvalPerson: null,
    delmark: null
  })
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNum = 1
  axios.post("http://localhost:9000/admin/outingRecordSearch",{
    name: queryParams.name,
    idNumber: queryParams.idNumber,
    startDate: daterangeActualReturnTime.value[0],
    endDate: daterangeActualReturnTime.value[1]
  })
    .then(res => {
      recordList.value = res.data.data
    })
    .catch(err => {
      console.log(err)
    })
}

/** 重置按钮操作 */
const resetQuery = () => {
  daterangeActualReturnTime.value = []
  handleQuery()
}

// 多选框选中数据
const handleSelectionChange = (selection) => {
  ids.value = selection.map(item => item.id)
  single.value = selection.length!==1
  multiple.value = !selection.length
}

/** 新增按钮操作 */
const handleAdd = () => {
  reset()
  open.value = true
  title.value = "添加外出登记"
}

/** 修改按钮操作 */
const handleUpdate = (row) => {
  reset()
  const id = row.id || ids.value
  // 模拟获取数据
  Object.assign(form, row)
  open.value = true
  title.value = "修改外出登记"
}

/** 提交按钮 */
const submitForm = () => {
  ElMessage.success(form.id ? "修改成功" : "新增成功")
  open.value = false
  axios.post("http://localhost:9000/admin/outingRecordAdd",{
    // clientId: form.value.clientId,
    // reason: form.value.reason,
    // outingTime: form.value.outingTime,
    // expectedReturnTime: form.value.expectedReturnTime
  })
  console.log("form：",form)
  getList()
}

/** 删除按钮操作 */
const handleDelete = (row) => {
  const deleteIds = row.id || ids.value
  ElMessageBox.confirm('是否确认删除外出登记编号为"' + deleteIds + '"的数据项？')
    .then(() => {
      axios.post("http://localhost:9000/admin/outingRecordDelete",{
        ids: deleteIds
      })
      getList()
      ElMessage.success("删除成功")
    })
    .catch(() => {})
}

/** 导出按钮操作 */
const handleExport = () => {
  ElMessage.success('导出成功')
}
</script>
