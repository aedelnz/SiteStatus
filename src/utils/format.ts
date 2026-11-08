/** 保留两位小数（向下取整） */
export function formatNumber(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  if (Number.isNaN(num)) return '0'
  return (Math.floor(num * 100) / 100).toString()
}

/** 将秒数格式化为「x 小时 y 分 z 秒」 */
export function formatDuration(seconds: number | string): string {
  let s = parseInt(String(seconds), 10)
  if (Number.isNaN(s) || s < 0) s = 0

  let m = 0
  let h = 0

  if (s >= 60) {
    m = Math.floor(s / 60)
    s = s % 60
    if (m >= 60) {
      h = Math.floor(m / 60)
      m = m % 60
    }
  }

  let text = `${s} 秒`
  if (m > 0) text = `${m} 分 ${text}`
  if (h > 0) text = `${h} 小时 ${text}`
  return text
}
