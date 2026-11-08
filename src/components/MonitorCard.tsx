import type { ReactNode } from 'react'
import {
  Card,
  Tooltip,
  Typography,
  Tag,
  Space,
  Progress,
  Divider,
  Button,
} from '@douyinfe/semi-ui'
import {
  IconTickCircle,
  IconAlertTriangle,
  IconHelpCircle,
  IconExternalOpen,
} from '@douyinfe/semi-icons'
import { formatDuration } from '../utils/format'
import type { Monitor, MonitorStatus } from '../types/monitor'
import { Config } from '../../Data'

const statusConfig: Record<
  MonitorStatus,
  {
    label: string
    color: 'green' | 'red' | 'grey'
    icon: ReactNode
    textColor: string
  }
> = {
  ok: {
    label: '正常',
    color: 'green',
    icon: <IconTickCircle />,
    textColor: 'var(--semi-color-success)',
  },
  down: {
    label: '无法访问',
    color: 'red',
    icon: <IconAlertTriangle />,
    textColor: 'var(--semi-color-danger)',
  },
  unknow: {
    label: '未知',
    color: 'grey',
    icon: <IconHelpCircle />,
    textColor: 'var(--semi-color-text-2)',
  },
}

function uptimeColor(avg: number): string {
  if (avg >= 99.9) return 'var(--semi-color-success)'
  if (avg >= 99) return 'var(--semi-color-warning)'
  return 'var(--semi-color-danger)'
}

function barColor(uptime: number, hasDown: boolean): string {
  if (uptime <= 0 && !hasDown) return 'var(--semi-color-fill-2)'
  if (uptime >= 100) return 'var(--semi-color-success)'
  if (uptime >= 99) return 'var(--semi-color-warning)'
  return 'var(--semi-color-danger)'
}

interface MonitorCardProps {
  monitor: Monitor
}

const MonitorCard = ({ monitor }: MonitorCardProps) => {
  const { CountDays, ShowLink } = Config
  const avg = parseFloat(monitor.average) || 0
  const cfg = statusConfig[monitor.status] ?? statusConfig.unknow

  const displayDaily = [...(monitor.daily || [])].reverse()

  const timelineItems = displayDaily.map((data) => {
    const uptime = parseFloat(data.uptime)
    let tip = data.date.format('YYYY-MM-DD')

    if (uptime >= 100) {
      tip += ' · 可用率 ' + data.uptime + '%'
    } else if (uptime <= 0 && data.down.times === 0) {
      tip += ' · 无数据'
    } else {
      tip +=
        ' · 故障 ' +
        data.down.times +
        ' 次，累计 ' +
        formatDuration(data.down.duration) +
        '，可用率 ' +
        data.uptime +
        '%'
    }

    return (
      <Tooltip key={data.date.format('YYYYMMDD')} content={tip} position="top">
        <span
          className="uptime-bar"
          style={{ backgroundColor: barColor(uptime, data.down.times > 0) }}
        />
      </Tooltip>
    )
  })

  const summaryText = monitor.total?.times
    ? '最近 ' +
      CountDays +
      ' 天故障 ' +
      monitor.total.times +
      ' 次 · 累计 ' +
      formatDuration(monitor.total.duration)
    : '最近 ' + CountDays + ' 天运行平稳'

  const oldestDate =
    monitor.daily?.length > 0
      ? monitor.daily[monitor.daily.length - 1].date.format('MM-DD')
      : '—'

  return (
    <Card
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
        gap: 8,
      }}
      footer={
        <>
          <Typography.Text type="tertiary" size="small" style={{ flexShrink: 0 }}>
            {oldestDate}
          </Typography.Text>
          <Typography.Text
            type="tertiary"
            size="small"
            style={{ textAlign: 'center', flex: 1, minWidth: 0 }}
            ellipsis={{ showTooltip: true }}
          >
            {summaryText}
          </Typography.Text>
          <Typography.Text type="tertiary" size="small" style={{ flexShrink: 0 }}>
            今天
          </Typography.Text>
        </>
      }
    >
      <div className="card-body">
        <div className="metrics-row">
          <div className="metric-block">
            <Typography.Text type="tertiary" size="small">
              平均可用率
            </Typography.Text>
            <div className="metric-value-row">
              <span className="metric-value" style={{ color: uptimeColor(avg) }}>
                {monitor.average}%
              </span>
            </div>
            <Progress
              percent={Math.min(avg, 100)}
              showInfo={false}
              size="small"
              stroke={uptimeColor(avg)}
              style={{ marginTop: 6, maxWidth: 120 }}
            />
          </div>

          <Divider layout="vertical" className="metric-divider" style={{ height: 56, margin: '0 4px' }} />

          <div className="metric-block">
            <Typography.Text type="tertiary" size="small">
              故障次数
            </Typography.Text>
            <span className="metric-value">{monitor.total?.times ?? 0}</span>
            <Typography.Text type="tertiary" size="small">
              {monitor.total?.duration
                ? '累计 ' + formatDuration(monitor.total.duration)
                : '无故障记录'}
            </Typography.Text>
          </div>

          {ShowLink && monitor.url ? (
            <>
              <Divider layout="vertical" className="metric-divider" style={{ height: 56, margin: '0 4px' }} />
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
          ) : null}
        </div>

        <div className="timeline-section">
          <div className="timeline-label">
            <Typography.Text type="tertiary" size="small">
              每日可用率
            </Typography.Text>
            <Space spacing={12} wrap>
              <span className="legend-item">
                <span className="legend-dot" style={{ background: 'var(--semi-color-success)' }} />
                <Typography.Text type="tertiary" size="small">
                  100%
                </Typography.Text>
              </span>
              <span className="legend-item">
                <span className="legend-dot" style={{ background: 'var(--semi-color-warning)' }} />
                <Typography.Text type="tertiary" size="small">
                  ≥99%
                </Typography.Text>
              </span>
              <span className="legend-item">
                <span className="legend-dot" style={{ background: 'var(--semi-color-danger)' }} />
                <Typography.Text type="tertiary" size="small">
                  &lt;99%
                </Typography.Text>
              </span>
            </Space>
          </div>
          <div className="tags-container">{timelineItems}</div>
        </div>
      </div>
    </Card>
  )
}

export default MonitorCard
