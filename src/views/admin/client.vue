<template>
  <div class="app-container">
    <!-- 搜索表单 -->
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="姓名" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入姓名" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="身份证号" prop="idNumber">
        <el-input v-model="queryParams.idNumber" placeholder="请输入身份证号" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">搜索</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 操作按钮 -->
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain @click="handleAdd" v-hasPermi="['system:client:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain :disabled="single" @click="handleUpdate" v-hasPermi="['system:client:edit']">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain :disabled="multiple" @click="handleDelete" v-hasPermi="['system:client:remove']">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain @click="handleExport" v-hasPermi="['system:client:export']">导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <!-- 数据表格 -->
    <el-table v-loading="loading" :data="paginatedList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="姓名" align="center" prop="name" width="80" />
      <el-table-column label="年龄" align="center" prop="age" width="60" />
      <el-table-column label="性别" align="center" prop="gender" width="60">
        <template #default="scope">
          <span>{{ scope.row.gender == 0 ? '女' : '男' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="身份证号" align="center" prop="idNumber" />
      <el-table-column label="联系电话" align="center" prop="phone" />
      <el-table-column label="入住时间" align="center" prop="startTime" width="120">
        <template v-slot="scope">
          <span>{{ formatDate(scope.row.startTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="到期时间" align="center" prop="endTime" width="120">
        <template v-slot="scope">
          <span>{{ formatDate(scope.row.endTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="楼栋号" align="center" prop="buildingId" width="70" />
      <el-table-column label="房间号" align="center" prop="roomId" width="70" />
      <el-table-column label="床位号" align="center" prop="bedId" width="70" />
      <el-table-column label="老人状态" align="center" prop="careType" width="80" />
    </el-table>

    <!-- 分页器 -->
    <el-pagination
      v-show="total > 0"
      :total="total"
      v-model:current-page="queryParams.pageNum"
      v-model:page-size="queryParams.pageSize"
      :page-sizes="[10, 20, 50]"
      layout="total, sizes, prev, pager, next, jumper"
      @current-change="handlePageChange"
      @size-change="handleSizeChange"
    />

    <!-- 新增/修改对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="年龄" prop="age">
          <el-input v-model="form.age" placeholder="请输入年龄" />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-select v-model="form.gender" placeholder="请选择性别">
            <el-option v-for="dict in sexOptions" :key="dict.value" :label="dict.label" :value="parseInt(dict.value)"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="身份证号" prop="idNumber">
          <el-input v-model="form.idNumber" placeholder="请输入身份证号" />
        </el-form-item>
        <el-form-item label="应急联系电话" prop="familyContact">
          <el-input v-model="form.familyContact" placeholder="请输入应急联系电话" />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="入住时间" prop="startTime">
          <el-date-picker clearable v-model="form.startTime" type="date" value-format="YYYY-MM-DD" placeholder="请选择入住时间"></el-date-picker>
        </el-form-item>
        <el-form-item label="到期时间" prop="endTime">
          <el-date-picker clearable v-model="form.endTime" type="date" value-format="YYYY-MM-DD" placeholder="请选择到期时间"></el-date-picker>
        </el-form-item>
        <el-form-item label="楼栋号" prop="buildingId">
          <el-input v-model="form.buildingId" placeholder="请输入楼栋号" />
        </el-form-item>
        <el-form-item label="房间号" prop="roomId">
          <el-input v-model="form.roomId" placeholder="请输入房间号" />
        </el-form-item>
        <el-form-item label="床位号" prop="bedId">
          <el-input v-model="form.bedId" placeholder="请输入床位号" />
        </el-form-item>
      </el-form>
      <div class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import axios from 'axios';
import { ElMessage, ElMessageBox } from 'element-plus';

export default {
  name: "Client",
  data() {
    return {
      loading: true,
      ids: [],
      single: true,
      multiple: true,
      showSearch: true,
      total: 0,
      clientList: [], // 存储所有数据
      title: "",
      open: false,
      paginatedList: [], // 存储当前页数据
      sexOptions: [
        { value: "0", label: "女" },
        { value: "1", label: "男" }
      ],
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        name: null,
        idNumber: null,
      },
      form: {},
      rules: {
        name: [{ required: true, message: "姓名不能为空", trigger: "blur" }],
        age: [{ required: true, message: "年龄不能为空", trigger: "blur" }],
        gender: [{ required: true, message: "性别不能为空", trigger: "change" }],
        idNumber: [{ required: true, message: "身份证号不能为空", trigger: "blur" }],
        familyContact: [{ required: true, message: "应急联系电话不能为空", trigger: "blur" }],
        phone: [{ required: true, message: "联系电话不能为空", trigger: "blur" }],
        startTime: [{ required: true, message: "入住时间不能为空", trigger: "blur" }],
        endTime: [{ required: true, message: "到期时间不能为空", trigger: "blur" }],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    formatDate(date) {
      if (!date) return '';
      const d = new Date(date);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    },
    getList() {
      this.loading = true;
      axios.get("http://localhost:9000/admin/find")
        .then(res => {
          this.clientList = res.data.data; // 假设存在 data 数组
          this.total = this.clientList.length; // 总记录数为所有数据的长度
          this.handlePagination(); // 初始化分页数据
        })
        .catch(error => {
          console.error("获取数据失败", error);
        })
        .finally(() => {
          this.loading = false;
        });
    },
    handlePagination() {
      const start = (this.queryParams.pageNum - 1) * this.queryParams.pageSize;
      const end = start + this.queryParams.pageSize;
      this.paginatedList = this.clientList.slice(start, end); // 截取当前页数据
    },
    handleQuery() {
      this.queryParams.pageNum = 1; // 重置为第一页
      this.handlePagination(); // 重新计算分页数据
    },
    resetQuery() {
      this.queryParams = {
        pageNum: 1,
        pageSize: 10,
        name: null,
        idNumber: null,
      };
      this.handlePagination(); // 重新计算分页数据
    },
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id);
      this.single = selection.length !== 1;
      this.multiple = !selection.length;
    },
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加入住登记";
    },
    cancel() {
      this.open = false;
      this.reset();
    },
    reset() {
      this.form = {
        name: "",
        age: "",
        gender: "",
        idNumber: "",
        familyContact: "",
        phone: "",
        startTime: "",
        endTime: "",
        buildingId: "",
        roomId: "",
        bedId: "",
        careType: ""
      };
    },
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            axios.put("http://localhost:9000/admin/update", this.form)
              .then(() => {
                ElMessage.success("修改成功");
                this.getList();
                this.cancel();
              });
          } else {
            axios.post("http://localhost:9000/admin/add", this.form)
              .then(() => {
                ElMessage.success("新增成功");
                this.getList();
                this.cancel();
              });
          }
        }
      });
    },
    
    handleDelete(row) {
      const ids = row.id || this.ids;
      ElMessageBox.confirm('是否确认删除入住登记编号为"' + ids + '"的数据项？').then(() => {
        axios.delete("http://localhost:9000/admin/delete", {
          params: {
            ids: ids.join(",")
          }
        })
          .then(() => {
            ElMessage.success("删除成功");
            this.getList();
          });
      }).catch(() => { });
    },
    handleExport() {
      // 导出逻辑
    },
      /** 修改按钮操作 */
      formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },
  handleUpdate(row) {
    console.log(this.clientList);
    this.reset();
    let id;
    if (row && row.id) {
      id = row.id;
    } else if (this.ids.length === 1) {
      id = this.ids[0];
    } else {
      this.$modal.msgError("请选择一条要修改的数据！");
      return;
    }

    // 模拟API请求
    setTimeout(() => {
      const clientToUpdate = this.clientList.find(client => client.id === id);
      if (clientToUpdate) {
        // 深拷贝找到的要修改的数据到表单，避免直接引用导致意外修改原数据
        this.form = JSON.parse(JSON.stringify(clientToUpdate));
        // 确保日期格式正确
        this.form.startTime = this.formatDate(this.form.startTime);
        this.form.endTime = this.formatDate(this.form.endTime);
        this.open = true;
        this.title = "修改入住登记"; // Set title for updating
      } else {
        this.$modal.msgError("未找到对应要修改的数据，请刷新页面后重试！");
      }
    }, 500);
  },
    handlePageChange(pageNum) {
      this.queryParams.pageNum = pageNum;
      this.handlePagination(); // 重新计算分页数据
    },
    handleSizeChange(pageSize) {
      this.queryParams.pageSize = pageSize;
      this.queryParams.pageNum = 1; // 重置为第一页
      this.handlePagination(); // 重新计算分页数据
    }
  }
};
</script>

<style scoped>
.app-container {
  padding: 20px;
}
.mb8 {
  margin-bottom: 8px;
}
.dialog-footer {
  display: flex;
  justify-content: flex-end;
}
</style>