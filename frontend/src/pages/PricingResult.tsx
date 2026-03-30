import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Card, Button, Descriptions, Spin, Alert, Table, Divider, Space, Tag } from 'antd'
import { ArrowLeftOutlined, DatabaseOutlined } from '@ant-design/icons'
import { pricingAPI, ledgerAPI } from '../services/api'

const PricingResult: React.FC = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const pricingId = searchParams.get('pricingId')
  
  const [pricing, setPricing] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [ledgerGenerating, setLedgerGenerating] = useState(false)

  const loadPricing = async () => {
    if (!pricingId) return
    setLoading(true)
    try {
      const response = await pricingAPI.get(parseInt(pricingId))
      setPricing(response.data)
    } catch (error) {
      console.error('加载组价结果失败', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPricing()
    // 轮询：如果状态是 pending 或 processing，每 5 秒刷新一次
    const interval = setInterval(() => {
      if (pricing && ['pending', 'processing'].includes(pricing.status)) {
        loadPricing()
      }
    }, 5000)
    return () => clearInterval(interval)
  }, [pricingId])

  const handleGenerateLedger = async () => {
    if (!pricingId) return
    setLedgerGenerating(true)
    try {
      await ledgerAPI.generate(parseInt(pricingId))
      message.success('数据台账生成成功！')
      setTimeout(() => {
        navigate(`/ledger?pricingId=${pricingId}`)
      }, 1000)
    } catch (error: any) {
      message.error(`台账生成失败：${error.response?.data?.detail || error.message}`)
    } finally {
      setLedgerGenerating(false)
    }
  }

  if (!pricingId) {
    return (
      <Card>
        <Alert message="请指定组价 ID" type="warning" />
      </Card>
    )
  }

  if (loading && !pricing) {
    return <Spin tip="加载中..." />
  }

  if (!pricing) {
    return (
      <Card>
        <Alert message="组价记录不存在" type="error" />
      </Card>
    )
  }

  const statusColorMap: Record<string, string> = {
    pending: 'default',
    processing: 'processing',
    completed: 'success',
    failed: 'error',
  }

  // 组价数据表格
  const pricingColumns = [
    {
      title: '项目编码',
      dataIndex: 'code',
      key: 'code',
      width: 150,
    },
    {
      title: '项目名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100,
      align: 'right' as const,
    },
    {
      title: '单位',
      dataIndex: 'unit',
      key: 'unit',
      width: 80,
    },
    {
      title: '单价 (元)',
      dataIndex: 'unit_price',
      key: 'unit_price',
      width: 120,
      align: 'right' as const,
      render: (price: number) => (price / 100).toFixed(2),
    },
    {
      title: '合价 (元)',
      dataIndex: 'total_price',
      key: 'total_price',
      width: 120,
      align: 'right' as const,
      render: (price: number) => (price / 100).toFixed(2),
    },
  ]

  const pricingItems = pricing.pricing_data?.items || []

  return (
    <div>
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} style={{ marginBottom: 16 }}>
        返回
      </Button>

      <Card title="智能组价结果">
        <Descriptions column={2} bordered>
          <Descriptions.Item label="组价 ID">{pricing.id}</Descriptions.Item>
          <Descriptions.Item label="提取 ID">{pricing.extraction_id}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={statusColorMap[pricing.status]}>{pricing.status}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="总金额 (元)">
            <span style={{ fontSize: 18, color: '#1890ff', fontWeight: 'bold' }}>
              ¥{(pricing.total_amount / 100).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
            </span>
          </Descriptions.Item>
          <Descriptions.Item label="创建时间">
            {new Date(pricing.created_at).toLocaleString('zh-CN')}
          </Descriptions.Item>
        </Descriptions>

        <Divider />

        {pricing.status === 'completed' ? (
          <>
            {pricing.kg_matches && pricing.kg_matches.length > 0 && (
              <>
                <h3>知识图谱匹配结果</h3>
                <Alert
                  message={`成功匹配 ${pricing.kg_matches.length} 条定额记录`}
                  type="success"
                  showIcon
                  style={{ marginBottom: 16 }}
                />
              </>
            )}

            <h3>组价明细</h3>
            <Table
              columns={pricingColumns}
              dataSource={pricingItems}
              rowKey="code"
              pagination={false}
              size="small"
              summary={(pageData) => {
                const total = pageData.reduce((sum, item) => sum + (item.total_price || 0), 0)
                return (
                  <Table.Summary fixed>
                    <Table.Summary.Row>
                      <Table.Summary.Cell index={0} colSpan={5} style={{ textAlign: 'right', fontWeight: 'bold' }}>
                        合计：
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={5} style={{ fontWeight: 'bold', color: '#1890ff' }}>
                        ¥{(total / 100).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                  </Table.Summary>
                )
              }}
            />

            <Divider />

            <Space>
              <Button
                type="primary"
                icon={<DatabaseOutlined />}
                onClick={handleGenerateLedger}
                loading={ledgerGenerating}
              >
                生成数据台账
              </Button>
            </Space>
          </>
        ) : pricing.status === 'failed' ? (
          <Alert message="组价失败" type="error" showIcon />
        ) : (
          <Alert
            message="组价进行中"
            description="系统正在调用知识图谱进行智能匹配和价格计算..."
            type="info"
            showIcon
          />
        )}
      </Card>
    </div>
  )
}

export default PricingResult
