import styled from '@emotion/styled'
import Button from '../button'

const Root = styled.div`
  border: 1px dashed #ff0000;
  padding: 0.5rem;
  & > h2 {
    color: #ff5e5e;
  }
`

export const DangerZoneButton = styled(Button)`
  background-color: #910000 !important;
  &:hover {
    background-color: #590000 !important;
  }
`

const DangerZoneArea = ({ children }: { children: any }) => (
  <Root>{children}</Root>
)

export default DangerZoneArea
