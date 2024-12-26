<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="客户姓名" prop="name">
        <el-input
          v-model="queryParams.name"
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
        <el-button type="primary" @click="handleQuery">搜索</el-button>
        <el-button  @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['system:record:edit']"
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
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
 
    <el-table v-loading="loading" :data="recordList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="客户姓名" align="center" prop="name" />
      <el-table-column label="退住状态" align="center" prop="withdrawalType">
        <template #default="scope">
          <!-- 0 正常退住，1 死亡退住，2 保留床位 -->
          <span>
            {{ 
            scope.row.withdrawalType===0?'正常退住':
            scope.row.withdrawalType===1?'死亡退住' : '保留床位'
            }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="原因" align="center" prop="reason" />
      <el-table-column label="退住时间" align="center" prop="withdrawalTime" width="180">
        <template #default="scope">
          <span>{{ formatDate(scope.row.withdrawalTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="审批状态" align="center" prop="approvalStatus" >
        <template #default="scope">
          <!-- 0 未审批，1 已批准，2 已拒绝 -->
          <span>{{ scope.row.approvalStatus}}</span>
        </template>
        <!-- <template #default="scope">
          <span>{{ scope.row.approvalStatus===0?'未通过':'通过' }}</span>
        </template> -->
      </el-table-column>
      <el-table-column label="操作" align="center">
        <template #default="scope">
          <el-button type="text" @click="handleView(scope.row)">查看</el-button>
          <el-button type="text" @click="handleAdd(scope.row)" :disabled="scope.row.approvalStatus!==null">添加申请</el-button>
        </template>
      </el-table-column>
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
        <el-form-item label="客户姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入客户姓名" :disabled="!isEdit" />
        </el-form-item>
        <el-form-item label="客户身份证号" prop="idNumber">
          <el-input v-model="form.idNumber" placeholder="请输入客户身份证号" :disabled="!isEdit" />
        </el-form-item>
        <el-form-item label="退住状态" prop="withdrawalType">
          <el-select v-model="form.withdrawalType" placeholder="请选择退住状态" :disabled="!isEdit">
            <el-option label="正常退住" value="0" />
            <el-option label="死亡退住" value="1" />
            <el-option label="保留床位" value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="原因" prop="reason">
          <el-input v-model="form.reason" placeholder="请输入原因" :disabled="!isEdit" />
        </el-form-item>
        <el-form-item label="退住时间" prop="withdrawalTime">
          <el-date-picker clearable
            v-model="form.withdrawalTime"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择退住时间"
            :disabled="!isEdit">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="审批状态" prop="approvalStatus" v-if="isshow">
          <el-select v-model="form.approvalStatus" placeholder="请选择审批状态" :disabled="!isEdit">
            <el-option label="未通过" value="0" />
            <el-option label="通过" value="1" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm" >确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
 
<script setup name="Record">
import axios from 'axios';
import { ref, reactive, toRefs, getCurrentInstance } from 'vue'
import { ElMessage,ElMessageBox  } from 'element-plus';

const { proxy } = getCurrentInstance();

const recordList = ref([
  { id: 1, clientname: 101, withdrawalType: "已退住", reason: "个人原因", withdrawalTime: "2022-01-01", approvalStatus: "已批准" },
  { id: 2, clientname: 102, withdrawalType: "已退住", reason: "健康原因", withdrawalTime: "2022-02-01", approvalStatus: "已批准" },
  { id: 3, clientname: 103, withdrawalType: "已退住", reason: "家庭原因", withdrawalTime: "2022-03-01", approvalStatus: "已批准" },
  { id: 4, clientname: 104, withdrawalType: "已退住", reason: "其他原因", withdrawalTime: "2022-04-01", approvalStatus: null },
]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(4); // 根据实际数据量调整
const title = ref("");
const isEdit = ref(false); // 是否为编辑模式
const isshow = ref(true);

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    id: null,
    clientId: null,
    name: null,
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
    // 获取数据
    axios.post("http://localhost:9000/recode/getall",queryParams.value)
      .then(res => {
        recordList.value = res.data.data
      })
    total.value = recordList.value.length; // 根据实际数据量调整
    loading.value = false;
  }, 1000);
}

// 取消按钮
function cancel() {
  open.value = false;
  reset();
  isEdit.value = false; // 重置编辑模式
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

/** 添加申请按钮操作 */
function handleAdd(row) {
  reset();
  isshow.value = false;
  open.value = true;
  title.value = "添加退住登记";
  isEdit.value = true; // 设置为编辑模式
  // 设置默认审批状态为已申请
  form.value.approvalStatus = "已申请";
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset();
  isshow.value = false;
  const _id = row.id || ids.value;
  // 模拟获取数据
  form.value = recordList.value[_id];
  open.value = true;
  title.value = "修改退住登记";
  isEdit.value = true; // 设置为编辑模式
}

/** 提交按钮 */
function submitForm() {
  if (proxy && proxy.$refs && proxy.$refs["recordRef"]) {
    proxy.$refs["recordRef"].validate(valid => {
      if (valid) {
        if (form.value.id != null) {
          form.value.withdrawalTime = formatDate(form.value.withdrawalTime)
          axios.post("http://localhost:9000/recode/update",form.value)
          ElMessage.success("修改成功")
          open.value = false;
          getList();
        } else {
          console.log(form.value)
          axios.post("http://localhost:9000/recode/insertRecord",form.value)
          .then(res => {
            if (res.data.code === 0) {
              ElMessage.error(res.data.msg)
            }else{
              ElMessage.success("新增成功")
            }
          })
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
  if (_ids.length > 0) {
    ElMessageBox.confirm(
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    ).then(() => {
      const ids = Array.isArray(_ids) ? _ids.join(",") : _ids;
      axios.delete("http://localhost:9000/recode/deleteRecord",{
        params:{ids: ids}
      })
        .then(() => {
          ElMessage.success("删除成功");
          getList();
        });
    }).catch(() => {});
  }
}



/** 查看按钮操作 */
function handleView(row) {
  isshow.value = true;
  open.value = true;
  title.value = "查看退住登记";
  form.value = row;
  // 回显数据
  form.value.withdrawalTime = formatDate(form.value.withdrawalTime);
  isEdit.value = false; // 设置为非编辑模式
}

getList();
</script>