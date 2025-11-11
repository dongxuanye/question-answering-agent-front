import axios, { type AxiosInstance } from 'axios'
import type { ApiResponse, GraphData, SignalType, AgentMessage } from '@/types'
import { mockGraphData } from '@/mock/data'

// 是否使用Mock数据（开发时可设置为true）
const USE_MOCK = false

// API基础URL
const API_BASE_URL = 'http://127.0.0.1:8000'
const WS_BASE_URL = 'ws://127.0.0.1:8000'

// 创建axios实例
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// 响应拦截器
apiClient.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    console.error('API Error:', error)
    return Promise.reject(error)
  },
)

// WebSocket连接管理
let wsInstance: WebSocket | null = null
let reconnectTimer: NodeJS.Timeout | null = null
let messageHandlers: Array<(message: AgentMessage) => void> = []

// WebSocket相关函数
export const websocket = {
  // 连接WebSocket
  connect: (onMessage: (message: AgentMessage) => void): void => {
    // 注册消息处理器
    if (!messageHandlers.includes(onMessage)) {
      messageHandlers.push(onMessage)
    }

    // 如果已经连接，直接返回
    if (wsInstance?.readyState === WebSocket.OPEN) {
      console.log('WebSocket already connected')
      return
    }

    // 创建新连接
    try {
      wsInstance = new WebSocket(`${WS_BASE_URL}/ws`)

      wsInstance.onopen = () => {
        console.log('✅ WebSocket connected')
        // 清除重连定时器
        if (reconnectTimer) {
          clearTimeout(reconnectTimer)
          reconnectTimer = null
        }
      }

      wsInstance.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          console.log('📨 Received WebSocket message:', data)

          // 如果是心跳响应，忽略
          if (data.status === 'alive') {
            return
          }

          // 为消息添加唯一ID（如果没有）
          const message: AgentMessage = {
            id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            ...data,
          }

          // 调用所有注册的消息处理器
          messageHandlers.forEach((handler) => handler(message))
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error)
        }
      }

      wsInstance.onerror = (error) => {
        console.error('❌ WebSocket error:', error)
      }

      wsInstance.onclose = () => {
        console.log('🔌 WebSocket closed, attempting to reconnect...')
        wsInstance = null
        
        // 5秒后自动重连
        if (!reconnectTimer) {
          reconnectTimer = setTimeout(() => {
            console.log('🔄 Reconnecting WebSocket...')
            websocket.connect(onMessage)
          }, 5000)
        }
      }
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error)
    }
  },

  // 断开连接
  disconnect: (): void => {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
    if (wsInstance) {
      wsInstance.close()
      wsInstance = null
    }
    messageHandlers = []
    console.log('WebSocket disconnected')
  },

  // 发送心跳
  ping: (): void => {
    if (wsInstance?.readyState === WebSocket.OPEN) {
      wsInstance.send('ping')
    }
  },
}

// API接口
export const api = {
  // 获取图谱数据
  getGraphData: async (): Promise<GraphData> => {
    if (USE_MOCK) {
      // 使用Mock数据
      console.log('Using MOCK data mode')
      console.log('Mock graph data:', mockGraphData)
      return new Promise((resolve) => {
        setTimeout(() => {
          console.log('Returning mock data after delay')
          resolve(mockGraphData)
        }, 500)
      })
    }

    try {
      const response = await apiClient.get<any, ApiResponse<GraphData>>('/api/graph-data')
      console.log(response)
      return response.data || { nodes: [], edges: [] }
    } catch (error) {
      console.warn('Failed to fetch from backend, using mock data')
      return mockGraphData
    }
  },

  // 发送信号
  sendSignal: async (signal: SignalType): Promise<any> => {
    if (USE_MOCK) {
      // 使用Mock数据
      return new Promise((resolve) => {
        setTimeout(() => resolve({ success: true, signal }), 500)
      })
    }

    try {
      const response = await apiClient.post<any, ApiResponse>('/api/signal', { signal })
      return response.data
    } catch (error) {
      console.warn('Failed to send signal to backend')
      throw error
    }
  },
}

export default apiClient

