import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Card, Button, Descriptions, Spin, Alert, Space, Divider, Tag } from 'antd'
import { ArrowLeftOutlined, CalculatorOutlined } from '@ant-design/icons'
import { extractionAPI, pricingAPI } from '../services/api'

const ExtractionResult: React.FC = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const extractionId = searchParams.get('extractionId')
  
  const [extraction, setExtraction] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [pricingCreating, setPricingCreating] = useState(false)

  const loadExtraction = async () => {
    if (!extractionId) return
    setLoading(true)
    try {
      const response = await extractionAPI.get(parseInt(extractionId))
      setExtraction(response.data)
    } catch (error) {
      console.error('加载提取结果失败', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadExtraction()
    // 轮询：如果状态是 pending 或 processing，每 5 秒刷新一次
    const interval = setInterval(() => {
      if (extraction && ['pending', 'processing'].includes(extraction.status)) {
        loadExtraction()
      }
    }, 5000)
    return () => clearInterval(interval)
  }, [extractionId])

  const handleCreatePricing = async () => {
    if (!extractionId) return
    setPricingCreating(true)
    try {
      const response = await pricingAPI.compose(parseInt(extractionId))
      const pricingId = response.data.pricing_id
      message.success('智能组价任务已启动！')
      setTimeout(() => {
        navigate(`/pricing?pricingId=${pricingId}`)
      }, 1000)
    } catch (error: any) {
      message.error(`组价失败：${error.response?.data?.detail || error.message}`)
    } finally {
      setPricingCreating(false)
    }
  }

  if (!extractionId) {
    return (
      <Card>
        <Alert message="请指定提取 ID" type="warning" />
      </Card>
    )
  }

  if (loading && !extraction) {
    return <Spin tip="加载中..." />
  }

  if (!extraction) {
    return (
      <Card>
        <Alert message="提取记录不存在" type="error" />
      </Card>
    )
  }

  const statusColorMap: Record<string, string> = {
    pending: 'default',
    processing: 'processing',
    completed: 'success',
    failed: 'error',
  }

  return (
    <div>
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} style={{ marginBottom: 16 }}>
        返回
      </Button>

      <Card title="工程量提取结果">
        <Descriptions column={2} bordered>
          <Descriptions.Item label="提取 ID">{extraction.id}</Descriptions.Item>
          <Descriptions.Item label="图纸 ID">{extraction.drawing_id}</Descriptions.Item>
          <Descriptions.Item label="版本 ID">{extraction.version_id || '-'}</Descriptions.Item>
          <Descriptions.Item label="提取类型">{extraction.extraction_type}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={statusColorMap[extraction.status]}>{extraction.status}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="创建时间">
            {new Date(extraction.created_at).toLocaleString('zh-CN')}
          </Descriptions.Item>
          {extraction.completed_at && (
            <Descriptions.Item label="完成时间">
              {new Date(extraction.completed_at).toLocaleString('zh-CN')}
            </Descriptions.Item>
          )}
        </Descriptions>

        <Divider />

        {extraction.status === 'completed' ? (
          <>
            <h3>提取的数据</h3>
            <pre style={{ 
              background: '#f5f5f5', 
              padding: 16, 
              borderRadius: 4, 
              overflow: 'auto',
              maxHeight: 400
            }}>
              {JSON.stringify(extraction.extracted_data, null, 2)}
            </pre>

            <Divider />

            <Space>
              <Button
                type="primary"
                icon={<CalculatorOutlined />}
                onClick={handleCreatePricing}
                loading={pricingCreating}
              >
                启动智能组价
              </Button>
            </Space>
          </>
        ) : extraction.status === 'failed' ? (
          <Alert
            message="提取失败"
            description={extraction.api_call_log?.error || '未知错误'}
            type="error"
            showIcon
          />
        ) : (
          <Alert
            message="提取进行中"
            description="请稍等，系统正在处理工程量提取任务..."
            type="info"
            showIcon
          />
        )}
      </Card>
    </div>
  )
}

export default ExtractionResult
