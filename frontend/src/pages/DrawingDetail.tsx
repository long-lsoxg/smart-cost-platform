import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Descriptions, Button, Table, Upload, message, Modal, Input, Space, Divider } from 'antd'
import { ArrowLeftOutlined, UploadOutlined, PlusOutlined, ThunderboltOutlined } from '@ant-design/icons'
import type { UploadFile } from 'antd'
import { drawingsAPI, extractionAPI } from '../services/api'

const DrawingDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [drawing, setDrawing] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [isVersionModalOpen, setIsVersionModalOpen] = useState(false)
  const [isExtractModalOpen, setIsExtractModalOpen] = useState(false)
  const [fileList, setFileList] = useState<UploadFile[]>([])
  const [changeDescription, setChangeDescription] = useState('')
  const [uploading, setUploading] = useState(false)
  const [extracting, setExtracting] = useState(false)

  const versionColumns = [
    {
      title: '版本号',
      dataIndex: 'version_number',
      key: 'version_number',
      width: 100,
      render: (v: number) => `v${v}`,
    },
    {
      title: '变更说明',
      dataIndex: 'change_description',
      key: 'change_description',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (date: string) => new Date(date).toLocaleString('zh-CN'),
    },
  ]

  const extractionColumns = [
    {
      title: '提取 ID',
      dataIndex: 'id',
      key: 'id',
      width: 100,
    },
    {
      title: '版本',
      dataIndex: 'version_id',
      key: 'version_id',
      width: 80,
      render: (v: number) => v ? `v${v}` : '-',
    },
    {
      title: '类型',
      dataIndex: 'extraction_type',
      key: 'extraction_type',
      width: 100,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const statusMap: Record<string, string> = {
          pending: '待处理',
          processing: '处理中',
          completed: '已完成',
          failed: '失败',
        }
        return statusMap[status] || status
      },
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (date: string) => new Date(date).toLocaleString('zh-CN'),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: any) => (
        <Button
          type="link"
          onClick={() => navigate(`/extraction?extractionId=${record.id}`)}
        >
          查看结果
        </Button>
      ),
    },
  ]

  const loadDrawing = async () => {
    if (!id) return
    setLoading(true)
    try {
      const response = await drawingsAPI.get(parseInt(id))
      setDrawing(response.data)
    } catch (error) {
      message.error('加载图纸详情失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDrawing()
  }, [id])

  const handleVersionUpload = async () => {
    if (fileList.length === 0) {
      message.error('请选择文件')
      return
    }

    setUploading(true)
    try {
      await drawingsAPI.createVersion(
        parseInt(id!),
        fileList[0].originFileObj!,
        changeDescription
      )
      message.success('新版本上传成功！')
      setIsVersionModalOpen(false)
      setFileList([])
      setChangeDescription('')
      loadDrawing()
    } catch (error: any) {
      message.error(`上传失败：${error.response?.data?.detail || error.message}`)
    } finally {
      setUploading(false)
    }
  }

  const handleExtraction = async () => {
    setExtracting(true)
    try {
      const response = await extractionAPI.extract(parseInt(id!))
      message.success('工程量提取任务已启动！')
      setIsExtractModalOpen(false)
      // 可以轮询查看提取进度
    } catch (error: any) {
      message.error(`提取失败：${error.response?.data?.detail || error.message}`)
    } finally {
      setExtracting(false)
    }
  }

  if (loading || !drawing) {
    return <div>加载中...</div>
  }

  return (
    <div>
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/')} style={{ marginBottom: 16 }}>
        返回列表
      </Button>

      <Card title="图纸详情" style={{ marginBottom: 16 }}>
        <Descriptions column={2} bordered>
          <Descriptions.Item label="图纸名称">{drawing.name}</Descriptions.Item>
          <Descriptions.Item label="文件类型">{drawing.file_type}</Descriptions.Item>
          <Descriptions.Item label="文件大小">{(drawing.file_size / 1024 / 1024).toFixed(2)} MB</Descriptions.Item>
          <Descriptions.Item label="状态">{drawing.status}</Descriptions.Item>
          <Descriptions.Item label="创建时间">
            {new Date(drawing.created_at).toLocaleString('zh-CN')}
          </Descriptions.Item>
        </Descriptions>

        <Divider />

        <Space>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setIsVersionModalOpen(true)}
          >
            上传新版本
          </Button>
          <Button
            type="primary"
            icon={<ThunderboltOutlined />}
            onClick={() => setIsExtractModalOpen(true)}
          >
            工程量提取
          </Button>
        </Space>
      </Card>

      <Card title="版本历史" style={{ marginBottom: 16 }}>
        <Table
          columns={versionColumns}
          dataSource={drawing.versions || []}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>

      <Card title="工程量提取记录">
        <Table
          columns={extractionColumns}
          dataSource={drawing.extractions || []}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>

      {/* 上传新版本弹窗 */}
      <Modal
        title="上传新版本"
        open={isVersionModalOpen}
        onOk={handleVersionUpload}
        onCancel={() => {
          setIsVersionModalOpen(false)
          setFileList([])
          setChangeDescription('')
        }}
        confirmLoading={uploading}
      >
        <div style={{ marginBottom: 16 }}>
          <Input.TextArea
            placeholder="请输入变更说明（可选）"
            value={changeDescription}
            onChange={(e) => setChangeDescription(e.target.value)}
            rows={3}
          />
        </div>
        <Upload
          maxCount={1}
          fileList={fileList}
          onChange={({ fileList }) => setFileList(fileList)}
          beforeUpload={() => false}
        >
          <Button icon={<UploadOutlined />}>选择文件</Button>
        </Upload>
      </Modal>

      {/* 工程量提取弹窗 */}
      <Modal
        title="工程量提取"
        open={isExtractModalOpen}
        onOk={handleExtraction}
        onCancel={() => setIsExtractModalOpen(false)}
        confirmLoading={extracting}
      >
        <p>将调用工程量提取 API 从图纸中提取表格数据。</p>
        <p style={{ color: '#999' }}>提取完成后可以在下方查看结果。</p>
      </Modal>
    </div>
  )
}

export default DrawingDetail
