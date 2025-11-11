// 图谱节点类型
export interface GraphNode {
  id: string
  label: string
  type: string
  properties?: Record<string, any>
}

// 图谱边类型
export interface GraphEdge {
  id: string
  from: string
  to: string
  label: string
  type?: string
}

// 图谱数据类型
export interface GraphData {
  nodes: GraphNode[]
  edges: GraphEdge[]
}

// 智能体消息类型（匹配后端WebSocket推送格式）
export interface AgentMessage {
  id: string
  role: 'ask' | 'answer' | 'system'
  status: 'success' | 'error' | 'warning' | 'finished'
  content: AskContent | AnswerContent | string
  error?: string
  timestamp: number
}

// 问智能体消息内容
export interface AskContent {
  question: string
  core_entity: string
}

// 答智能体消息内容
export interface AnswerContent {
  question: string
  answer: string
  cypher: string
  graph_update_summary: string
  cypher_steps: CypherStep[]
}

// Cypher执行步骤
export interface CypherStep {
  step: number
  cypher: string
  status: 'success' | 'error'
  result?: string
  error?: string
}

// API响应类型
export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

// 信号类型
export type SignalType = 'ask' | 'stop'

