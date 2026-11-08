import { useEffect, useState } from 'react'
import { Button, Toast, Tooltip } from '@douyinfe/semi-ui'
import { IconMoon, IconSun } from '@douyinfe/semi-icons'

const STORAGE_KEY = 'semi-theme-mode'

const SemiTheme = () => {
  const getInitialTheme = () => {
    const savedTheme = localStorage.getItem(STORAGE_KEY)
    return savedTheme === 'dark' ? 'dark' : 'light'
  }

  const [themeMode, setThemeMode] = useState(getInitialTheme())
  const body = document.body

  useEffect(() => {
    if (themeMode === 'dark') {
      body.setAttribute('theme-mode', 'dark')
    } else {
      body.removeAttribute('theme-mode')
    }
  }, [body, themeMode])

  const setLightMode = () => {
    body.removeAttribute('theme-mode')
    localStorage.setItem(STORAGE_KEY, 'light')
    setThemeMode('light')
    Toast.success({ content: '已切换到浅色模式', duration: 1.2, stack: true })
  }

  const setDarkMode = () => {
    body.setAttribute('theme-mode', 'dark')
    localStorage.setItem(STORAGE_KEY, 'dark')
    setThemeMode('dark')
    Toast.success({ content: '已切换到深色模式', duration: 1.2, stack: true })
  }

  const isLight = themeMode === 'light'

  return (
    <Tooltip content={isLight ? '切换深色模式' : '切换浅色模式'} position="bottom">
      <Button
        type="tertiary"
        theme="borderless"
        icon={isLight ? <IconSun size="large" /> : <IconMoon size="large" />}
        onClick={isLight ? setDarkMode : setLightMode}
        aria-label={isLight ? '切换深色模式' : '切换浅色模式'}
      />
    </Tooltip>
  )
}

export default SemiTheme
