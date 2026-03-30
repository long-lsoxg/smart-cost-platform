import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import { Layout, Menu, theme } from 'antd'
import {
  FileImageOutlined,
  TableOutlined,
  CalculatorOutlined,
  DatabaseOutlined,
} from '@ant-design/icons'
import DrawingList from './pages/DrawingList'
import DrawingDetail from './pages/DrawingDetail'
import ExtractionResult from './pages/ExtractionResult'
import PricingResult from './pages/PricingResult'
import LedgerView from './pages/LedgerView'

const { Header, Content, Sider } = Layout

const App: React.FC = () => {
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken()

  const menuItems = [
    {
      key: '1',
      icon: <FileImageOutlined />,
      label: <Link to="/">图纸管理</Link>,
    },
    {
      key: '2',
      icon: <TableOutlined />,
      label: <Link to="/extraction">工程量提取</Link>,
    },
    {
      key: '3',
      icon: <CalculatorOutlined />,
      label: <Link to="/pricing">智能组价</Link>,
    },
    {
      key: '4',
      icon: <DatabaseOutlined />,
      label: <Link to="/ledger">数据台账</Link>,
    },
  ]

  return (
    <Router>
      <Layout style={{ minHeight: '100vh' }}>
        <Sider collapsible>
          <div style={{ 
            height: 32, 
            margin: 16, 
            background: 'rgba(255, 255, 255, 0.2)',
            borderRadius: 6,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 'bold'
          }}>
            🐣 智能造价平台
          </div>
          <Menu theme="dark" mode="inline" defaultSelectedKeys={['1']} items={menuItems} />
        </Sider>
        <Layout>
          <Header style={{ padding: '0 16px', background: colorBgContainer }}>
            <h2 style={{ margin: 0, lineHeight: '64px' }}>智能造价编制平台</h2>
          </Header>
          <Content style={{ margin: '16px' }}>
            <div
              style={{
                padding: 24,
                minHeight: 360,
                background: colorBgContainer,
                borderRadius: borderRadiusLG,
              }}
            >
              <Routes>
                <Route path="/" element={<DrawingList />} />
                <Route path="/drawing/:id" element={<DrawingDetail />} />
                <Route path="/extraction" element={<ExtractionResult />} />
                <Route path="/pricing" element={<PricingResult />} />
                <Route path="/ledger" element={<LedgerView />} />
              </Routes>
            </div>
          </Content>
        </Layout>
      </Layout>
    </Router>
  )
}

export default App
