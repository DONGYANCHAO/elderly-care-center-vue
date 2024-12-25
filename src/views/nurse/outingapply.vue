<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" label-width="68px">
      <!-- <el-form-item label="Id" prop="id">
        <el-input
          v-model="queryParams.id"
          placeholder="请输入Id"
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
      </el-form-item> -->
      <el-form-item label="客户姓名" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入客户姓名"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label-width="150px" label="客户身份证号" prop="idNumber">
        <el-input
          v-model="queryParams.idNumber"
          placeholder="请输入客户姓名"
          clearable
          @keyup.enter="handleQuery"
          
        />
      </el-form-item>
      <el-form-item >
        <el-button style="display: flex; justify-content: center;" type="primary" @click="handleQuery">搜索</el-button>
        <el-button style="display: flex; justify-content: center;" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          @click="handleAdd"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          :disabled="single"
          @click="handleUpdate"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          :disabled="multiple"
          @click="handleDelete"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          @click="handleExport"
        >导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="recordList"   @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center"  @selection-change="handleRowClick"/>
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
      <el-table-column label="审批状态" align="center" prop="approvalStatus" >
        <template #default="scope">
          <span>{{ scope.row.approvalStatus === 1 ? '通过' : '不通过' }}</span>
        </template>
      </el-table-column>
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
    <el-dialog v-model="open " :title="title" width="500px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="客户姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入客户姓名" />
        </el-form-item>
        <el-form-item label="客户身份证号" prop="idNumber">
          <el-input v-model="form.idNumber" placeholder="请输入客户身份证号" />
        </el-form-item>
        <el-form-item label="原因" prop="reason">
          <el-input v-model="form.reason" placeholder="请输入原因" />
        </el-form-item>
        <el-form-item label="外出时间" prop="outingTime">
          <el-date-picker clearable
            v-model="form.outingTime"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择外出时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="返回时间" prop="expectedReturnTime">
          <el-date-picker clearable
            v-model="form.expectedReturnTime"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择返回时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="实际返回时间" prop="actualReturnTime">
          <el-date-picker clearable
            v-model="form.actualReturnTime"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择返回时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="状态" prop="approvalStatus">
          <el-select 
            v-model="form.approvalStatus"
            style="width: 150px;"
            placeholder="请选择"
            clearable
            >
            <el-option label="通过" value="1"/>
            <el-option label="不通过" value="0"/>
          </el-select>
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
import { ref, reactive, onMounted, h } from 'vue'
import axios from 'axios';
import {ElMessage,ElMessageBox} from 'element-plus';

const loading = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const showSearch = ref(true)
const total = ref(0)
const recordList = ref([
{ name: '张三', reason: '探亲', outingTime: '2023-10-01', expectedReturnTime: '2023-10-10', actualReturnTime: '2023-10-09', approvalStatus: 1, approvalTime: '2023-09-30', approvalPerson: '李四' },
  { name: '李四', reason: '旅游', outingTime: '2023-10-05', expectedReturnTime: '2023-10-15', actualReturnTime: '2023-10-14', approvalStatus: 1, approvalTime: '2023-10-01', approvalPerson: '王五' },
  { name: '王五', reason: '出差', outingTime: '2023-10-03', expectedReturnTime: '2023-10-12', actualReturnTime: '2023-10-11', approvalStatus: 0, approvalTime: '2023-10-02', approvalPerson: '赵六' }

])
const title = ref('')
const open = ref(false)
const daterangeActualReturnTime = ref([])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  id: null,
  idNumber: null,
  name: null,
  clientId: null,
  actualReturnTime: null,
  params: {}
})

const form = reactive({
  id: null,
  name: null,
  idNumber: null,
  clientId: null,
  reason: null,
  outingTime: null,
  expectedReturnTime: null,
  actualReturnTime: null,
  approvalTime: null,
  approvalStatus: null,
  approvalPerson: null,
  delmark: null
})

const rules = {
  clientId: [
    { required: true, message: "客户姓名不能为空", trigger: "blur" }
  ],
  reason: [
    { required: true, message: "外出原因不能为空", trigger: "blur" }
  ],
  outingTime: [
    { required: true, message: "外出时间不能为空", trigger: "blur" }
  ],
  expectedReturnTime: [
    { required: true, message: "预计返回时间不能为空", trigger: "blur" }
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
    axios.post("http://localhost:9000/admin/outingRecordSearch",{
      name: queryParams.name,
      idNumber: queryParams.idNumber
    })
      .then(res => {
        recordList.value = res.data.data
      })
    total.value = recordList.value.length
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
    name: null,
    idNumber: null,
    clientId: null,
    reason: null,
    outingTime: null,
    expectedReturnTime: null,
    actualReturnTime: null,
    approvalTime: null,
    approvalStatus: null,
    approvalPerson: null,
    delmark: null
  })
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNum = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  daterangeActualReturnTime.value = []
  handleQuery()
}

// 多选框选中数据
const handleSelectionChange = (selection) => {
  ids.value = selection.map(item => item.id)
  single.value = selection.length !== 1
  multiple.value = !selection.length
  if (selection.length === 1) {
    handleRowClick(selection[0])
  } else {
    selectedRow.value = null
  }
}

/** 新增按钮操作 */
const handleAdd = () => {
  reset()
  open.value = true
  title.value = "添加外出登记"
}

const selectedRow = ref(null);

const handleRowClick = (row) => {
  selectedRow.value = row;
};

/** 修改按钮操作 */
const handleUpdate = () => {
  const row = selectedRow.value;
  Object.assign(form, row);
  open.value = true;
  title.value = "修改外出登记";
}

/** 提交按钮 */
const formRef = ref(null)
const submitForm = () => {
  formRef.value.validate(valid => {
    if (!valid) {
      ElMessage.error(form.id ? "修改失败" : "新增失败")
      open.value = true
      return
    }
     // 格式化日期字段
     const formattedForm = {
      ...form,
      outingTime: form.outingTime ? formatDate(form.outingTime) : null,
      expectedReturnTime: form.expectedReturnTime ? formatDate(form.expectedReturnTime) : null,
      actualReturnTime: form.actualReturnTime ? formatDate(form.actualReturnTime) : null,
      approvalTime: form.approvalTime ? formatDate(form.approvalTime) : null
    };
    if (!form.id){
      // 新增
      open.value = false
      axios.post("http://localhost:9000/admin/outingRecordAdd",formattedForm)
        .then(res => {
          if (res.data.code === 0) {
            ElMessage.error(res.data.msg)
          }else{
            ElMessage.success(form.id ? "修改成功" : "新增成功")

          }
        })
    } else {
      // 修改
      axios.post("http://localhost:9000/admin/outingRecordUpdate",formattedForm)
        .then(res => {
            if (res.data.code === 0) {
              ElMessage.error(res.data.msg)
            } else {
              ElMessage.success("修改成功")
              open.value = false
            }
          })
          .catch(() => {
            ElMessage.error("修改失败")
          })
    }
    getList()
  })
}

/** 删除按钮操作 */
const handleDelete = (row) => {
  const deleteIds = row.id || ids.value
  const deleteIdss = ids.value.join(',');
  ElMessageBox.confirm('是否确认删除外出登记编号为"' + deleteIds + '"的数据项？')
    .then(() => {
      axios.delete("http://localhost:9000/admin/outingRecordDelete",{
        params:{ids: deleteIdss}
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
