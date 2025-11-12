// Mock数据，用于前端开发和测试
// 生产环境中，这些数据应该从后端API获取

import type { GraphData, AgentMessage } from '@/types'

// 示例图谱数据
export const mockGraphData: GraphData = {
  nodes: [
    {
      id: 'phone',
      label: '手机',
      type: '手机',
    },
    {
      id: 'apple',
      label: '苹果',
      type: '品牌',
      properties: { alias: 'iPhone' },
    },
    {
      id: 'huawei',
      label: '华为',
      type: '品牌',
    },
    {
      id: 'xiaomi',
      label: '小米',
      type: '品牌',
    },
    {
      id: 'oppo',
      label: 'OPPO',
      type: '品牌',
    },
    {
      id: 'vivo',
      label: 'vivo',
      type: '品牌',
    },
    {
      id: 'honor',
      label: '荣耀',
      type: '品牌',
    },
  ],
  edges: [
    {
      id: 'edge_1',
      from: 'phone',
      to: 'apple',
      label: '拥有品牌',
    },
    {
      id: 'edge_2',
      from: 'phone',
      to: 'huawei',
      label: '拥有品牌',
    },
    {
      id: 'edge_3',
      from: 'phone',
      to: 'xiaomi',
      label: '拥有品牌',
    },
    {
      id: 'edge_4',
      from: 'phone',
      to: 'oppo',
      label: '拥有品牌',
    },
    {
      id: 'edge_5',
      from: 'phone',
      to: 'vivo',
      label: '拥有品牌',
    },
    {
      id: 'edge_6',
      from: 'phone',
      to: 'honor',
      label: '拥有品牌',
    },
  ],
}

// 示例消息数据
export const mockMessages: AgentMessage[] = [
  {
    id: 'msg_1',
    role: 'ask',
    status: 'success',
    content: {
      question: '手机的品牌有哪些？',
      core_entity: '手机'
    },
    timestamp: Date.now() - 10000,
  },
  {
    id: 'msg_2',
    role: 'answer',
    status: 'success',
    content: {
      question: '手机的品牌有哪些？',
      answer: '手机的品牌有小米、华为、苹果、vivo、OPPO、荣耀等。',
      cypher: `MERGE (phone:手机 {name: '手机'})
MERGE (apple:品牌 {name: '苹果', alias: 'iPhone'})
MERGE (huawei:品牌 {name: '华为'})
MERGE (xiaomi:品牌 {name: '小米'})
MERGE (oppo:品牌 {name: 'OPPO'})
MERGE (vivo:品牌 {name: 'vivo'})
MERGE (honor:品牌 {name: '荣耀'})

MERGE (phone)-[:拥有品牌]->(apple)
MERGE (phone)-[:拥有品牌]->(huawei)
MERGE (phone)-[:拥有品牌]->(xiaomi)
MERGE (phone)-[:拥有品牌]->(oppo)
MERGE (phone)-[:拥有品牌]->(vivo)
MERGE (phone)-[:拥有品牌]->(honor)`,
      graph_update_summary: '成功更新图谱',
      cypher_steps: []
    },
    timestamp: Date.now() - 5000,
  },
]

