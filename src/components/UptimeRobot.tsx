import { useEffect, useState } from 'react'
import {
  Card,
  Empty,
  Spin,
  Tooltip,
  Typography,
  Tag,
  Space,
  Progress,
  Divider,
  Button,
} from '@douyinfe/semi-ui'
import {
  IllustrationFailure,
  IllustrationNoContent,
  IllustrationFailureDark,
  IllustrationNoContentDark,
} from '@douyinfe/semi-illustrations'
import {
  IconTickCircle,
  IconAlertTriangle,
  IconHelpCircle,
  IconLink,
  IconExternalOpen,
} from '@douyinfe/semi-icons'
import dayjs from 'dayjs'
import { formatDuration } from './Helper'
import { GetMonitors } from './UpRobot'
import { Config } from '../../Data'

interface Monitor {
  id: number
  name: string
  url: string
  average: string
  daily: Array<{
    date: dayjs.Dayjs
    uptime: string
    down: { times: number; duration: number }
  }>
  total: { times: number; duration: number }
  status: 'ok' | 'down' | 'unknow'
}

const statusConfig = {
  ok: {
    label: '正常',
    color: 'green' as const,
    icon: <IconTickCircle />,
    textColor: 'var(--semi-color-success)',
  },
  down: {
    label: '无法访问',
    color: 'red' as const,
    icon: <IconAlertTriangle />,
    textColor: 'var(--semi-color-danger)',
  },
  unknow: {
    label: '未知',
    color: 'grey' as const,
    icon: <IconHelpCircle />,
    textColor: 'var(--semi-color-text-2)',
  },
}

function UptimeRobot({
  apikey,
  onUpdate,
}: {
  apikey: string
  onUpdate?: (monitors: Monitor[]) => void
}) {
  const { CountDays, ShowLink } = Config
  const [monitors, setMonitors] = useState<Monitor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await GetMonitors(apikey, CountDays)
        setMonitors(data)
        onUpdate?.(data)
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : '获取监控数据失败'
        console.error('Error fetching monitors:', err)
        setError(errorMessage)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [apikey, CountDays, onUpdate])

  if (loading) {
    return (
      <Card className="monitor-card loading-card" bodyStyle={{ padding: 48 }}>
        <div className="loading-wrapper">
          <Spin size="large" tip="正在获取监控数据..." />
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="monitor-card">
        <Empty
          image={<IllustrationFailure style={{ width: 140, height: 140 }} />}
          darkModeImage={<IllustrationFailureDark style={{ width: 140, height: 140 }} />}
          title="加载失败"
          description={error}
        />
      </Card>
    )
  }

  if (monitors.length === 0) {
    return (
      <Card className="monitor-card">
        <Empty
          image={<IllustrationNoContent style={{ width: 140, height: 140 }} />}
          darkModeImage={<IllustrationNoContentDark style={{ width: 140, height: 140 }} />}
          title="暂无监控数据"
          description="当前 API Key 下没有可用的监控项"
        />
      </Card>
    )
  }

  return (
    <>
      {monitors.map((monitor) => {
        const displayDaily = [...(monitor.daily || [])].reverse()
        const avg = parseFloat(monitor.average) || 0
        const cfg = statusConfig[monitor.status] || statusConfig.unknow

        const timelineItems = displayDaily.map((data) => {
          const uptime = parseFloat(data.uptime)
          let tip = `${data.date.format('YYYY-MM-DD')}`

          if (uptime >= 100) {
            tip += ` · 可用率 ${data.uptime}%`
          } else if (uptime <= 0 && data.down.times === 0) {
            tip += ' · 无数据'
          } else {
            tip += ` · 故障 ${data.down.times} 次，累计 ${formatDuration(data.down.duration)}，可用率 ${data.uptime}%`
          }

          let bgColor = 'var(--semi-color-fill-2)'
          if (uptime > 0 || data.down.times > 0) {
            if (uptime >= 100) bgColor = 'var(--semi-color-success)'
            else if (uptime >= 99) bgColor = 'var(--semi-color-warning)'
            else bgColor = 'var(--semi-color-danger)'
          }

          return (
            <Tooltip key={data.date.format('YYYYMMDD')} content={tip} position="top">
              <span className="uptime-bar" style={{ backgroundColor: bgColor }} />
            </Tooltip>
          )
        })

        const summaryText = monitor.total?.times
          ? `最近 ${CountDays} 天故障 ${monitor.total.times} 次 · 累计 ${formatDuration(monitor.total.duration)}`
          : `最近 ${CountDays} 天运行平稳`

        const oldestDate =
          monitor.daily?.length > 0
            ? monitor.daily[monitor.daily.length - 1].date.format('MM-DD')
            : ''

        return (
          <Card
            key={monitor.id}
            className="monitor-card"
            shadows="hover"
            bordered
            headerLine={false}
            title={
              <div className="card-title-row">
                <Space spacing={10} align="center">
                  <span className="status-dot" style={{ backgroundColor: cfg.textColor }} />
                  {ShowLink ? (
                    <Typography.Title
                      heading={5}
                      style={{ margin: 0, fontWeight: 600 }}
                      link={{ href: monitor.url, target: '_blank' }}
                    >
                      {monitor.name}
                    </Typography.Title>
                  ) : (
                    <Typography.Title heading={5} style={{ margin: 0, fontWeight: 600 }}>
                      {monitor.name}
                    </Typography.Title>
                  )}
                </Space>
              </div>
            }
            headerExtraContent={
              <Tag color={cfg.color} type="light" size="large" prefixIcon={cfg.icon}>
                {cfg.label}
              </Tag>
            }
            footerLine
            footerStyle={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 20px',
              background: 'var(--semi-color-fill-0)',
            }}
            footer={
              <>
                <Typography.Text type="tertiary" size="small">
                  {oldestDate || '—'}
                </Typography.Text>
                <Typography.Text type="tertiary" size="small" style={{ textAlign: 'center', flex: 1 }}>
                  {summaryText}
                </Typography.Text>
                <Typography.Text type="tertiary" size="small">
                  今天
                </Typography.Text>
              </>
            }
          >
            <div className="card-body">
              {/* 核心指标区 */}
              <div className="metrics-row">
                <div className="metric-block">
                  <Typography.Text type="tertiary" size="small">
                    平均可用率
                  </Typography.Text>
                  <div className="metric-value-row">
                    <Typography.Text
                      strong
                      style={{
                        fontSize: 28,
                        lineHeight: 1.2,
                        color:
                          avg >= 99.9
                            ? 'var(--semi-color-success)'
                            : avg >= 99
                              ? 'var(--semi-color-warning)'
                              : 'var(--semi-color-danger)',
                      }}
                    >
                      {monitor.average}%
                    </Typography.Text>
                  </div>
                  <Progress
                    percent={Math.min(avg, 100)}
                    showInfo={false}
                    size="small"
                    stroke={
                      avg >= 99.9
                        ? 'var(--semi-color-success)'
                        : avg >= 99
                          ? 'var(--semi-color-warning)'
                          : 'var(--semi-color-danger)'
                    }
                    style={{ marginTop: 6, maxWidth: 120 }}
                  />
                </div>

                <Divider layout="vertical" style={{ height: 56, margin: '0 8px' }} />

                <div className="metric-block">
                  <Typography.Text type="tertiary" size="small">
                    故障次数
                  </Typography.Text>
                  <Typography.Text strong style={{ fontSize: 28, lineHeight: 1.2 }}>
                    {monitor.total?.times ?? 0}
                  </Typography.Text>
                  <Typography.Text type="tertiary" size="small">
                    {monitor.total?.duration
                      ? `累计 ${formatDuration(monitor.total.duration)}`
                      : '无故障记录'}
                  </Typography.Text>
                </div>

                {ShowLink && monitor.url && (
                  <>
                    <Divider layout="vertical" style={{ height: 56, margin: '0 8px' }} />
                    <div className="metric-block link-block">
                      <Typography.Text type="tertiary" size="small">
                        监控地址
                      </Typography.Text>
                      <Button
                        theme="borderless"
                        type="tertiary"
                        size="small"
                        icon={<IconExternalOpen />}
                        onClick={() => window.open(monitor.url, '_blank')}
                        style={{ padding: '4px 0', justifyContent: 'flex-start' }}
                      >
                        打开站点
                      </Button>
                    </div>
                  </>
                )}
              </div>

              {/* 可用率时间轴 */}
              <div className="timeline-section">
                <div className="timeline-label">
                  <Typography.Text type="tertiary" size="small">
                    每日可用率
                  </Typography.Text>
                  <Space spacing={12}>
                    <span className="legend-item">
                      <span className="legend-dot" style={{ background: 'var(--semi-color-success)' }} />
                      <Typography.Text type="tertiary" size="small">100%</Typography.Text>
                    </span>
                    <span className="legend-item">
                      <span className="legend-dot" style={{ background: 'var(--semi-color-warning)' }} />
                      <Typography.Text type="tertiary" size="small">≥99%</Typography.Text>
                    </span>
                    <span className="legend-item">
                      <span className="legend-dot" style={{ background: 'var(--semi-color-danger)' }} />
                      <Typography.Text type="tertiary" size="small">&lt;99%</Typography.Text>
                    </span>
                  </Space>
                </div>
                <div className="tags-container">{timelineItems}</div>
              </div>
            </div>
          </Card>
        )
      })}
    </>
  )
}

export default UptimeRobot
