import { Button, Nav } from '@douyinfe/semi-ui'
import { IconApartment, IconGithubLogo, IconHome } from '@douyinfe/semi-icons'
import { IconAccessibility } from '@douyinfe/semi-icons-lab'
import { Config } from '../../Data'

const NavSub = () => {
  return (
    <div className="nav-sub-wrapper">
      <Nav
        style={{ height: '100%' }}
        bodyStyle={{ height: 'calc(100% - 56px)' }}
        items={[
          ...Config.Navi.map((tool) => ({
            itemKey: tool.url,
            text: tool.name,
            icon: tool.name === 'GitHub' ? <IconGithubLogo /> : <IconAccessibility />,
          })),
        ]}
        onClick={(data) => {
          if (data.itemKey) {
            window.location.href = String(data.itemKey)
          }
        }}
        header={
          <div className="nav-header">
            <Button
              onClick={() => (window.location.href = 'https://jixiejidiguan.top/')}
              theme="borderless"
              type="tertiary"
              icon={<IconHome />}
              block
              style={{ justifyContent: 'flex-start', height: 40 }}
            >
              个人主页
            </Button>
          </div>
        }
        footer={
          <div className="nav-footer">
            <Button
              theme="borderless"
              type="tertiary"
              icon={<IconApartment />}
              block
              style={{ justifyContent: 'flex-start' }}
              onClick={() => window.open('https://jixiejidiguan.top/', '_blank')}
            >
              关于本站
            </Button>
          </div>
        }
      />
    </div>
  )
}

export default NavSub
