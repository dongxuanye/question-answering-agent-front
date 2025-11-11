<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, h } from 'vue'
import { Network } from 'vis-network/standalone'
import type { Data, Options, Network as NetworkType } from 'vis-network/standalone'
import { Card, Space, Button, Tooltip } from 'ant-design-vue'
import {
  ZoomInOutlined,
  ZoomOutOutlined,
  AimOutlined,
  ReloadOutlined,
} from '@ant-design/icons-vue'
import { useGraphStore } from '@/stores/graph'
import { storeToRefs } from 'pinia'

const graphStore = useGraphStore()
const { graphData, loading } = storeToRefs(graphStore)

const containerRef = ref<HTMLElement | null>(null)
let network: NetworkType | null = null

// 颜色配置 - 根据节点类型
const getNodeColor = (type: string) => {
  const colorMap: Record<string, string> = {
    手机: '#1890ff',
    品牌: '#52c41a',
    属性: '#faad14',
    default: '#8c8c8c',
  }
  return colorMap[type] || colorMap.default
}

// vis-network 配置
const options: Options = {
  nodes: {
    shape: 'dot',
    size: 20,
    font: {
      size: 14,
      color: '#000000',
      face: 'Microsoft YaHei, Arial, sans-serif',
    },
    borderWidth: 2,
    borderWidthSelected: 3,
    shadow: {
      enabled: true,
      size: 8,
      x: 2,
      y: 2,
    },
  },
  edges: {
    width: 2,
    color: {
      color: '#d9d9d9',
      highlight: '#1890ff',
      hover: '#40a9ff',
    },
    font: {
      size: 12,
      color: '#595959',
      face: 'Microsoft YaHei, Arial, sans-serif',
      align: 'middle',
    },
    arrows: {
      to: {
        enabled: true,
        scaleFactor: 0.8,
      },
    },
    smooth: {
      enabled: true,
      type: 'continuous',
      roundness: 0.5,
    },
    shadow: {
      enabled: false,
    },
  },
  physics: {
    enabled: true,
    stabilization: {
      enabled: true,
      iterations: 200,
    },
    barnesHut: {
      gravitationalConstant: -8000,
      centralGravity: 0.3,
      springLength: 120,
      springConstant: 0.04,
      damping: 0.09,
    },
  },
  interaction: {
    hover: true,
    tooltipDelay: 100,
    navigationButtons: false,
    keyboard: false,
  },
}

// 初始化网络图
const initNetwork = () => {
  if (!containerRef.value || !graphData.value) {
    // console.log('Missing container or graphData')
    return
  }

  // 检查是否有数据
  if (!graphData.value.nodes || graphData.value.nodes.length === 0) {
    // console.log('No graph data available')
    return
  }

  // 检查容器尺寸
  const rect = containerRef.value.getBoundingClientRect()
  // console.log('Container size:', rect.width, 'x', rect.height)

  if (rect.width === 0 || rect.height === 0) {
    // console.log('Container size is 0, retrying in 100ms...')
    setTimeout(() => initNetwork(), 100)
    return
  }

  // console.log('Initializing network with', graphData.value.nodes.length, 'nodes')

  // 转换数据格式
  const nodes = graphData.value.nodes.map((node) => ({
    id: node.id,
    label: node.label,
    title: `${node.type}: ${node.label}`,
    color: {
      background: getNodeColor(node.type),
      border: getNodeColor(node.type),
      highlight: {
        background: getNodeColor(node.type),
        border: '#096dd9',
      },
    },
  }))

  const edges = graphData.value.edges.map((edge) => ({
    id: edge.id,
    from: edge.from,
    to: edge.to,
    label: edge.label,
    title: edge.label,
  }))

  const data: Data = { nodes, edges }

  // 销毁旧的网络实例
  if (network) {
    network.destroy()
    network = null
  }

  try {
    // 创建新的网络实例
    network = new Network(containerRef.value, data, options)

    // 添加事件监听
    network.on('stabilizationIterationsDone', () => {
      // console.log('Network stabilization done')
      network?.setOptions({ physics: { enabled: false } })
    })

    // 延迟执行fit，确保图谱可见
    setTimeout(() => {
      if (network) {
        network.fit({
          animation: {
            duration: 1000,
            easingFunction: 'easeInOutQuad',
          },
        })
        // console.log('Network fit applied')
      }
    }, 100)

    // console.log('Network initialized successfully')
  } catch (error) {
    console.error('Error creating network:', error)
  }
}

// 操作方法
const zoomIn = () => {
  if (network) {
    const scale = network.getScale() * 1.2
    network.moveTo({ scale })
  }
}

const zoomOut = () => {
  if (network) {
    const scale = network.getScale() * 0.8
    network.moveTo({ scale })
  }
}

const resetView = () => {
  if (network) {
    network.fit({
      animation: {
        duration: 500,
        easingFunction: 'easeInOutQuad',
      },
    })
  }
}

const refresh = async () => {
  // console.log('Refresh button clicked')
  await graphStore.fetchGraphData()
  // console.log('Data fetched, calling initNetwork')
  // 主动重新初始化网络
  setTimeout(() => {
    initNetwork()
  }, 100)
}

// 监听图谱数据变化
watch(
  () => graphData.value,
  (newData, oldData) => {
    // console.log('Watch triggered - Graph data changed')
    // console.log('New data:', newData)
    // console.log('Old data:', oldData)
    if (newData && newData.nodes && newData.nodes.length > 0) {
      // console.log('Watch calling initNetwork')
      // 延迟初始化，避免与其他操作冲突
      setTimeout(() => {
        initNetwork()
      }, 50)
    }
  },
  { deep: true, flush: 'post' },
)

// 生命周期
onMounted(() => {
  // console.log('GraphView mounted')
  // console.log('Initial graphData:', graphData.value)

  // 延迟初始化，确保容器已完全渲染
  setTimeout(() => {
    if (graphData.value && graphData.value.nodes && graphData.value.nodes.length > 0) {
      // console.log('Calling initNetwork after mount delay')
      initNetwork()
    } else {
      console.log('No data on mount, waiting for watch trigger')
    }
  }, 100)
})

onUnmounted(() => {
  if (network) {
    network.destroy()
    network = null
  }
})
</script>

<template>
  <Card :bordered="false" class="graph-card" :loading="loading">
    <div class="graph-container" ref="containerRef"></div>
    <div class="graph-controls">
      <Space>
        <Tooltip title="放大" placement="top">
          <Button
            type="text"
            @click="zoomIn"
            aria-label="放大图谱"
          >
            <template #icon>
              <ZoomInOutlined />
            </template>
          </Button>
        </Tooltip>
        <Tooltip title="缩小" placement="top">
          <Button
            type="text"
            @click="zoomOut"
            aria-label="缩小图谱"
          >
            <template #icon>
              <ZoomOutOutlined />
            </template>
          </Button>
        </Tooltip>
        <Tooltip title="重置视图" placement="top">
          <Button
            type="text"
            @click="resetView"
            aria-label="重置视图"
          >
            <template #icon>
              <AimOutlined />
            </template>
          </Button>
        </Tooltip>
        <Tooltip title="刷新数据" placement="top">
          <Button
            type="text"
            @click="refresh"
            aria-label="刷新图谱数据"
          >
            <template #icon>
              <ReloadOutlined />
            </template>
          </Button>
        </Tooltip>
      </Space>
    </div>
  </Card>
</template>

<style scoped>
.graph-card {
  height: 100%;
  border-radius: 8px;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03);
  transition: box-shadow 0.3s ease;
  position: relative;
  display: flex;
  flex-direction: column;
}

.graph-card:hover {
  box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.1);
}

.graph-card :deep(.ant-card-body) {
  height: 100%;
  padding: 16px;
  display: flex;
  flex-direction: column;
  position: relative;
}

.graph-container {
  width: 100%;
  height: 100%;
  flex: 1;
  background: #ffffff;
  border-radius: 8px;
}

.graph-controls {
  position: absolute;
  bottom: 24px;
  right: 24px;
  z-index: 10;
  background: rgba(255, 255, 255, 0.95);
  padding: 4px;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

@media (max-width: 768px) {
  .graph-container {
    height: 400px;
    min-height: 400px;
  }
}
</style>

