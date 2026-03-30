import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Card, Button, Descriptions, Table, Alert, Space, Tag, Modal, Divider } from 'antd'
import { ArrowLeftOutlined, DownloadOutlined, LinkOutlined } from '@ant-design/icons'
import { ledgerAPI } from '../services/api'

const LedgerView: React.FC = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const pricingId = searchParams.get('pricingId')
  
  const [ledger, setLedger] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [tracebackVisible, setTracebackVisible] = useState(false)
  const [tracebackData, setTracebackData] = useState<any>(null)

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '项目编码',
      dataIndex: 'item_code',
      key: 'item_code',
      width: 150,
    },
    {
      title: '项目名称',
      dataIndex: 'item_name',
      key: 'item_name',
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
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: any) => (
        <Button
          type="link"
          icon={<LinkOutlined />}
          onClick={() => showTraceback(record.id)}
        >
          溯源
        </Button>
      ),
    },
  ]

  const loadLedger = async () => {
    if (!pricingId) return
    setLoading(true)
    try {
      const response = await ledgerAPI.get(parseInt(pricingId))
      setLedger(response.data)
    } catch (error) {
      console.error('加载台账失败', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLedger()
  }, [pricingId])

  const showTraceback = async (entryId: number) => {
    try {
      const response = await ledgerAPI.traceback(entryId)
      setTracebackData(response.data)
      setTracebackVisible(true)
    } catch (error) {
      console.error('加载溯源信息失败', error)
    }
  }

  const handleDownload = async (format: 'csv' | 'json') => {
    if (!pricingId) return
    try {
      const response = await ledgerAPI.download(parseInt(pricingId), format)
      const blob = new Blob([response.data.data], { 
        type: response.data.content_type 
      })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = response.data.filename
      link.click()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('下载失败', error)
    }
  }

  if (!pricingId) {
    return (
      <Card title="数据台账">
        <Alert message="请指定组价 ID" type="warning" />
      </Card>
    )
  }

  if (loading && !ledger) {
    return <div>加载中...</div>
  }

  if (!ledger || ledger.total_entries === 0) {
    return (
      <Card title="数据台账">
        <Alert 
          message="台账数据为空" 
          description="请先生成数据台账" 
          type="warning" 
          showIcon 
        />
      </Card>
    )
  }

  return (
    <div>
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} style={{ marginBottom: 16 }}>
        返回
      </Button>

      <Card 
        title="数据台账"
        extra={
          <Space>
            <Button icon={<DownloadOutlined />} onClick={() => handleDownload('csv')}>
              下载 CSV
            </Button>
            <Button icon={<DownloadOutlined />} onClick={() => handleDownload('json')}>
              下载 JSON
            </Button>
          </Space>
        }
      >
        <Descriptions column={3} bordered style={{ marginBottom: 16 }}>
          <Descriptions.Item label="组价 ID">{ledger.pricing_id}</Descriptions.Item>
          <Descriptions.Item label="条目数量">{ledger.total_entries}</Descriptions.Item>
          <Descriptions.Item label="总金额 (元)">
            <span style={{ fontSize: 18, color: '#52c41a', fontWeight: 'bold' }}>
              ¥{(ledger.total_amount / 100).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
            </span>
          </Descriptions.Item>
        </Descriptions>

        <Table
          columns={columns}
          dataSource={ledger.entries}
          rowKey="id"
          pagination={{ pageSize: 20 }}
          scroll={{ x: 1200 }}
          summary={(pageData) => {
            const totalQuantity = pageData.reduce((sum, item) => sum + (item.quantity || 0), 0)
            const totalPrice = pageData.reduce((sum, item) => sum + (item.total_price || 0), 0)
            return (
              <Table.Summary fixed>
                <Table.Summary.Row>
                  <Table.Summary.Cell index={0} colSpan={3} style={{ textAlign: 'right', fontWeight: 'bold' }}>
                    本页合计：
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={3} style={{ fontWeight: 'bold' }}>
                    {totalQuantity}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={4} />
                  <Table.Summary.Cell index={5} />
                  <Table.Summary.Cell index={6} style={{ fontWeight: 'bold', color: '#52c41a' }}>
                    ¥{(totalPrice / 100).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={7} />
                </Table.Summary.Row>
              </Table.Summary>
            )
          }}
        />
      </Card>

      {/* 数据溯源弹窗 */}
      <Modal
        title="数据溯源"
        open={tracebackVisible}
        onCancel={() => setTracebackVisible(false)}
        footer={null}
        width={600}
      >
        {tracebackData && (
          <>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="台账条目 ID">{tracebackData.entry.id}</Descriptions.Item>
              <Descriptions.Item label="项目编码">{tracebackData.entry.item_code}</Descriptions.Item>
              <Descriptions.Item label="项目名称">{tracebackData.entry.item_name}</Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">血缘关系</Divider>

            {tracebackData.lineage.length > 0 ? (
              <Table
                dataSource={tracebackData.lineage}
                rowKey="source_id"
                pagination={false}
                size="small"
                columns={[
                  {
                    title: '来源类型',
                    dataIndex: 'source_type',
                    key: 'source_type',
                    render: (type: string) => <Tag>{type}</Tag>,
                  },
                  {
                    title: '来源 ID',
                    dataIndex: 'source_id',
                    key: 'source_id',
                  },
                  {
                    title: '关系类型',
                    dataIndex: 'relation_type',
                    key: 'relation_type',
                    render: (type: string) => {
                      const typeMap: Record<string, string> = {
                        derived_from: '来源于',
                        updated_from: '更新自',
                        merged_into: '合并至',
                      }
                      return typeMap[type] || type
                    },
                  },
                ]}
              />
            ) : (
              <Alert message="暂无血缘记录" type="info" showIcon />
            )}
          </>
        )}
      </Modal>
    </div>
  )
}

export default LedgerView
