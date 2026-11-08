import { useEffect, useState } from 'react'
import { Card, Empty, Spin } from '@douyinfe/semi-ui'
import {
  IllustrationFailure,
  IllustrationNoContent,
  IllustrationFailureDark,
  IllustrationNoContentDark,
} from '@douyinfe/semi-illustrations'
import { getMonitors } from '../utils/uptimerobot'
import MonitorCard from './MonitorCard'
import type { Monitor } from '../types/monitor'
import { Config } from '../../Data'

interface UptimeRobotProps {
  apikey: string
  onUpdate?: (monitors: Monitor[]) => void
}

function UptimeRobot({ apikey, onUpdate }: UptimeRobotProps) {
  const { CountDays } = Config
  const [monitors, setMonitors] = useState<Monitor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await getMonitors(apikey, CountDays)
        if (cancelled) return
        setMonitors(data)
        onUpdate?.(data)
      } catch (err) {
        if (cancelled) return
        const message = err instanceof Error ? err.message : '获取监控数据失败'
        console.error('Error fetching monitors:', err)
        setError(message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchData()
    return () => {
      cancelled = true
    }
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
      {monitors.map((monitor) => (
        <MonitorCard key={monitor.id} monitor={monitor} />
      ))}
    </>
  )
}

export default UptimeRobot
