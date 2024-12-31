// src/api/room.js
import request from '@/utils/request';

const API = {
  GET_ALL_ROOMS_BYFLOOR_URL: '/room/getAllRoomsByFloor',
  GET_ROOMS_DETAILS_URL: '/room/getRoomDetails',
  CHANGE_ROOM_URL: '/room/changeBed',
  GET_ALL_ROOMS_URL: '/room/getAllRooms',
  GET_ALL_BEDS_BY_ROOMNO: '/room/allBedsByRoomNo',
  UPDATE_BED_DETAILS_URL: '/room/updateRoomDetails',
  DELETE_BED_DETAILS_URL: '/room/deleteBed',
};

/**
 * 获取某楼层的所有房间
 * @param data
 */
export const reqAllRoomsByRoomFloor = (data) => {
  console.log(11111111);
  
  return request.get(API.GET_ALL_ROOMS_BYFLOOR_URL + `?roomFloor=${data}`);
}

/**
 * 获取床位详情
 * @param data
 */
export const reqBedDetails = (data) => {
  return request.post(API.GET_ROOMS_DETAILS_URL, data);
}

/**
 * 床位交换
 * @param data
 */
export const reqChangeBed = (data) => {
  return request.post(API.CHANGE_ROOM_URL, data);
}

/**
 * 获取所有房间
 */
export const reqAllRooms = () => {
  return request.get(API.GET_ALL_ROOMS_URL);
}

/**
 * 更新床位信息
 * @param data
 */
export const reqUpdateBedDetails = (data) => {
  return request.post(API.UPDATE_BED_DETAILS_URL, data);
}

/**
 * 删除床位信息
 * @param data
 */
export const reqDeleteBedDetails = (data) => {
  return request.post(API.DELETE_BED_DETAILS_URL, { ids: data });
}