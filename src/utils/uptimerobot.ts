import dayjs from 'dayjs'
import { formatNumber } from './format'
import type {
  GetMonitorsBody,
  Monitor,
  MonitorStatus,
  UptimeRobotMonitor,
} from '../types/monitor'

const API_URL = 'https://api.uptimerobot.com/v2/getMonitors'
const REQUEST_TIMEOUT_MS = 50_000

function toFormBody(obj: GetMonitorsBody): string {
  return Object.entries(obj)
    .map(([key, val]) => encodeURIComponent(key) + '=' + encodeURIComponent(String(val)))
    .join('&')
}

function mapStatus(code: number): MonitorStatus {
  if (code === 2) return 'ok'
  if (code === 8 || code === 9) return 'down'
  return 'unknow'
}

/**
 * 拉取指定 API Key 下的监控列表，并整理为前端展示结构
 */
export async function getMonitors(apikey: string, days: number): Promise<Monitor[]> {
  const dates: dayjs.Dayjs[] = []
  const today = dayjs().startOf('day')
  for (let d = 0; d < days; d++) {
    dates.push(today.subtract(d, 'day'))
  }

  // 每日区间：startUnix_endUnix
  const ranges = dates.map((d) => {
    const startUnix = d.unix()
    const endUnix = d.add(1, 'day').unix()
    return startUnix + '_' + endUnix
  })
  const rangeStart = dates[dates.length - 1].unix()
  const rangeEnd = dates[0].add(1, 'day').unix()
  ranges.push(rangeStart + '_' + rangeEnd)

  const body: GetMonitorsBody = {
    api_key: apikey,
    format: 'json',
    logs: 1,
    log_types: '1-2',
    logs_start_date: rangeStart,
    logs_end_date: rangeEnd,
    custom_uptime_ranges: ranges.join('-'),
  }

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: toFormBody(body),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })

  if (!response.ok) {
    throw new Error('HTTP error! status: ' + response.status)
  }

  const data = await response.json()
  if (data.stat !== 'ok') {
    throw data.error ?? new Error('UptimeRobot API 返回异常')
  }

  return (data.monitors as UptimeRobotMonitor[]).map((monitor) => {
    const rangeList = monitor.custom_uptime_ranges.split('-')
    const lastRange = rangeList.pop()
    const average = formatNumber(lastRange || '0')

    const daily = dates.map((d, index) => ({
      date: d,
      uptime: formatNumber(rangeList[index] ?? '0'),
      down: { times: 0, duration: 0 },
    }))

    const dateToIndex = Object.fromEntries(
      dates.map((d, index) => [d.format('YYYYMMDD'), index]),
    )

    const total = monitor.logs.reduce(
      (acc, log) => {
        if (log.type !== 1) return acc
        const key = dayjs.unix(log.datetime).format('YYYYMMDD')
        const index = dateToIndex[key]
        if (index === undefined) return acc

        acc.duration += log.duration
        acc.times += 1
        daily[index].down.duration += log.duration
        daily[index].down.times += 1
        return acc
      },
      { times: 0, duration: 0 },
    )

    return {
      id: monitor.id,
      name: monitor.friendly_name,
      url: monitor.url,
      average,
      daily,
      total,
      status: mapStatus(monitor.status),
    }
  })
}
