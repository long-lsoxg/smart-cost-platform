/**
 * API 服务封装
 */
import axios from 'axios'

const API_BASE_URL = '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
})

// 图纸管理 API
export const drawingsAPI = {
  // 上传图纸
  upload: (file: File, name: string) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('name', name)
    return api.post('/drawings/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  
  // 获取图纸列表
  list: (skip = 0, limit = 10) => 
    api.get('/drawings/', { params: { skip, limit } }),
  
  // 获取图纸详情
  get: (id: number) => 
    api.get(`/drawings/${id}`),
  
  // 上传新版本
  createVersion: (drawingId: number, file: File, changeDescription?: string) => {
    const formData = new FormData()
    formData.append('file', file)
    if (changeDescription) {
      formData.append('change_description', changeDescription)
    }
    return api.post(`/drawings/${drawingId}/versions`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  
  // 版本对比
  compare: (drawingId: number, version1: number, version2: number) =>
    api.get(`/drawings/${drawingId}/compare`, {
      params: { version1, version2 },
    }),
}

// 工程量提取 API
export const extractionAPI = {
  // 启动提取
  extract: (drawingId: number, versionId?: number, formatTemplate = 'default') =>
    api.post('/extraction/extract', null, {
      params: { drawing_id: drawingId, version_id: versionId, format_template: formatTemplate },
    }),
  
  // 获取提取结果
  get: (extractionId: number) =>
    api.get(`/extraction/${extractionId}`),
  
  // 获取图纸的所有提取记录
  getByDrawing: (drawingId: number) =>
    api.get(`/extraction/drawing/${drawingId}`),
}

// 智能组价 API
export const pricingAPI = {
  // 启动组价
  compose: (extractionId: number) =>
    api.post('/pricing/compose', null, {
      params: { extraction_id: extractionId },
    }),
  
  // 获取组价结果
  get: (pricingId: number) =>
    api.get(`/pricing/${pricingId}`),
}

// 数据台账 API
export const ledgerAPI = {
  // 生成台账
  generate: (pricingId: number) =>
    api.post(`/ledger/generate/${pricingId}`),
  
  // 获取台账
  get: (pricingId: number) =>
    api.get(`/ledger/${pricingId}`),
  
  // 下载台账
  download: (pricingId: number, format = 'csv') =>
    api.get(`/ledger/${pricingId}/download`, {
      params: { format },
    }),
  
  // 数据溯源
  traceback: (entryId: number) =>
    api.get(`/ledger/traceback/${entryId}`),
}

export default api
