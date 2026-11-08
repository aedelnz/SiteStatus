import { useEffect, useState } from 'react'
import { Button, Toast, Tooltip } from '@douyinfe/semi-ui'
import { IconMoon, IconSun } from '@douyinfe/semi-icons'

const STORAGE_KEY = 'semi-theme-mode'

type ThemeMode = 'light' | 'dark'

function getStoredTheme(): ThemeMode {
  return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light'
}

function applyTheme(mode: ThemeMode) {
  if (mode === 'dark') {
    document.body.setAttribute('theme-mode', 'dark')
  } else {
    document.body.removeAttribute('theme-mode')
  }
}

const SemiThemer = () => {
  const [themeMode, setThemeMode] = useState<ThemeMode>(getStoredTheme)

  useEffect(() => {
    applyTheme(themeMode)
  }, [themeMode])

  const toggle = () => {
    const next: ThemeMode = themeMode === 'light' ? 'dark' : 'light'
    localStorage.setItem(STORAGE_KEY, next)
    setThemeMode(next)
    Toast.success({
      content: next === 'dark' ? '已切换到深色模式' : '已切换到浅色模式',
      duration: 1.2,
      stack: true,
    })
  }

  const isLight = themeMode === 'light'

  return (
    <Tooltip content={isLight ? '切换深色模式' : '切换浅色模式'} position="bottom">
      <Button
        type="tertiary"
        theme="borderless"
        icon={isLight ? <IconSun size="large" /> : <IconMoon size="large" />}
        onClick={toggle}
        aria-label={isLight ? '切换深色模式' : '切换浅色模式'}
      />
    </Tooltip>
  )
}

export default SemiThemer
