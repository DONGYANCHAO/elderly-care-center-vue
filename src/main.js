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
