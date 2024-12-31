<template>
  <!-- 床位互换 -->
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
</template>

<script setup>
import { ElInput } from 'element-plus'
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'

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

const newList = computed({
  get() {
    return new Proxy(props.value, {
      get(target, key) {
        return Reflect.get(target, key)
      },
      set(target, key, value) {
        emit('update:value', {
          ...target,
          [key]: value
        })
        return true
      }
    })
  },
  set(val) {
    emit('update:value', val)
  }
})

const changedRoom = ref([])

// Cascader 级联选择器 Child options expand when hovered
const CascaderProps = {
  expandTrigger: 'hover'
}

const roomsTree = ref([])

const SexKV = [
  { label: '男', value: 1 },
  { label: '女', value: 0 }
]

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

<style scoped lang="css">
</style>