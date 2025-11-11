# 前后端联调完成指南

## 📋 已完成的工作

### 前端改动

#### 1. 类型定义优化 (`src/types/index.ts`)
- ✅ 重构 `AgentMessage` 类型，完全匹配后端 WebSocket 推送格式
- ✅ 新增 `AskContent`、`AnswerContent`、`CypherStep` 接口
- ✅ 支持问智能体、答智能体、系统消息三种消息类型
- ✅ 支持 success/error/warning/finished 四种状态

#### 2. WebSocket 通信 (`src/api/index.ts`)
- ✅ 实现完整的 WebSocket 连接管理
- ✅ 支持自动重连机制（5秒间隔）
- ✅ 心跳检测机制
- ✅ 消息处理器注册机制
- ✅ 优雅的连接/断开处理

#### 3. 状态管理增强 (`src/stores/graph.ts`)
- ✅ 集成 WebSocket 消息处理
- ✅ 答智能体执行成功后自动刷新图谱
- ✅ 工作流状态管理（isProcessing）
- ✅ WebSocket 连接状态跟踪（wsConnected）
- ✅ 发送 ask 信号时自动清空历史消息

#### 4. 聊天组件重构 (`src/components/AgentChat.vue`)
- ✅ 适配新的消息格式
- ✅ 问智能体消息展示（问题 + 核心实体）
- ✅ 答智能体消息展示（答案 + Cypher + 执行详情）
- ✅ 系统消息展示（工作流状态通知）
- ✅ Cypher 执行步骤折叠面板展示
- ✅ 执行成功/失败状态图标
- ✅ 错误和警告消息提示
- ✅ 自动滚动到最新消息

#### 5. 主应用初始化 (`src/App.vue`)
- ✅ 应用启动时自动建立 WebSocket 连接
- ✅ 应用卸载时优雅断开连接
- ✅ 初始化时加载图谱数据

### 后端验证
- ✅ 确认 WebSocket 推送格式与前端类型定义一致
- ✅ 确认 `/api/graph-data` 接口格式正确
- ✅ 确认 `/api/signal` 接口工作正常

---

## 🚀 如何启动和测试

### 1. 启动后端服务

```bash
cd question-answering-agent
python main.py
```

**预期输出**：
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
```

**验证接口**：
- 图谱数据: http://127.0.0.1:8000/api/graph-data
- WebSocket: ws://127.0.0.1:8000/ws

### 2. 启动前端服务

```bash
cd question-answering-agent-front
npm install  # 首次运行需要安装依赖
npm run dev
```

**预期输出**：
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: http://172.x.x.x:5173/
```

### 3. 访问应用

打开浏览器访问: http://localhost:5173/

---

## 🧪 测试流程

### 测试步骤 1: 验证初始连接
1. 打开浏览器开发者工具（F12）
2. 查看 Console 标签，应该看到：
   ```
   App mounted, initializing...
   Fetching graph data...
   Received graph data: {...}
   Initializing WebSocket connection...
   ✅ WebSocket connected
   Initialization complete
   ```

### 测试步骤 2: 测试问答流程
1. 点击右侧的 **"发送 Ask 信号"** 按钮
2. 观察 Console，应该看到 WebSocket 消息接收日志：
   ```
   📨 Received WebSocket message: {role: 'ask', ...}
   📨 Received WebSocket message: {role: 'answer', ...}
   ```
3. 右侧聊天区域应该实时显示：
   - **问智能体** 的问题和核心实体
   - **答智能体** 的回复结果
   - **Cypher 语句** 代码块
   - **执行详情** 折叠面板（如果有多步执行）
   - **图谱更新摘要** 提示信息
   - **系统消息** （工作流完成）

### 测试步骤 3: 验证图谱更新
1. 观察左侧图谱视图
2. 答智能体执行成功后，图谱应该**自动刷新**
3. 新增的节点和关系应该出现在图谱中
4. Console 应该显示：
   ```
   Answer agent completed, refreshing graph...
   Fetching graph data...
   ```

### 测试步骤 4: 测试停止功能
1. 在工作流运行过程中
2. 点击 **"停止"** 按钮
3. 工作流应该停止，按钮状态恢复

### 测试步骤 5: 测试多轮对话
1. 修改后端 `config.py` 中的 `max_ask_count` 为更大的值（如 3）
2. 重启后端服务
3. 发送 ask 信号，观察多轮问答

---

## 🔍 关键数据流

### 1. 工作流启动流程
```
用户点击"发送 Ask 信号"
  ↓
前端: graphStore.sendSignal('ask')
  ↓
后端: POST /api/signal (signal: 'ask')
  ↓
后端: 启动后台工作流 run_workflow()
  ↓
后端: 通过 WebSocket 推送消息
```

### 2. WebSocket 消息处理流程
```
后端推送消息
  ↓
前端: websocket.onmessage 接收
  ↓
前端: 调用所有注册的 messageHandlers
  ↓
前端: graphStore.handleWebSocketMessage()
  ↓
前端: messages.value.push(message)
  ↓
前端: 如果是答智能体成功 → fetchGraphData()
  ↓
前端: UI 自动更新（响应式）
```

### 3. 图谱更新流程
```
答智能体执行 Neo4j Cypher
  ↓
后端: 通过 WebSocket 推送 {role: 'answer', status: 'success'}
  ↓
前端: handleWebSocketMessage 检测到答智能体成功
  ↓
前端: 调用 fetchGraphData()
  ↓
前端: graphData.value 更新
  ↓
前端: GraphView 的 watch 监听到变化
  ↓
前端: 调用 initNetwork() 重新渲染图谱
```

---

## 📊 消息格式示例

### 问智能体消息
```json
{
  "id": "msg_1699999999999_abc123",
  "role": "ask",
  "status": "success",
  "content": {
    "question": "手机的品牌有哪些？",
    "core_entity": "手机"
  },
  "timestamp": 1699999999999
}
```

### 答智能体消息
```json
{
  "id": "msg_1699999999999_def456",
  "role": "answer",
  "status": "success",
  "content": {
    "question": "手机的品牌有哪些？",
    "answer": "手机的品牌有华为、小米、苹果、OPPO、vivo等。",
    "cypher": "CREATE CONSTRAINT 手机_name_unique...",
    "graph_update_summary": "成功执行 5 条语句，失败 0 条",
    "cypher_steps": [
      {
        "step": 1,
        "cypher": "CREATE CONSTRAINT...",
        "status": "success",
        "result": "约束创建成功"
      }
    ]
  },
  "timestamp": 1699999999999
}
```

### 系统消息
```json
{
  "id": "msg_1699999999999_ghi789",
  "role": "system",
  "status": "finished",
  "content": "工作流已结束（触发1次ask信号，达到最大次数正常终止）",
  "timestamp": 1699999999999
}
```

---

## ⚙️ 配置说明

### 后端配置 (`question-answering-agent/config.py`)

```python
# 工作流配置
WORKFLOW_CONFIG = {
    "max_ask_count": 1,  # 最多执行几轮问答
    "loop_delay": 15      # 每轮延迟（秒）
}
```

### 前端配置 (`question-answering-agent-front/src/api/index.ts`)

```typescript
// API基础URL
const API_BASE_URL = 'http://127.0.0.1:8000'
const WS_BASE_URL = 'ws://127.0.0.1:8000'

// 是否使用Mock数据（开发时可设置为true）
const USE_MOCK = false
```

---

## 🐛 常见问题排查

### 问题 1: WebSocket 连接失败
**症状**: Console 显示 `❌ WebSocket error`

**排查步骤**:
1. 确认后端服务已启动（http://127.0.0.1:8000）
2. 检查 CORS 配置（`main.py` 中的 `ALLOWED_ORIGINS`）
3. 确认防火墙没有阻止 8000 端口

### 问题 2: 图谱不更新
**症状**: 答智能体执行后图谱没有变化

**排查步骤**:
1. 查看 Console，确认有 "Fetching graph data..." 日志
2. 检查 `/api/graph-data` 接口返回的数据
3. 确认 Neo4j 数据库连接正常
4. 查看后端日志，确认 Cypher 执行成功

### 问题 3: 消息不显示
**症状**: 发送信号后右侧没有消息显示

**排查步骤**:
1. 查看 Console 的 WebSocket 消息日志
2. 确认 `messages.value` 数组有数据
3. 检查消息格式是否匹配类型定义
4. 查看浏览器 Network 标签的 WS 连接

### 问题 4: CORS 错误
**症状**: Console 显示 CORS policy 错误

**解决方案**:
编辑 `question-answering-agent/main.py`，添加你的前端地址到 `ALLOWED_ORIGINS`:
```python
ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    # 添加你的实际地址
]
```

---

## 🎯 功能清单

### ✅ 已实现的功能
- [x] WebSocket 实时通信
- [x] 问智能体消息展示
- [x] 答智能体消息展示
- [x] Cypher 语句展示
- [x] 执行步骤详情展示
- [x] 图谱自动刷新
- [x] 工作流状态管理
- [x] 错误和警告提示
- [x] 自动重连机制
- [x] 心跳检测
- [x] 响应式布局

### 🎨 UI 特性
- 简洁现代的 Ant Design Vue 风格
- 实时消息滚动
- 代码高亮显示
- 折叠面板展示执行详情
- 状态图标（成功/失败）
- 响应式设计（支持移动端）

---

## 📝 后续优化建议

1. **性能优化**
   - 限制消息历史记录数量（如最多保留 50 条）
   - 虚拟滚动优化大量消息显示

2. **用户体验**
   - 添加消息发送/接收音效
   - 支持清空历史消息按钮
   - 支持导出对话记录

3. **功能增强**
   - 支持手动输入问题
   - 支持修改和重新执行 Cypher
   - 支持图谱节点点击查看详情

4. **监控和日志**
   - 添加性能监控
   - 错误日志上报
   - 用户行为分析

---

## 👥 技术支持

如果遇到问题，请检查：
1. Console 日志
2. Network 标签的请求详情
3. 后端服务日志
4. Neo4j 数据库连接

祝你测试顺利！🎉

