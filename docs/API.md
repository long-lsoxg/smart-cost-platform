# 智能造价编制平台 API 文档

## 基础信息

- **Base URL**: `http://localhost:8000/api`
- **认证方式**: JWT Token（待实现）
- **数据格式**: JSON

---

## 1. 图纸管理 API

### 1.1 上传图纸

**POST** `/drawings/upload`

**请求参数**:
- `file` (FormData): 图纸文件 (PDF/DWG/IMG)
- `name` (Query): 图纸名称

**响应示例**:
```json
{
  "id": 1,
  "name": "某公路标段图纸",
  "status": "processing",
  "version": 1,
  "message": "图纸上传成功，正在处理"
}
```

### 1.2 获取图纸列表

**GET** `/drawings/`

**查询参数**:
- `skip`: 跳过数量 (默认 0)
- `limit`: 返回数量 (默认 10)

### 1.3 获取图纸详情

**GET** `/drawings/{drawing_id}`

**响应示例**:
```json
{
  "id": 1,
  "name": "某公路标段图纸",
  "file_type": "PDF",
  "file_size": 10485760,
  "status": "ready",
  "created_at": "2026-03-14T10:00:00Z",
  "versions": [
    {
      "id": 1,
      "version_number": 1,
      "change_description": "初始版本",
      "status": "published",
      "created_at": "2026-03-14T10:00:00Z"
    }
  ]
}
```

### 1.4 上传新版本

**POST** `/drawings/{drawing_id}/versions`

**请求参数**:
- `file` (FormData): 新版本文件
- `change_description` (Query): 变更说明

### 1.5 版本对比

**GET** `/drawings/{drawing_id}/compare`

**查询参数**:
- `version1`: 版本 1 号
- `version2`: 版本 2 号

---

## 2. 工程量提取 API

### 2.1 启动提取

**POST** `/extraction/extract`

**查询参数**:
- `drawing_id`: 图纸 ID
- `version_id`: 版本 ID (可选)
- `format_template`: 格式模板 (默认 "default")

**响应示例**:
```json
{
  "extraction_id": 1,
  "status": "pending",
  "message": "工程量提取任务已启动"
}
```

### 2.2 获取提取结果

**GET** `/extraction/{extraction_id}`

**响应示例**:
```json
{
  "id": 1,
  "drawing_id": 1,
  "status": "completed",
  "extraction_type": "表格",
  "extracted_data": {
    "items": [...]
  },
  "created_at": "2026-03-14T10:05:00Z",
  "completed_at": "2026-03-14T10:06:00Z"
}
```

---

## 3. 智能组价 API

### 3.1 启动组价

**POST** `/pricing/compose`

**查询参数**:
- `extraction_id`: 提取记录 ID

**响应示例**:
```json
{
  "pricing_id": 1,
  "status": "pending",
  "message": "智能组价任务已启动"
}
```

### 3.2 获取组价结果

**GET** `/pricing/{pricing_id}`

**响应示例**:
```json
{
  "id": 1,
  "extraction_id": 1,
  "pricing_data": {
    "items": [
      {
        "code": "01001",
        "name": "路基土方",
        "quantity": 1000,
        "unit": "m³",
        "unit_price": 5000,
        "total_price": 5000000
      }
    ],
    "total_amount": 5000000
  },
  "kg_matches": [...],
  "total_amount": 5000000,
  "status": "completed",
  "created_at": "2026-03-14T10:10:00Z"
}
```

---

## 4. 数据台账 API

### 4.1 生成台账

**POST** `/ledger/generate/{pricing_id}`

### 4.2 获取台账

**GET** `/ledger/{pricing_id}`

**响应示例**:
```json
{
  "pricing_id": 1,
  "total_entries": 100,
  "total_amount": 5000000,
  "entries": [
    {
      "id": 1,
      "item_code": "01001",
      "item_name": "路基土方",
      "quantity": 1000,
      "unit": "m³",
      "unit_price": 5000,
      "total_price": 5000000
    }
  ]
}
```

### 4.3 下载台账

**GET** `/ledger/{pricing_id}/download`

**查询参数**:
- `format`: 格式 (csv/json)

### 4.4 数据溯源

**GET** `/ledger/traceback/{entry_id}`

**响应示例**:
```json
{
  "entry": {
    "id": 1,
    "item_code": "01001",
    "item_name": "路基土方",
    "source_trace": {
      "pricing_id": 1,
      "extraction_id": 1
    }
  },
  "lineage": [
    {
      "source_type": "extraction",
      "source_id": 1,
      "relation_type": "derived_from",
      "metadata": {}
    }
  ]
}
```

---

## 错误响应

所有 API 错误统一返回格式:

```json
{
  "detail": "错误描述信息"
}
```

常见 HTTP 状态码:
- `200`: 成功
- `400`: 请求参数错误
- `404`: 资源不存在
- `500`: 服务器内部错误
