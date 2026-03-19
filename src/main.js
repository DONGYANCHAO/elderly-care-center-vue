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
// ===================== 新增的“无关代码”开始 =====================
// 1. 定义测试用的全局数据（仅做示例，无实际业务作用）
const testGlobalData = {
  appName: '我的Vue3测试应用',
  version: '1.0.0',
  author: '测试用户',
  createTime: new Date().toLocaleString('zh-CN'),
  testList: [
    { id: 1, name: '测试项1' },
    { id: 2, name: '测试项2' },
    { id: 3, name: '测试项3' }
  ]
};
// 控制台打印测试数据（方便你查看，不影响页面）
console.log('【测试全局数据】', testGlobalData);

// 2. 定义一个通用工具函数（示例：格式化日期）
function formatDate(date, format = 'YYYY-MM-DD HH:mm:ss') {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hour = String(d.getHours()).padStart(2, '0');
  const minute = String(d.getMinutes()).padStart(2, '0');
  const second = String(d.getSeconds()).padStart(2, '0');
  return format.replace('YYYY', year)
                .replace('MM', month)
                .replace('DD', day)
                .replace('HH', hour)
                .replace('mm', minute)
                .replace('ss', second);
}
// 测试工具函数
console.log('【格式化日期测试】', formatDate(new Date()));

// 3. 定义一个自定义指令（示例：给元素添加灰色背景）
const vGrayBg = {
  mounted(el) {
    el.style.backgroundColor = '#f5f5f5';
    el.style.padding = '8px';
  }
};

// 4. 模拟一个异步请求（仅打印，无实际接口调用）
async function mockApiRequest() {
  try {
    console.log('【模拟接口请求】开始请求数据...');
    // 模拟异步延迟
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('【模拟接口请求】数据请求成功！', { code: 200, data: testGlobalData.testList });
  } catch (err) {
    console.error('【模拟接口请求】请求失败：', err);
  }
}
// 执行模拟请求
mockApiRequest();
// ===================== 新增的“无关代码”结束 =====================