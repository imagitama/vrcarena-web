import React, { useEffect } from 'react'
import CheckIcon from '@mui/icons-material/Check'

import useSupabaseFunction from '@/hooks/useSupabaseFunction'
import useUserRecord from '@/hooks/useUserRecord'

import Button from '@/components/button'
import ErrorMessage from '@/components/error-message'
import LoadingIndicator from '@/components/loading-indicator'
import SuccessMessage from '@/components/success-message'
import Paper from '@/components/paper'
import Heading from '@/components/heading'
import FeatureUnavailableMessage from '../feature-unavailable-message'

interface GenerateCodePayload {}

interface GenerateCodeResult {
  success: boolean
  code?: string
}

// shared with backend
enum LinkWithVrchatAccountErrorCode {
  NeedLinkCode = 'NeedLinkCode',
  NeedVrchatUsername = 'NeedVrchatUsername',
  VrchatUserDoesNotExist = 'VrchatUserDoesNotExist',
  VrchatStatusDoesNotHaveCode = 'VrchatStatusDoesNotHaveCode',
  Unknown = 'Unknown',
}

interface LinkPayload {}

interface LinkResult {
  success: boolean
  vrchatUserId?: string
  errorCode?: LinkWithVrchatAccountErrorCode
}

const getMessageForErrorCode = (
  code: LinkWithVrchatAccountErrorCode
): string => {
  switch (code) {
    case LinkWithVrchatAccountErrorCode.NeedLinkCode:
      return 'you have not generated a code yet'
    case LinkWithVrchatAccountErrorCode.NeedVrchatUsername:
      return 'you do not have a VRChat username set on your user profile'
    case LinkWithVrchatAccountErrorCode.VrchatUserDoesNotExist:
      return 'the VRChat username you have set does not appear to exist'
    case LinkWithVrchatAccountErrorCode.VrchatStatusDoesNotHaveCode:
      return 'the VRChat account was found but the status does not include the code'
    default:
      throw new Error(`Unknown code ${code}`)
  }
}

const Form = () => {
  const [
    isLinking,
    lastErrorCodeLinking,
    linkResult,
    performLink,
    clearLinkResult,
  ] = useSupabaseFunction<LinkPayload, LinkResult>('linkWithVrchatAccount')
  const [
    isGeneratingCode,
    lastErrorCodeGeneratingCode,
    codeResult,
    generateCode,
  ] = useSupabaseFunction<GenerateCodePayload, GenerateCodeResult>(
    'generateVrchatLinkCode'
  )
  const [, , user, hydrateUser] = useUserRecord()

  useEffect(() => {
    if (!linkResult || !linkResult.success) {
      return
    }
    hydrateUser()
  }, [linkResult && linkResult.success])

  useEffect(() => {
    if (!codeResult || !codeResult.success) {
      return
    }
    hydrateUser()
  }, [codeResult && codeResult.success])

  return <FeatureUnavailableMessage />

  if (!user) {
    return null
  }

  if (isLinking) {
    return <LoadingIndicator message="Linking..." />
  }

  if (lastErrorCodeLinking !== null || (linkResult && linkResult.errorCode)) {
    return (
      <ErrorMessage onOkay={clearLinkResult}>
        Failed to link:{' '}
        {linkResult && linkResult.errorCode
          ? getMessageForErrorCode(linkResult.errorCode)
          : 'Unknown'}
      </ErrorMessage>
    )
  }

  if (isGeneratingCode) {
    return <LoadingIndicator message="Generating link code..." />
  }

  if (lastErrorCodeGeneratingCode !== null) {
    return (
      <ErrorMessage errorCode={lastErrorCodeGeneratingCode}>
        Failed to generate link code
      </ErrorMessage>
    )
  }

  const onClickPerformLink = () => {
    performLink({})
  }

  if (user.vrchatlinkcode) {
    return (
      <>
        <Heading variant="h3">
          Your link code is <strong>{user.vrchatlinkcode}</strong>
        </Heading>
        <Button onClick={onClickPerformLink} size="large" icon={<CheckIcon />}>
          Complete Link
        </Button>
      </>
    )
  }

  const onClickGenerateCode = () => {
    generateCode({})
  }

  return (
    <>
      <Button onClick={onClickGenerateCode}>Generate Code</Button>
    </>
  )
}

const LinkAccountWithVrchatForm = () => {
  const [, , user] = useUserRecord()

  if (!user) {
    return null
  }

  const existingVrchatUserId = user.linkedvrchatuserid

  if (existingVrchatUserId) {
    return (
      <>
        <SuccessMessage>
          You have linked your account with VRChat ❤️
        </SuccessMessage>
        <br />
        <br />
        (you can safely remove the code from your status)
      </>
    )
  }

  return <FeatureUnavailableMessage />

  return (
    <Paper>
      <div>
        To link your VRChat account with your VRCArena account you must:
      </div>
      <ol>
        <li>Add your VRChat username to your account (go to Social tab)</li>
        <li>Generate a unique 4 digit code</li>
        <li>
          Add the code somewhere in your VRChat in-game status (not your bio)
        </li>
        <li>Click the link button here</li>
      </ol>
      <Form />
    </Paper>
  )
}

export default LinkAccountWithVrchatForm
