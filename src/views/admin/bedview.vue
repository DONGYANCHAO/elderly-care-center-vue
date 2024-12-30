<template>
  <el-card shadow="never" class="bedMap">
    <!--  床位管理总览  -->
    <el-row :gutter="10" style="height: auto; line-height: 20px">
      <el-col :xl="4" :md="1" :sm="4" :xs="4">楼层:</el-col>
      <el-col :xl="4" :md="3" :sm="20" :xs="20">
        <el-select
          v-model="roomFloor"
          placeholder="Select"
          size="small"
          style="width: 240px"
          @change="getAllRoomsByFloor"
        >
          <el-option
            v-for="item in ['一楼', '二楼']"
            :key="item"
            :label="item"
            :value="item"
          />
        </el-select>
      </el-col>
      <el-col :xl="4" :md="2" :sm="12" :xs="12" class="hidden-xs-only hidden-sm-only"></el-col>
      <el-col :xl="4" :md="2" :sm="12" :xs="12">
        <img style="height: 13px" src="@/assets/bed/all.png" alt="总床数" />
        总床数:{{ roomVO.all }}
      </el-col>
      <el-col :xl="4" :md="2" :sm="12" :xs="12">
        <img style="height: 13px" src="@/assets/bed/kx.png" alt="空闲床" />
        有人:{{ roomVO.kx }}
      </el-col>
      <el-col :xl="4" :md="2" :sm="12" :xs="12">
        <img style="height: 13px" src="@/assets/bed/yr.png" alt="有人" />
        空闲:{{ roomVO.yr }}
      </el-col>
      <el-col :xl="4" :md="2" :sm="12" :xs="12">
        <img style="height: 13px" src="@/assets/bed/wc.png" alt="外出" />
        外出:{{ roomVO.wc }}
      </el-col>
    </el-row>
    <!--    床位示意图     -->
    <el-row>
      <el-col>
        <div class="map" style="margin-top: 10px">
          <table border="1px" cellspacing="20px" style="border-collapse: collapse; width: 1200px">
            <tbody>
              <tr class="cwsyt_thead">
                <td
                  v-for="(item, index) in roomVO.rooms"
                  :key="item.roomNo"
                  v-show="index < 1"
                >
                  {{ item.roomNo }}
                </td>
                <td class="room_id" rowspan="2" style="background-color: #AEEEEE">电梯厅</td>
                <td class="room_id" rowspan="2" colspan="2" style="background-color: #9AC0CD">洗衣房</td>
                <td class="room_id" rowspan="2" colspan="2" style="background-color: #4EEE94">活动中心</td>
                <td
                  v-for="(item, index) in roomVO.rooms"
                  :key="item.roomNo"
                  v-show="index > 0 && index < 4"
                >
                  {{ item.roomNo }}
                </td>
                <td class="room_id" rowspan="2" style="background-color: #CDAA7D">走道</td>
                <td
                  v-for="(item, index) in roomVO.rooms"
                  :key="item.roomNo"
                  v-show="index >= 4 && index < 6"
                >
                  {{ item.roomNo }}
                </td>
              </tr>
              <tr class="cwsyt_tbody">
                <td
                  v-for="(item, index) in roomVO.rooms"
                  :key="item.roomNo"
                  v-show="index < 6"
                >
                  <a href="javascript:void(0)" v-for="bedItem in item.beds" :key="bedItem.bedNo">
                    <div>
                      <img v-if="bedItem.status == 1" src="@/assets/bed/kx.png" />
                      <img v-if="bedItem.status == 2" src="@/assets/bed/yr.png" />
                      <img v-if="bedItem.status == 3" src="@/assets/bed/wc.png" />
                    </div>
                    {{ bedItem.bedNo }}
                  </a>
                </td>
              </tr>
              <tr></tr>
              <tr class="cwsyt_thead">
                <td
                  v-for="(item, index) in roomVO.rooms"
                  :key="item.roomNo"
                  v-show="index >= 6"
                >
                  {{ item.roomNo }}
                </td>
              </tr>
              <tr class="cwsyt_tbody">
                <td
                  v-for="(item, index) in roomVO.rooms"
                  :key="item.roomNo"
                  v-show="index >= 6"
                >
                  <a href="javascript:void(0)" v-for="bedItem in item.beds" :key="bedItem.bedNo" style="text-decoration: none">
                    <div>
                      <img v-if="bedItem.status == 1" src="@/assets/bed/kx.png" />
                      <img v-if="bedItem.status == 2" src="@/assets/bed/yr.png" />
                      <img v-if="bedItem.status == 3" src="@/assets/bed/wc.png" />
                    </div>
                    {{ bedItem.bedNo }}
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </el-col>
    </el-row>
  </el-card>
</template>

<script>
import axios from 'axios';
import { ElMessage } from 'element-plus';
import router from '@/router';

export default {
  name: 'BedMap',
  data() {
    return {
      roomVO: {},
      roomFloor: '一楼'
    };
  },
  mounted() {
    this.getAllRoomsByFloor();
  },
  activated() {
    this.getAllRoomsByFloor();
  },
  methods: {
    async getAllRoomsByFloor() {
      try {
        const response = await axios.get(`${process.env.VUE_APP_BASE_API}/rooms`, {
          params: {
            floor: this.roomFloor
          }
        });
        if (response.data.code === 200) {
          this.roomVO = response.data.data;
        } else if (response.data.code === 0) {
          router.push('/login');
        }
      } catch (error) {
        console.log('error', error);
        let msg = '';
        const status = error.response ? error.response.status : null;
        switch (status) {
          case 401:
            msg = 'token过期';
            break;
          case 403:
            msg = '无权访问';
            break;
          case 404:
            msg = '请求地址错误';
            break;
          case 500:
            msg = '服务器出现问题';
            break;
          default:
            msg = '无网络';
        }
        ElMessage.error(msg); // 显示错误信息
      }
    }
  }
};
</script>

<style lang="css" scoped>
.bedMap {
  font-size: 14px;
  height: 600px;
}

.map {
  margin-top: 3px;
}

.map .cwsyt_thead {
  background-color: #0168b7;
  color: white;
  text-align: center;
}

.map .cwsyt_tbody {
  height: 140px;
  text-align: center;
}

.map .cwsyt_tbody div {
  width: 50px;
  margin-top: 5px;
}

.map .cwsyt_tbody div > img {
  width: 100%;
  height: 100%;
  margin-left: 35%;
}

.map table > tbody > tr > td {
  border: 1px solid #ddd;
}

a {
  color: #333;
}
</style>