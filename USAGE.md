# 使用指南

## 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 启动开发服务器
```bash
npm run dev
```

访问：http://localhost:5173

### 3. 构建生产版本
```bash
npm run build
```

## 功能说明

### 左侧 - 知识图谱
- **拖拽节点**：鼠标拖动节点可改变位置
- **缩放**：鼠标滚轮或点击放大/缩小按钮
- **重置视图**：点击重置按钮恢复初始视图
- **刷新数据**：点击刷新按钮从后端重新加载数据

### 右侧 - 智能体问答
- **发送Ask信号**：触发智能体开始问答流程
- **停止**：停止当前运行的智能体
- **查看对话**：自动滚动到最新消息
- **查看SQL**：展示Neo4j Cypher查询语句

## 后端对接

### 配置后端地址
编辑 `src/api/index.ts`，修改 `baseURL`：
```typescript
baseURL: 'http://your-backend-url:port'
```

### Mock数据开发
如果后端未就绪，可以使用Mock数据进行开发：

1. 编辑 `src/api/index.ts`
2. 将 `USE_MOCK` 设置为 `true`
```typescript
const USE_MOCK = true
```

3. 修改 `src/mock/data.ts` 中的示例数据

### 后端接口要求

#### 1. 获取图谱数据
```
GET /api/graph-data
```

响应格式：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "nodes": [
      {"id": "1", "label": "节点名", "type": "节点类型"}
    ],
    "edges": [
      {"id": "1", "from": "1", "to": "2", "label": "关系"}
    ]
  }
}
```

#### 2. 发送信号
```
POST /api/signal
Body: {"signal": "ask" 或 "stop"}
```

响应格式：
```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```

## 常见问题

### 1. 跨域错误（CORS）
**解决方案：** 后端添加CORS支持，或使用Vite代理

编辑 `vite.config.ts`：
```typescript
export default {
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      }
    }
  }
}
```

然后将 `src/api/index.ts` 中的 `baseURL` 改为 `''`

### 2. 图谱不显示
- 检查后端返回的数据格式是否正确
- 检查浏览器控制台是否有错误
- 确认节点和边的ID不重复
- 确认边的from和to引用的节点ID存在

### 3. 请求超时
增加超时时间（`src/api/index.ts`）：
```typescript
timeout: 60000  // 60秒
```

## 项目结构
```
src/
├── api/              # API服务层
├── components/       # Vue组件
├── stores/          # Pinia状态管理
├── types/           # TypeScript类型
├── mock/            # Mock数据
├── App.vue          # 主应用
└── main.ts          # 入口文件
```

## 技术栈
- Vue 3 + TypeScript
- Ant Design Vue 3
- Pinia
- Axios
- vis-network

## 浏览器支持
- Chrome/Edge ≥ 90
- Firefox ≥ 88
- Safari ≥ 14

