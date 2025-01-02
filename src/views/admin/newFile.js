import axios from 'axios';
import { ElMessage, ElMessageBox } from 'element-plus';

export default (await import('vue')).defineComponent({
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
formatDate(date) {
if (typeof date === 'string') {
date = new Date(date.replace('Z', '+00:00')); // 处理ISO 8601格式的日期字符串
}
const d = new Date(date);
const year = d.getFullYear();
const month = String(d.getMonth() + 1).padStart(2, '0');
const day = String(d.getDate()).padStart(2, '0');
return `${year}-${month}-${day}`;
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
});
