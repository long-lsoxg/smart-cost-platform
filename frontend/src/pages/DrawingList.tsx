import { useState } from 'react'
import { Card, Button, Table, Upload, message, Modal, Input } from 'antd'
import { UploadOutlined, PlusOutlined, EyeOutlined } from '@ant-design/icons'
import type { UploadFile } from 'antd'
import { drawingsAPI } from '../services/api'
import { useNavigate } from 'react-router-dom'

const DrawingList: React.FC = () => {
  const navigate = useNavigate()
  const [drawings, setDrawings] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [drawingName, setDrawingName] = useState('')
  const [fileList, setFileList] = useState<UploadFile[]>([])

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '图纸名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '文件类型',
      dataIndex: 'file_type',
      key: 'file_type',
      width: 100,
    },
    {
      title: '文件大小',
      dataIndex: 'file_size',
      key: 'file_size',
      width: 120,
      render: (size: number) => `${(size / 1024 / 1024).toFixed(2)} MB`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const statusMap: Record<string, string> = {
          uploading: '上传中',
          processing: '处理中',
          ready: '就绪',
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
          icon={<EyeOutlined />}
          onClick={() => navigate(`/drawing/${record.id}`)}
        >
          查看
        </Button>
      ),
    },
  ]

  const handleUpload = async () => {
    if (!drawingName || fileList.length === 0) {
      message.error('请填写图纸名称并选择文件')
      return
    }

    setUploading(true)
    try {
      const response = await drawingsAPI.upload(fileList[0].originFileObj!, drawingName)
      message.success('图纸上传成功！')
      setIsModalOpen(false)
      setDrawingName('')
      setFileList([])
      loadDrawings()
    } catch (error: any) {
      message.error(`上传失败：${error.response?.data?.detail || error.message}`)
    } finally {
      setUploading(false)
    }
  }

  const loadDrawings = async () => {
    setLoading(true)
    try {
      const response = await drawingsAPI.list(0, 100)
      setDrawings(response.data.items)
    } catch (error) {
      message.error('加载图纸列表失败')
    } finally {
      setLoading(false)
    }
  }

  useState(() => {
    loadDrawings()
  })

  return (
    <div>
      <Card
        title="图纸管理"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setIsModalOpen(true)}
          >
            上传图纸
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={drawings}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title="上传图纸"
        open={isModalOpen}
        onOk={handleUpload}
        onCancel={() => {
          setIsModalOpen(false)
          setDrawingName('')
          setFileList([])
        }}
        confirmLoading={uploading}
      >
        <div style={{ marginBottom: 16 }}>
          <Input
            placeholder="请输入图纸名称"
            value={drawingName}
            onChange={(e) => setDrawingName(e.target.value)}
            addonBefore="图纸名称"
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
        <div style={{ marginTop: 8, color: '#999', fontSize: 12 }}>
          支持格式：PDF, DWG, JPG, PNG (最大 100MB)
        </div>
      </Modal>
    </div>
  )
}

export default DrawingList
