import React, { useEffect, useState } from 'react'
import { makeStyles } from '@mui/styles'
import WarningIcon from '@mui/icons-material/Warning'
import styled from '@emotion/styled'

import { logout } from '@/auth'

import useTimer from '@/hooks/useTimer'
import useHistory from '@/hooks/useHistory'
import useUserRecord from '@/hooks/useUserRecord'
import useSupabaseFunction from '@/hooks/useSupabaseFunction'
import useUserId from '@/hooks/useUserId'

import Heading from '@/components/heading'
import Button from '@/components/button'
import TextInput from '@/components/text-input'
import LoadingIndicator from '@/components/loading-indicator'
import ErrorMessage from '@/components/error-message'
import FormControls from '@/components/form-controls'
import SuccessMessage from '@/components/success-message'

const useStyles = makeStyles({
  root: {
    border: '1px dashed #FF0000',
    padding: '0.5rem',
    '& > h2': {
      color: '#ff5e5e',
    },
  },
  dangerButton: {
    backgroundColor: '#910000 !important',
    '&:hover': {
      backgroundColor: '#590000 !important',
    },
  },
})

const DangerZoneButton = styled(Button)`
  background-color: #ff0000 !important;
`

enum ErrorCode {
  Unknown = 'Unknown',
  NotLoggedInRecently = 'NotLoggedInRecently',
  NotLoggedIn = 'NotLoggedIn',
  NoUserId = 'NoUserId',
  NoUsername = 'NoUsername',
  InputDataMismatch = 'InputDataMismatch',
}

interface DeleteAccountPayload {
  userId: string
  username: string
}
interface DeleteAccountFailedResult {
  success: false
  errorCode: ErrorCode
}
interface DeleteAccountSuccessResult {
  success: true
}
type DeleteAccountResult =
  | DeleteAccountFailedResult
  | DeleteAccountSuccessResult

enum FunctionNames {
  DeleteAccount = 'deleteAccount',
}

const getFriendlyMessageForErrorCode = (code: ErrorCode): string => {
  switch (code) {
    case ErrorCode.NotLoggedInRecently:
      return 'You have not logged in recently (within 5 mins). Log out, log back in and re-attempt the deletion.'
    case ErrorCode.NotLoggedIn:
      return 'You are not logged in.'
    case ErrorCode.NoUserId:
      return 'You did not provide a user ID.'
    case ErrorCode.NoUsername:
      return 'You did not provide a username.'
    case ErrorCode.InputDataMismatch:
      return 'The user ID and/or username you provided do not match.'
    default:
      return code
  }
}

const DeleteAccountForm = () => {
  const [wantsToDelete, setWantsToDelete] = useState(false)
  const [usernameInput, setUsernameInput] = useState('')
  const classes = useStyles()
  const userId = useUserId()
  const [, , user] = useUserRecord()
  const [isDeleting, lastErrorCode, deleteResult, callFunction] =
    useSupabaseFunction<DeleteAccountPayload, DeleteAccountResult>(
      FunctionNames.DeleteAccount
    )
  const { push } = useHistory()
  const logoutAfterDelay = useTimer(() => {
    logout()
    push('/')
  }, 3000)

  useEffect(() => {
    if (deleteResult && deleteResult.success) {
      logoutAfterDelay()
    }
  }, [deleteResult && deleteResult.success])

  if (deleteResult && deleteResult!.success) {
    return (
      <SuccessMessage>
        Your account has been deleted. Logging you out and redirecting you to
        the homepage in a few seconds...
      </SuccessMessage>
    )
  }

  if (!user) {
    return null
  }

  const actualUsername = user.username

  if (!actualUsername) {
    return null
  }

  const onClickContinue = () => setWantsToDelete(true)

  const onClickDeleteForever = () => {
    callFunction({ username: usernameInput, userId: userId! })
  }

  return (
    <div className={classes.root}>
      <Heading variant="h2" noTopMargin>
        Danger Zone
      </Heading>
      <p>
        You can delete your account using this form. When you delete your
        account the following happens:
      </p>
      <ul>
        <li>
          your login details (email address, password, Discord user ID, Twitter
          user ID or whatever you used to login) will be deleted forever
        </li>
        <li>you will never be able to login again</li>
        <li>
          personally identifiable data will be deleted forever including:
          <ul>
            <li>your username</li>
            <li>
              any email addresses and 3rd party user info linked to you (eg.
              VRChat linked account info) on record
            </li>
            <li>your bio and other profile info</li>
            <li>avatar</li>
          </ul>
        </li>
      </ul>
      <p>
        Some data will remain for the site to function (we are not required to
        delete this). This includes:
      </p>
      <ul>
        <li>your actual user profile itself (it will be empty)</li>
        <li>
          assets, comments, amendments, reports, wishlists, collections, events,
          reviews, social posts etc. you have created
        </li>
        <li>
          authors that may have the same personal information as your user
          account (you must amend them yourself to remove the info or contact us
          to delete for you)
        </li>
      </ul>
      {deleteResult?.success === false ? (
        <ErrorMessage>
          Failed to delete your account:{' '}
          {getFriendlyMessageForErrorCode(deleteResult.errorCode)}
        </ErrorMessage>
      ) : lastErrorCode !== null ? (
        <ErrorMessage errorCode={lastErrorCode}>
          Failed to delete your account
        </ErrorMessage>
      ) : isDeleting ? (
        <LoadingIndicator message="Deleting your account..." />
      ) : !wantsToDelete ? (
        <FormControls>
          <DangerZoneButton onClick={onClickContinue} color="secondary">
            I understand and I want to delete my account
          </DangerZoneButton>
        </FormControls>
      ) : (
        <>
          <>
            <strong>Please type your username to continue:</strong>
            <br />
            <br />
            <TextInput
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              fullWidth
            />
            <FormControls>
              <Button
                isDisabled={usernameInput !== actualUsername}
                onClick={onClickDeleteForever}
                className={classes.dangerButton}
                icon={<WarningIcon />}
                switchIconSide>
                Delete My Account Forever
              </Button>
            </FormControls>
          </>
        </>
      )}
    </div>
  )
}

export default DeleteAccountForm
