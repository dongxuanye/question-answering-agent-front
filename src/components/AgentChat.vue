<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import {
  Card,
  Typography,
  Divider,
  Tag,
  Space,
  Button,
  message,
  Alert,
  Collapse,
} from 'ant-design-vue'
import { StopOutlined, SendOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons-vue'
import { useGraphStore } from '@/stores/graph'
import { storeToRefs } from 'pinia'
import type { AgentMessage, AskContent, AnswerContent } from '@/types'

const { Title, Paragraph, Text } = Typography
const CollapsePanel = Collapse.Panel

const graphStore = useGraphStore()
const { messages, isProcessing } = storeToRefs(graphStore)

const chatContainerRef = ref<HTMLElement | null>(null)

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (chatContainerRef.value) {
      chatContainerRef.value.scrollTop = chatContainerRef.value.scrollHeight
    }
  })
}

// 监听消息变化，自动滚动
watch(messages, () => {
  scrollToBottom()
}, { deep: true })

// 发送ask信号
const handleAsk = async () => {
  try {
    await graphStore.sendSignal('ask')
    message.success('已发送ask信号')
  } catch (error) {
    message.error('发送信号失败')
  }
}

// 发送stop信号
const handleStop = async () => {
  try {
    await graphStore.sendSignal('stop')
    message.info('已停止智能体')
  } catch (error) {
    message.error('停止失败')
  }
}

// 格式化时间
const formatTime = (timestamp: number) => {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

// 判断是否为AskContent
const isAskContent = (content: any): content is AskContent => {
  return typeof content === 'object' && 'question' in content && 'core_entity' in content
}

// 判断是否为AnswerContent
const isAnswerContent = (content: any): content is AnswerContent => {
  return typeof content === 'object' && 'answer' in content && 'cypher' in content
}

// 获取问智能体的问题文本
const getAskQuestion = (msg: AgentMessage): string => {
  if (isAskContent(msg.content)) {
    return msg.content.question
  }
  return typeof msg.content === 'string' ? msg.content : ''
}

// 获取问智能体的核心实体
const getAskEntity = (msg: AgentMessage): string => {
  if (isAskContent(msg.content)) {
    return msg.content.core_entity
  }
  return ''
}

// 获取答智能体的答案
const getAnswerText = (msg: AgentMessage): string => {
  if (isAnswerContent(msg.content)) {
    return msg.content.answer
  }
  return typeof msg.content === 'string' ? msg.content : ''
}

// 获取答智能体的Cypher语句
const getAnswerCypher = (msg: AgentMessage): string => {
  if (isAnswerContent(msg.content)) {
    return msg.content.cypher
  }
  return ''
}

// 获取答智能体的图谱更新摘要
const getAnswerGraphSummary = (msg: AgentMessage): string => {
  if (isAnswerContent(msg.content)) {
    return msg.content.graph_update_summary
  }
  return ''
}

// 获取答智能体的Cypher执行步骤
const getAnswerCypherSteps = (msg: AgentMessage) => {
  if (isAnswerContent(msg.content)) {
    return msg.content.cypher_steps || []
  }
  return []
}

// 获取系统消息内容
const getSystemMessage = (msg: AgentMessage): string => {
  return typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content)
}

// 获取状态标签颜色
const getStatusColor = (status: string): string => {
  switch (status) {
    case 'success':
      return 'success'
    case 'error':
      return 'error'
    case 'warning':
      return 'warning'
    case 'finished':
      return 'default'
    default:
      return 'default'
  }
}

onMounted(() => {
  scrollToBottom()
})
</script>

<template>
  <Card :bordered="false" class="chat-card">
    <!-- 标题 -->
    <div class="chat-header">
      <Title :level="4" class="chat-title">
        <span class="title-dot"></span>
        智能体问答
      </Title>
      <Divider class="header-divider" />
    </div>

    <!-- 对话内容区 -->
    <div class="chat-content" ref="chatContainerRef">
      <!-- 空状态提示 -->
      <div v-if="messages.length === 0 && !isProcessing" class="empty-state">
        <Text type="secondary">点击"发送 Ask 信号"开始智能体问答流程</Text>
      </div>

      <div
        v-for="msg in messages"
        :key="msg.id"
        class="message-item"
      >
        <!-- 问智能体消息 -->
        <div v-if="msg.role === 'ask'" class="message-ask">
          <Space :size="8" align="start">
            <Tag :color="getStatusColor(msg.status)" class="agent-tag">问智能体</Tag>
            <div class="message-body">
              <Paragraph class="message-text" v-if="getAskQuestion(msg)">
                {{ getAskQuestion(msg) }}
              </Paragraph>
              <Tag v-if="getAskEntity(msg)" color="blue" style="margin-bottom: 8px">
                核心实体: {{ getAskEntity(msg) }}
              </Tag>
              <div v-if="msg.error" style="margin-top: 8px">
                <Alert :message="msg.error" type="warning" show-icon size="small" />
              </div>
              <Text type="secondary" class="message-time">{{ formatTime(msg.timestamp) }}</Text>
            </div>
          </Space>
        </div>

        <!-- 答智能体消息 -->
        <div v-if="msg.role === 'answer'" class="message-answer">
          <Space :size="8" align="start" direction="vertical" style="width: 100%">
            <Space :size="8" align="start">
              <Tag :color="getStatusColor(msg.status)" class="agent-tag">答智能体</Tag>
              <div class="message-body">
                <div class="answer-section">
                  <Text strong class="section-title">一、回复结果</Text>
                  <Paragraph class="message-text">{{ getAnswerText(msg) }}</Paragraph>
                </div>
                <div v-if="msg.error" style="margin-top: 8px">
                  <Alert :message="msg.error" type="error" show-icon size="small" />
                </div>
                <Text type="secondary" class="message-time">{{ formatTime(msg.timestamp) }}</Text>
              </div>
            </Space>

            <!-- Cypher代码块 -->
            <div v-if="getAnswerCypher(msg)" class="sql-section">
              <Card
                size="small"
                title="二、Cypher语句"
                :bordered="true"
                class="sql-card"
              >
                <pre class="sql-code"><code>{{ getAnswerCypher(msg) }}</code></pre>
              </Card>
            </div>

            <!-- 图谱更新摘要 -->
            <div v-if="getAnswerGraphSummary(msg)" class="sql-section">
              <Alert
                :message="getAnswerGraphSummary(msg)"
                type="info"
                show-icon
                size="small"
              />
            </div>

            <!-- Cypher执行步骤 -->
            <div v-if="getAnswerCypherSteps(msg).length > 0" class="sql-section">
              <Card
                size="small"
                title="三、执行详情"
                :bordered="true"
                class="sql-card"
              >
                <Collapse ghost>
                  <CollapsePanel
                    v-for="step in getAnswerCypherSteps(msg)"
                    :key="step.step"
                    :header="`步骤 ${step.step}`"
                  >
                    <template #extra>
                      <CheckCircleOutlined v-if="step.status === 'success'" style="color: #52c41a" />
                      <CloseCircleOutlined v-else style="color: #ff4d4f" />
                    </template>
                    <div class="step-content">
                      <Text strong>语句：</Text>
                      <pre class="step-cypher"><code>{{ step.cypher }}</code></pre>
                      <div v-if="step.status === 'success'" style="margin-top: 8px">
                        <Tag color="success">执行成功</Tag>
                        <Text v-if="step.result" type="secondary">{{ step.result }}</Text>
                      </div>
                      <div v-else style="margin-top: 8px">
                        <Tag color="error">执行失败</Tag>
                        <Text v-if="step.error" type="danger">{{ step.error }}</Text>
                      </div>
                    </div>
                  </CollapsePanel>
                </Collapse>
              </Card>
            </div>
          </Space>
        </div>

        <!-- 系统消息 -->
        <div v-if="msg.role === 'system'" class="message-system">
          <Alert
            :message="getSystemMessage(msg)"
            :type="msg.status === 'error' ? 'error' : msg.status === 'warning' ? 'warning' : 'info'"
            show-icon
            closable
          />
          <Text type="secondary" class="message-time" style="display: block; margin-top: 4px">
            {{ formatTime(msg.timestamp) }}
          </Text>
        </div>
      </div>

      <!-- 处理中提示 -->
      <div v-if="isProcessing" class="processing-hint">
        <Space>
          <span class="loading-dot"></span>
          <Text type="secondary">智能体处理中...</Text>
        </Space>
      </div>
    </div>

    <!-- 操作区 -->
    <div class="chat-actions">
      <Divider />
      <Space :size="12">
        <Button
          type="primary"
          @click="handleAsk"
          :loading="isProcessing"
          :disabled="isProcessing"
        >
          <template #icon>
            <SendOutlined />
          </template>
          发送 Ask 信号
        </Button>
        <Button
          danger
          @click="handleStop"
          :disabled="!isProcessing"
        >
          <template #icon>
            <StopOutlined />
          </template>
          停止
        </Button>
      </Space>
    </div>
  </Card>
</template>

<style scoped>
.chat-card {
  height: 100%;
  border-radius: 8px;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03);
  transition: box-shadow 0.3s ease;
  display: flex;
  flex-direction: column;
}

.chat-card:hover {
  box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.1);
}

.chat-card :deep(.ant-card-body) {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 24px;
}

.chat-header {
  margin-bottom: 16px;
  flex-shrink: 0;
}

.chat-title {
  margin: 0 !important;
  font-size: 16px !important;
  color: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
}

.title-dot {
  display: inline-block;
  width: 4px;
  height: 16px;
  background: #1890ff;
  border-radius: 2px;
  margin-right: 8px;
}

.header-divider {
  margin: 12px 0 0 0;
}

.chat-content {
  flex: 1;
  overflow-y: auto;
  padding-right: 8px;
  margin-bottom: 16px;
  min-height: 0;
}

.chat-content::-webkit-scrollbar {
  width: 6px;
}

.chat-content::-webkit-scrollbar-thumb {
  background: #d9d9d9;
  border-radius: 3px;
}

.chat-content::-webkit-scrollbar-thumb:hover {
  background: #bfbfbf;
}

.message-item {
  margin-bottom: 24px;
}

.message-item:last-child {
  margin-bottom: 0;
}

.agent-tag {
  flex-shrink: 0;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
}

.message-body {
  flex: 1;
}

.message-text {
  margin: 0 0 4px 0 !important;
  color: rgba(0, 0, 0, 0.85);
  font-size: 14px;
  line-height: 1.6;
}

.message-time {
  font-size: 12px;
}

.message-ask .message-text {
  color: rgba(0, 0, 0, 0.65);
}

.answer-section {
  margin-bottom: 8px;
}

.section-title {
  display: block;
  font-size: 13px;
  margin-bottom: 8px;
  color: rgba(0, 0, 0, 0.85);
}

.sql-section {
  width: 100%;
  margin-left: 32px;
}

.sql-card {
  border-color: #f0f0f0;
  background: #fafafa;
}

.sql-card :deep(.ant-card-head) {
  min-height: 36px;
  padding: 0 12px;
  background: #f5f5f5;
}

.sql-card :deep(.ant-card-head-title) {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
  padding: 8px 0;
}

.sql-card :deep(.ant-card-body) {
  padding: 12px;
}

.sql-code {
  margin: 0;
  padding: 0;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.5;
  color: #262626;
  white-space: pre;
  overflow-x: auto;
  background: transparent;
}

.sql-code::-webkit-scrollbar {
  height: 6px;
}

.sql-code::-webkit-scrollbar-thumb {
  background: #d9d9d9;
  border-radius: 3px;
}

.processing-hint {
  padding: 16px;
  text-align: center;
}

.loading-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  background: #1890ff;
  border-radius: 50%;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}

.chat-actions {
  margin-top: auto;
  flex-shrink: 0;
}

.chat-actions :deep(.ant-divider) {
  margin: 16px 0;
}

/* 空状态样式 */
.empty-state {
  padding: 40px 20px;
  text-align: center;
}

/* 系统消息样式 */
.message-system {
  margin-bottom: 16px;
}

/* 步骤内容样式 */
.step-content {
  padding: 8px 0;
}

.step-cypher {
  margin: 8px 0;
  padding: 8px 12px;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.5;
  color: #262626;
  background: #f5f5f5;
  border-radius: 4px;
  overflow-x: auto;
}

.step-cypher::-webkit-scrollbar {
  height: 6px;
}

.step-cypher::-webkit-scrollbar-thumb {
  background: #d9d9d9;
  border-radius: 3px;
}

@media (max-width: 768px) {
  .chat-card :deep(.ant-card-body) {
    height: auto;
  }

  .chat-content {
    max-height: 400px;
    flex: initial;
  }

  .sql-section {
    margin-left: 0;
  }
}
</style>

