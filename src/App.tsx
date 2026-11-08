import { useState, useCallback } from 'react'
import {
  Layout,
  Typography,
  Nav,
  Avatar,
  Space,
  Tag,
  Divider,
} from '@douyinfe/semi-ui'
import { IconInfoCircle } from '@douyinfe/semi-icons'
import SemiThemer from './components/SemiThemer'
import UptimeRobot from './components/UptimeRobot'
import type { Monitor } from './types/monitor'
import { Config } from '../Data'

const { Header, Footer, Content } = Layout
const { Text, Title } = Typography

const App = () => {

  const [monitors, setMonitors] = useState<Monitor[]>([])

  const handleUpdate = useCallback((list: Monitor[]) => {
    setMonitors((prev) => {
      const ids = new Set(prev.map((m) => m.id))
      const added = list.filter((m) => !ids.has(m.id))
      return added.length ? [...prev, ...added] : prev
    })
  }, [])

  const okCount = monitors.filter((m) => m.status === 'ok').length
  const downCount = monitors.filter((m) => m.status === 'down').length
  const totalCount = monitors.length

  return (
    <Layout className="app-layout">
      <Header className="app-header">
        <Nav
          mode="horizontal"
          header={{
            logo: (
              <Avatar
                src="/favicon.png"
                size="default"
                shape="square"
                alt="图标"
                style={{ borderRadius: 8 }}
              />
            ),
            text: (
              <Space spacing={8} align="center">
                <span className="app-title">网站状态</span>
                {totalCount > 0 && (
                  <Tag size="small" color={downCount > 0 ? 'red' : 'green'} type="light">
                    {downCount > 0 ? `${downCount} 异常` : '全部正常'}
                  </Tag>
                )}
              </Space>
            ),
          }}
          footer={
            <Space spacing={8}>
              <SemiThemer />
            </Space>
          }
        />
      </Header>

      <Layout className="app-body">

        <Content className="app-content">
          <div className="contents">
            <div className="page-header">
              <div className="page-header-left">
                <Title heading={3} style={{ margin: 0 }}>
                  服务监控
                </Title>
                <Text type="tertiary" size="small">
                  基于 UptimeRobot 实时数据 · 最近 {Config.CountDays} 天
                </Text>
              </div>

              {totalCount > 0 && (
                <Space spacing={12} className="overview-stats">
                  <div className="stat-item">
                    <Text type="tertiary" size="small">
                      总计
                    </Text>
                    <Text strong style={{ fontSize: 20 }}>
                      {totalCount}
                    </Text>
                  </div>
                  <Divider layout="vertical" style={{ height: 32 }} />
                  <div className="stat-item">
                    <Text type="tertiary" size="small">
                      正常
                    </Text>
                    <Text strong style={{ fontSize: 20, color: 'var(--semi-color-success)' }}>
                      {okCount}
                    </Text>
                  </div>
                  <Divider layout="vertical" style={{ height: 32 }} />
                  <div className="stat-item">
                    <Text type="tertiary" size="small">
                      异常
                    </Text>
                    <Text
                      strong
                      style={{
                        fontSize: 20,
                        color:
                          downCount > 0
                            ? 'var(--semi-color-danger)'
                            : 'var(--semi-color-text-2)',
                      }}
                    >
                      {downCount}
                    </Text>
                  </div>
                </Space>
              )}
            </div>

            <div className="monitor-list">
              {Config.ApiKeys.map((apiKey) => (
                <UptimeRobot key={apiKey} apikey={apiKey} onUpdate={handleUpdate} />
              ))}
            </div>
          </div>

          <Footer className="app-footer">
            <div className="footer-inner">
              <Space spacing={4} wrap>
                <Text type="tertiary" size="small">
                  Copyright © 2020-{new Date().getFullYear()}
                </Text>
                <Text link={{ href: 'https://jixiejidiguan.top/' }} underline size="small">
                  画的<span className="Highlight">个人记录</span>
                </Text>
                <Text type="tertiary" size="small">
                  . All Rights Reserved.
                </Text>
              </Space>
              <Space spacing={4} align="center">
                <IconInfoCircle style={{ color: 'var(--semi-color-text-2)', fontSize: 14 }} />
                <Text type="tertiary" size="small">
                  数据来源
                </Text>
                <Text
                  link={{ href: 'https://dashboard.uptimerobot.com/' }}
                  underline
                  size="small"
                >
                  UptimeRobot API
                </Text>
              </Space>
            </div>
          </Footer>
        </Content>
      </Layout>
    </Layout>
  )
}

export default App
