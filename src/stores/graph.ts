import { defineStore } from 'pinia'
import { ref, onUnmounted } from 'vue'
import type { GraphData, AgentMessage, SignalType } from '@/types'
import { api, websocket } from '@/api'

export const useGraphStore = defineStore('graph', () => {
  // 状态
  const graphData = ref<GraphData>({ nodes: [], edges: [] })
  const messages = ref<AgentMessage[]>([])
  const isProcessing = ref(false)
  const loading = ref(false)
  const wsConnected = ref(false)

  // 获取图谱数据
  const fetchGraphData = async () => {
    try {
      loading.value = true
      console.log('Fetching graph data...')
      const data = await api.getGraphData()
      console.log('Received graph data:', data)
      graphData.value = data
      console.log('Graph data updated in store:', graphData.value)
    } catch (error) {
      console.error('Failed to fetch graph data:', error)
    } finally {
      loading.value = false
    }
  }

  // WebSocket消息处理器
  const handleWebSocketMessage = (message: AgentMessage) => {
    console.log('Processing WebSocket message in store:', message)
    
    // 添加消息到列表
    messages.value.push(message)

    // 根据消息类型更新状态
    if (message.role === 'answer' && (message.status === 'success' || message.status === 'warning')) {
      // 答智能体回复成功后，延迟200ms刷新图谱（确保数据库写入完成）
      console.log('Answer agent replied successfully, refreshing graph in 200ms...')
      setTimeout(() => {
        fetchGraphData()
      }, 200)
    }

    // 更新处理状态
    if (message.role === 'system') {
      if (message.status === 'finished' || message.status === 'error') {
        isProcessing.value = false
      }
    }
  }

  // 初始化WebSocket连接
  const initWebSocket = () => {
    console.log('Initializing WebSocket connection...')
    websocket.connect(handleWebSocketMessage)
    wsConnected.value = true
  }

  // 断开WebSocket连接
  const disconnectWebSocket = () => {
    console.log('Disconnecting WebSocket...')
    websocket.disconnect()
    wsConnected.value = false
  }

  // 发送信号
  const sendSignal = async (signal: SignalType) => {
    try {
      if (signal === 'ask') {
        isProcessing.value = true
        // 清空之前的消息
        messages.value = []
      }
      
      const response = await api.sendSignal(signal)
      console.log('Signal sent:', signal, 'Response:', response)

      return response
    } catch (error) {
      console.error('Failed to send signal:', error)
      isProcessing.value = false
      throw error
    }
  }

  // 添加消息（手动添加消息时使用）
  const addMessage = (message: Omit<AgentMessage, 'id' | 'timestamp'>) => {
    const newMessage: AgentMessage = {
      ...message,
      id: `msg_${Date.now()}_${Math.random()}`,
      timestamp: Date.now(),
    }
    messages.value.push(newMessage)
  }

  // 清空消息
  const clearMessages = () => {
    messages.value = []
  }

  return {
    graphData,
    messages,
    isProcessing,
    loading,
    wsConnected,
    fetchGraphData,
    sendSignal,
    addMessage,
    clearMessages,
    initWebSocket,
    disconnectWebSocket,
  }
})

