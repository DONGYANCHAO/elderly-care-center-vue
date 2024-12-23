<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="客户姓名" prop="clientId">
        <el-input
          v-model="queryParams.clientId"
          placeholder="请输入客户姓名"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="原因" prop="reason">
        <el-input
          v-model="queryParams.reason"
          placeholder="请输入原因"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          @click="handleAdd"
          v-hasPermi="['system:record:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['system:record:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['system:record:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['system:record:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="recordList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="客户姓名" align="center" prop="clientname" />
      <el-table-column label="退住状态" align="center" prop="withdrawalType" />
      <el-table-column label="原因" align="center" prop="reason" />
      <el-table-column label="退住时间" align="center" prop="withdrawalTime" width="180">
        <template #default="scope">
          <span>{{ formatDate(scope.row.withdrawalTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="审批状态" align="center" prop="approvalStatus" />
    </el-table>
    
    <pagination
      v-show="total>0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改退住登记对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="recordRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="客户ID" prop="clientId">
          <el-input v-model="form.clientId" placeholder="请输入客户ID" />
        </el-form-item>
        <el-form-item label="原因" prop="reason">
          <el-input v-model="form.reason" placeholder="请输入原因" />
        </el-form-item>
        <el-form-item label="退住时间" prop="withdrawalTime">
          <el-date-picker clearable
            v-model="form.withdrawalTime"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择退住时间">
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

<script setup name="Record">
import { ref, reactive, toRefs, getCurrentInstance } from 'vue'

const { proxy } = getCurrentInstance();

const recordList = ref([
  { id: 1, clientname: 101, withdrawalType: "已退住", reason: "个人原因", withdrawalTime: "2022-01-01", approvalStatus: "已批准" },
  { id: 2, clientname: 102, withdrawalType: "已退住", reason: "健康原因", withdrawalTime: "2022-02-01", approvalStatus: "已批准" },
  { id: 3, clientname: 103, withdrawalType: "已退住", reason: "家庭原因", withdrawalTime: "2022-03-01", approvalStatus: "已批准" },
  { id: 4, clientname: 104, withdrawalType: "已退住", reason: "其他原因", withdrawalTime: "2022-04-01", approvalStatus: "已批准" },
]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(4); // 根据实际数据量调整
const title = ref("");

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    id: null,
    clientId: null,
    reason: null,
    approvalStatus: null,
  },
  rules: {
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 日期格式化函数 */
function formatDate(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** 查询退住登记列表 */
function getList() {
  loading.value = true;
  // 模拟API调用
  setTimeout(() => {
    recordList.value = [
      { id: 1, clientname: 101, withdrawalType: "已退住", reason: "个人原因", withdrawalTime: "2022-01-01", approvalStatus: "已批准" },
      { id: 2, clientname: 102, withdrawalType: "已退住", reason: "健康原因", withdrawalTime: "2022-02-01", approvalStatus: "已批准" },
      { id: 3, clientname: 103, withdrawalType: "已退住", reason: "家庭原因", withdrawalTime: "2022-03-01", approvalStatus: "已批准" },
      { id: 4, clientname: 104, withdrawalType: "已退住", reason: "其他原因", withdrawalTime: "2022-04-01", approvalStatus: "已批准" },
    ];
    total.value = 4; // 根据实际数据量调整
    loading.value = false;
  }, 1000);
}

// 取消按钮
function cancel() {
  open.value = false;
  reset();
}

// 表单重置
function reset() {
  form.value = {
    id: null,
    clientId: null,
    withdrawalType: null,
    reason: null,
    withdrawalTime: null,
    approvalStatus: null,
    delmark: null
  };
  if (proxy && proxy.resetForm) {
    proxy.resetForm("recordRef");
  }
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
function resetQuery() {
  if (proxy && proxy.resetForm) {
    proxy.resetForm("queryRef");
  }
  handleQuery();
}

// 多选框选中数据
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
function handleAdd() {
  reset();
  open.value = true;
  title.value = "添加退住登记";
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset();
  const _id = row.id || ids.value;
  // 模拟获取数据
  form.value = {};
  open.value = true;
  title.value = "修改退住登记";
}

/** 提交按钮 */
function submitForm() {
  if (proxy && proxy.$refs && proxy.$refs["recordRef"]) {
    proxy.$refs["recordRef"].validate(valid => {
      if (valid) {
        if (form.value.id != null) {
          proxy.$modal.msgSuccess("修改成功");
          open.value = false;
          getList();
        } else {
          proxy.$modal.msgSuccess("新增成功");
          open.value = false;
          getList();
        }
      }
    });
  }
}

/** 删除按钮操作 */
function handleDelete(row) {
  const _ids = row.id || ids.value;
  if (proxy && proxy.$modal) {
    proxy.$modal.confirm('是否确认删除退住登记编号为"' + _ids + '"的数据项？').then(() => {
      getList();
      proxy.$modal.msgSuccess("删除成功");
    }).catch(() => {});
  }
}

/** 导出按钮操作 */
function handleExport() {
  if (proxy && proxy.download) {
    proxy.download('system/record/export', {
      ...queryParams.value
    }, `record_${new Date().getTime()}.xlsx`);
  }
}

getList();
</script>
