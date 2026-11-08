import type { Dayjs } from 'dayjs'

/** 单日可用率与故障统计 */
export interface DailyStat {
  date: Dayjs
  uptime: string
  down: {
    times: number
    duration: number
  }
}

/** 前端展示用的监控项 */
export interface Monitor {
  id: number
  name: string
  url: string
  average: string
  daily: DailyStat[]
  total: {
    times: number
    duration: number
  }
  status: MonitorStatus
}

export type MonitorStatus = 'ok' | 'down' | 'unknow'

/** UptimeRobot 原始日志 */
export interface UptimeLog {
  type: number
  datetime: number
  duration: number
}

/** UptimeRobot getMonitors 返回的单条 monitor */
export interface UptimeRobotMonitor {
  id: number
  friendly_name: string
  url: string
  custom_uptime_ranges: string
  logs: UptimeLog[]
  status: number
}

/** getMonitors 请求体 */
export interface GetMonitorsBody {
  api_key: string
  format: string
  logs: number
  log_types: string
  logs_start_date: number
  logs_end_date: number
  custom_uptime_ranges: string
}
