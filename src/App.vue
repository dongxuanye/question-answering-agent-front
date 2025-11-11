<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { Layout, Row, Col } from 'ant-design-vue'
import GraphView from './components/GraphView.vue'
import AgentChat from './components/AgentChat.vue'
import { useGraphStore } from './stores/graph'

const { Content } = Layout

const graphStore = useGraphStore()

// 初始化时加载图谱数据并建立WebSocket连接
onMounted(async () => {
  console.log('App mounted, initializing...')
  
  // 1. 加载初始图谱数据
  await graphStore.fetchGraphData()
  
  // 2. 初始化WebSocket连接
  graphStore.initWebSocket()
  
  console.log('Initialization complete')
})

// 组件卸载时断开WebSocket连接
onUnmounted(() => {
  console.log('App unmounting, disconnecting WebSocket...')
  graphStore.disconnectWebSocket()
})
</script>

<template>
  <Layout class="app-layout">
    <Content class="app-content">
      <Row :gutter="[24, 24]" class="content-row">
        <!-- 左侧：知识图谱展示区 -->
        <Col
          :xs="24"
          :sm="24"
          :md="12"
          :lg="12"
          :xl="12"
          class="graph-col"
        >
          <GraphView />
        </Col>

        <!-- 右侧：智能体问答区 -->
        <Col
          :xs="24"
          :sm="24"
          :md="12"
          :lg="12"
          :xl="12"
          class="chat-col"
        >
          <AgentChat />
        </Col>
      </Row>
    </Content>
  </Layout>
</template>

<style>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body {
  width: 100%;
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue',
    Arial, 'Noto Sans', sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji',
    'Segoe UI Symbol', 'Noto Color Emoji', 'Microsoft YaHei';
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

#app {
  width: 100%;
  min-height: 100vh;
}
</style>

<style scoped>
.app-layout {
  min-height: 100vh;
  height: 100%;
  background: #f5f5f5;
}

.app-content {
  padding: 24px;
  height: 100vh;
  overflow: hidden;
}

.content-row {
  width: 100%;
  margin: 0;
  height: calc(100vh - 48px);
}

.graph-col,
.chat-col {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.graph-col > *,
.chat-col > * {
  height: 100%;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .app-content {
    padding: 16px;
    height: auto;
    min-height: 100vh;
    overflow: visible;
  }

  .content-row {
    row-gap: 16px !important;
    height: auto;
  }

  .graph-col,
  .chat-col {
    height: auto;
    min-height: 400px;
  }
}

@media (min-width: 1920px) {
  .app-content {
    max-width: 1800px;
    margin: 0 auto;
  }
}
</style>
