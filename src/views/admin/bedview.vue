<template>
  <el-card shadow="never" class="bedMap">
    <!--  床位管理总览  -->
    <el-row :gutter="10" style="height: auto; line-height: 20px">
      <el-col :xl="4" :md="1" :sm="4" :xs="4">楼层:</el-col>
      <el-col :xl="4" :md="3" :sm="20" :xs="20">
        <el-select v-model="roomFloor" placeholder="Select" size="small" style="width: 240px"
          @change="getAllRoomsByFloor">
          <el-option v-for="item in ['一楼', '二楼']" :key="item" :label="item" :value="item" />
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
                <td v-for="(item, index) in roomVO.rooms" :key="item.roomNo" v-show="index < 1">
                  {{ item.roomNo }}
                </td>
                <td class="room_id" rowspan="2" style="background-color: #AEEEEE">电梯厅</td>
                <td class="room_id" rowspan="2" colspan="2" style="background-color: #9AC0CD">洗衣房</td>
                <td class="room_id" rowspan="2" colspan="2" style="background-color: #4EEE94">活动中心</td>
                <td v-for="(item, index) in roomVO.rooms" :key="item.roomNo" v-show="index > 0 && index < 4">
                  {{ item.roomNo }}
                </td>
                <td class="room_id" rowspan="2" style="background-color: #CDAA7D">走道</td>
                <td v-for="(item, index) in roomVO.rooms" :key="item.roomNo" v-show="index >= 4 && index < 6">
                  {{ item.roomNo }}
                </td>
              </tr>
              <tr class="cwsyt_tbody">
                <td v-for="(item, index) in roomVO.rooms" :key="item.roomNo" v-show="index < 6">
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
                <td v-for="(item, index) in roomVO.rooms" :key="item.roomNo" v-show="index >= 6">
                  {{ item.roomNo }}
                </td>
              </tr>
              <tr class="cwsyt_tbody">
                <td v-for="(item, index) in roomVO.rooms" :key="item.roomNo" v-show="index >= 6">
                  <a href="javascript:void(0)" v-for="bedItem in item.beds" :key="bedItem.bedNo"
                    style="text-decoration: none">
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
      roomFloor: '一楼',
      floorData: {
        '一楼': {
          all: 17,
          rooms: [
            {
              roomNo: '101',
              beds: [
                { bedNo: '101-1', status: 1 },
                { bedNo: '101-2', status: 2 },
                { bedNo: '101-3', status: 3 }
              ]
            },
            {
              roomNo: '102',
              beds: [
                { bedNo: '102-1', status: 1 },
                { bedNo: '102-2', status: 3 },
                { bedNo: '102-3', status: 2 }
              ]
            },
            {
              roomNo: '103',
              beds: [
                { bedNo: '103-1', status: 1 },
                { bedNo: '103-2', status: 2 },
                { bedNo: '103-3', status: 3 }
              ]
            },
            {
              roomNo: '104',
              beds: [
                { bedNo: '104-1', status: 2 },
                { bedNo: '104-2', status: 3 },
                { bedNo: '104-3', status: 1 }
              ]
            },
            {
              roomNo: '105',
              beds: [
                { bedNo: '105-1', status: 2 },
                { bedNo: '105-2', status: 1 },
                { bedNo: '105-3', status: 3 }
              ]
            },
            {
              roomNo: '106',
              beds: [
                { bedNo: '106-1', status: 1 },
                { bedNo: '106-2', status: 3 },
                { bedNo: '106-3', status: 2 }
              ]
            },
            {
              roomNo: '107',
              beds: [
                { bedNo: '107-1', status: 1 },
                { bedNo: '107-2', status: 2 },
                { bedNo: '107-3', status: 3 }
              ]
            },
            {
              roomNo: '108',
              beds: [
                { bedNo: '108-1', status: 2 },
                { bedNo: '108-2', status: 3 },
                { bedNo: '108-3', status: 1 }
              ]
            },
            {
              roomNo: '109',
              beds: [
                { bedNo: '109-1', status: 2 },
                { bedNo: '109-2', status: 1 },
                { bedNo: '109-3', status: 3 }
              ]
            },
            {
              roomNo: '110',
              beds: [
                { bedNo: '110-1', status: 1 },
                { bedNo: '110-2', status: 3 },
                { bedNo: '110-3', status: 2 }
              ]
            },
            {
              roomNo: '111',
              beds: [
                { bedNo: '111-1', status: 1 },
                { bedNo: '111-2', status: 2 },
                { bedNo: '111-3', status: 3 }
              ]
            },
            {
              roomNo: '112',
              beds: [
                { bedNo: '112-1', status: 2 },
                { bedNo: '112-2', status: 3 },
                { bedNo: '112-3', status: 1 }
              ]
            },
            {
              roomNo: '113',
              beds: [
                { bedNo: '113-1', status: 2 },
                { bedNo: '113-2', status: 1 },
                { bedNo: '113-3', status: 3 }
              ]
            },
            {
              roomNo: '114',
              beds: [
                { bedNo: '114-1', status: 1 },
                { bedNo: '114-2', status: 2 },
                { bedNo: '114-3', status: 3 }
              ]
            },
            {
              roomNo: '115',
              beds: [
                { bedNo: '115-1', status: 2 },
                { bedNo: '115-2', status: 3 },
                { bedNo: '115-3', status: 1 }
              ]
            },
            {
              roomNo: '116',
              beds: [
                { bedNo: '116-1', status: 1 },
                { bedNo: '116-2', status: 2 },
                { bedNo: '116-3', status: 3 }
              ]
            },
            {
              roomNo: '117',
              beds: [
                { bedNo: '117-1', status: 2 },
                { bedNo: '117-2', status: 3 },
                { bedNo: '117-3', status: 1 }
              ]
            }
          ]
        },
        '二楼': {
          all: 18,
          rooms: [
            {
              roomNo: '201',
              beds: [
                { bedNo: '201-1', status: 1 },
                { bedNo: '201-2', status: 2 },
                { bedNo: '201-3', status: 3 }
              ]
            },
            {
              roomNo: '202',
              beds: [
                { bedNo: '202-1', status: 1 },
                { bedNo: '202-2', status: 2 },
                { bedNo: '202-3', status: 3 }
              ]
            },
            {
              roomNo: '203',
              beds: [
                { bedNo: '203-1', status: 2 },
                { bedNo: '203-2', status: 1 },
                { bedNo: '203-3', status: 3 }
              ]
            },
            {
              roomNo: '204',
              beds: [
                { bedNo: '204-1', status: 2 },
                { bedNo: '204-2', status: 3 },
                { bedNo: '204-3', status: 1 }
              ]
            },
            {
              roomNo: '205',
              beds: [
                { bedNo: '205-1', status: 1 },
                { bedNo: '205-2', status: 3 },
                { bedNo: '205-3', status: 2 }
              ]
            },
            {
              roomNo: '206',
              beds: [
                { bedNo: '206-1', status: 3 },
                { bedNo: '206-2', status: 1 },
                { bedNo: '206-3', status: 2 }
              ]
            },
            {
              roomNo: '207',
              beds: [
                { bedNo: '207-1', status: 2 },
                { bedNo: '207-2', status: 3 },
                { bedNo: '207-3', status: 1 }
              ]
            },
            {
              roomNo: '208',
              beds: [
                { bedNo: '208-1', status: 1 },
                { bedNo: '208-2', status: 2 },
                { bedNo: '208-3', status: 3 }
              ]
            },
            {
              roomNo: '209',
              beds: [
                { bedNo: '209-1', status: 1 },
                { bedNo: '209-2', status: 3 },
                { bedNo: '209-3', status: 2 }
              ]
            },
            {
              roomNo: '210',
              beds: [
                { bedNo: '210-1', status: 3 },
                { bedNo: '210-2', status: 2 },
                { bedNo: '210-3', status: 1 }
              ]
            },
            {
              roomNo: '211',
              beds: [
                { bedNo: '211-1', status: 1 },
                { bedNo: '211-2', status: 2 },
                { bedNo: '211-3', status: 3 }
              ]
            },
            {
              roomNo: '212',
              beds: [
                { bedNo: '212-1', status: 2 },
                { bedNo: '212-2', status: 1 },
                { bedNo: '212-3', status: 3 }
              ]
            },
            {
              roomNo: '213',
              beds: [
                { bedNo: '213-1', status: 3 },
                { bedNo: '213-2', status: 2 },
                { bedNo: '213-3', status: 1 }
              ]
            },
            {
              roomNo: '214',
              beds: [
                { bedNo: '214-1', status: 1 },
                { bedNo: '214-2', status: 3 },
                { bedNo: '214-3', status: 2 }
              ]
            },
            {
              roomNo: '215',
              beds: [
                { bedNo: '215-1', status: 2 },
                { bedNo: '215-2', status: 1 },
                { bedNo: '215-3', status: 3 }
              ]
            },
            {
              roomNo: '216',
              beds: [
                { bedNo: '216-1', status: 1 },
                { bedNo: '216-2', status: 2 },
                { bedNo: '216-3', status: 3 }
              ]
            },
            {
              roomNo: '217',
              beds: [
                { bedNo: '217-1', status: 2 },
                { bedNo: '217-2', status: 3 },
                { bedNo: '217-3', status: 1 }
              ]
            }
            ,
            {
              roomNo: '218',
              beds: [
                { bedNo: '218-1', status: 2 },
                { bedNo: '218-2', status: 1 },
                { bedNo: '218-3', status: 3 }
              ]
            }
          ]
        }
      }
    };
  },
  mounted() {
    this.getAllRoomsByFloor();
  },
  activated() {
    this.getAllRoomsByFloor();
  },
  methods: {
  getAllRoomsByFloor() {
    // 模拟 API 请求
    axios.get(`/api/floors/${this.roomFloor}`)
      .then(response => {
        const selectedFloorData = response.data;
        if (selectedFloorData) {
          this.roomVO = {
            all: selectedFloorData.all,
            kx: 0,
            yr: 0,
            wc: 0,
            rooms: selectedFloorData.rooms
          };

          // 计算有人、空闲和外出的人数
          selectedFloorData.rooms.forEach(room => {
            room.beds.forEach(bed => {
              if (bed.status === 1) {
                this.roomVO.kx += 1;
              } else if (bed.status === 2) {
                this.roomVO.yr += 1;
              } else if (bed.status === 3) {
                this.roomVO.wc += 1;
              }
            });
          });
        }
      })
      .catch(error => {
        console.error('获取楼层房间数据失败:', error);
        ElMessage.error('获取楼层房间数据失败，请稍后再试');
      });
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

.map .cwsyt_tbody div>img {
  width: 100%;
  height: 100%;
  margin-left: 35%;
}

.map table>tbody>tr>td {
  border: 1px solid #ddd;
}

a {
  color: #333;
}
</style>