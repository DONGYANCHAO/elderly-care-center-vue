import { createApp } from 'vue'
import App from './App.vue'
import ElementPlus from 'element-plus';
import router from './router'
import 'element-plus/theme-chalk/index.css';  // 默认css样式
import Element from 'element-plus';  // 引入插件
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import 'element-plus/dist/index.css';

const app = createApp(App);

app.use(ElementPlus);
app.use(Element, { locale: zhCn });
app.use(router);

// 确保在挂载之前，DOM 元素已经存在
const appElement = document.getElementById('app');
if (appElement) {
    app.mount(appElement);
} else {
    console.error("无法找到挂载元素 '#app'");
}
// ========== 新增的“无关代码”示例（你可以替换成自己想加的） ==========
// 1. 定义一个全局变量（测试用）
const testData = {
  name: '测试数据',
  age: 20,
  list: [1, 2, 3]
};
console.log('自定义测试数据：', testData); // 控制台打印

// 2. 定义一个自定义工具函数（示例）
function formatTime(time) {
  return new Date(time).toLocaleString('zh-CN');
}
console.log('格式化时间示例：', formatTime(Date.now()));

// 3. 注册一个全局自定义指令（示例，比如给元素加红色边框）
const vRedBorder = {
  mounted(el) {
    el.style.border = '1px solid red';
  }
};
// ========== 新增代码结束 ==========