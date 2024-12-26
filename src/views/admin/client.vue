<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm"  :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="姓名" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入姓名"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>

      <el-form-item label="身份证号" prop="idNumber">
        <el-input
          v-model="queryParams.idNumber"
          placeholder="请输入身份证号"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">搜索</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          @click="handleAdd"
          v-hasPermi="['system:client:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['system:client:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['system:client:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          @click="handleExport"
          v-hasPermi="['system:client:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="clientList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="姓名" align="center" prop="name" width="80" />
      <el-table-column label="年龄" align="center" prop="age" width="60" />
      <el-table-column label="性别" align="center" prop="gender" width="60">
        <template #default="scope">
          <span>{{ scope.row.gender == 0 ? '女' : '男' }}</span>
        </template>
        <!-- <template v-slot="scope">
          <dict-tag :options="sexOptions" :value="scope.row.gender"/>
        </template> -->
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
      <el-table-column label="楼栋号" align="center" prop="buildingId"  width="70"/>
      <el-table-column label="房间号" align="center" prop="roomId" width="70" />
      <el-table-column label="床位号" align="center" prop="bedId"  width="70"/>
      <el-table-column label="老人状态" align="center" prop="careType" width="80"/>
   
    </el-table>
    
    <pagination
      v-show="total>0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
      layout = "total, sizes, prev, pager, next, jumper"
    />

    <!-- 添加或修改入住登记对话框 -->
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
            <el-option
              v-for="dict in sexOptions"
              :key="dict.value"
              :label="dict.label"
              :value="parseInt(dict.value)"
            ></el-option>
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
          <el-date-picker clearable
            v-model="form.startTime"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择入住时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="到期时间" prop="endTime">
          <el-date-picker clearable
            v-model="form.endTime"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择到期时间">
          </el-date-picker>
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
import {ElMessage,ElMessageBox} from 'element-plus';

export default {
  name: "Client",
  data() {
    return {
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 入住登记表格数据
      clientList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 性别选项
      sexOptions: [
        {
          value: "0",
          label: "女"
        },
        {
          value: "1", 
          label: "男"
        }
      ],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 3,
        name: null,
        age: null,
        gender: null,
        idNumber: null,
        bloodType: null,
        familyContact: null,
        phone: null,
        startTime: null,
        endTime: null,
        buildingId: null,
        roomId: null,
        bedId: null,
        careType: null,
      },
      // 表单参数
      form: {},
      // 血型选项
      bloodTypeOptions: [
        {
          value: "A",
          label: "A"
        },
        {
          value: "B",
          label: "B"
        },
        {
          value: "AB",
          label: "AB"
        },
        {
          value: "O",
          label: "O"
        }
      ],
      // 表单校验
      rules: {
        name: [
          { required: true, message: "姓名不能为空", trigger: "blur" }
        ],
        age: [
          { required: true, message: "年龄不能为空", trigger: "blur" }
        ],
        gender: [
          { required: true, message: "性别不能为空", trigger: "change" }
        ],
        idNumber: [
          { required: true, message: "身份证号不能为空", trigger: "blur" }
        ],
        familyContact: [
          { required: true, message: "应急联系电话不能为空", trigger: "blur" }
        ],
        phone: [
          { required: true, message: "联系电话不能为空", trigger: "blur" }
        ],
        startTime: [
          { required: true, message: "入住时间不能为空", trigger: "blur" }
        ],
        endTime: [
          { required: true, message: "到期时间不能为空", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    // Check if $store is defined before accessing commit
    if (this.$store) {
      this.$store.commit('setPermi', ['system:client:add']);
    }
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
    /** 查询入住登记列表 */
    getList() {
      this.loading = true;
      // 模拟API请求
      setTimeout(() => {
        axios.get("http://localhost:9000/admin/find", {
          params:{
            name: this.queryParams.name,
            idNumber: this.queryParams.idNumber
          }
        })
        .then(res => {
          this.clientList = res.data.data;
        })
        this.total = this.clientList.length;
        this.loading = false;
      }, 1000);
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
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
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.reset(); // Reset the form data
      this.queryParams.name = null;
      this.queryParams.idNumber = null;
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple =!selection.length
    },
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加入住登记"; // Set title for adding
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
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
          this.open = true;
          this.title = "修改入住登记"; // Set title for updating
        } else {
          this.$modal.msgError("未找到对应要修改的数据，请刷新页面后重试！");
        }
      }, 500);
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          this.form.startTime = this.formatDate(this.form.startTime);
          this.form.endTime = this.formatDate(this.form.endTime);
          if (this.form.id!= null) {
            // 模拟API请求
            setTimeout(() => {
              const index = this.clientList.findIndex(client => client.id === this.form.id);
              if (index!== -1) {
                this.clientList.splice(index, 1, this.form);
                ElMessage.success("修改成功");
                this.open = false;
                console.log(this.form)
                axios.put("http://localhost:9000/admin/update",this.form)
                this.getList();
              }
            }, 500);
          } else {
            // 模拟API请求
            setTimeout(() => {
              this.form.id = this.clientList.length + 1;
              this.clientList.push(this.form);
              ElMessage.success("新增成功")
              this.open = false;
              axios.post("http://localhost:9000/admin/add",this.form)
              this.getList();
            }, 500);
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      ElMessageBox.confirm('是否确认删除入住登记编号为"' + ids + '"的数据项？').then(() => {
        // 模拟API请求
        setTimeout(() => {
          const _ids = Array.isArray(ids) ? ids : [ids];
          const idss = _ids.join(",");
          axios.delete("http://localhost:9000/admin/delete", {
            params: {
              ids: idss
            }
          })
          this.clientList = this.clientList.filter(client => client.id!== ids);
          this.getList();
          ElMessage.success("删除成功");
        }, 500);
      }).catch(() => {});
    },
    // 简单添加一个空函数模拟实现download方法（根据具体业务需求后续完善真实逻辑）
    download() {},
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/client/export', {
       ...this.queryParams
      }, `client_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>