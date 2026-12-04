import React from 'react'

import useQueryParam from '@/hooks/useQueryParam'

import ErrorMessage from '@/components/error-message'
import Heading from '@/components/heading'
import NotificationSettings from '@/components/notification-settings'

export default () => {
  const token = useQueryParam('token')
  const userId = useQueryParam('userId')

  if (userId) {
    return (
      <ErrorMessage>
        This unsubscribe link is old and has expired. Please click the
        unsubscribe link in another (newer) email or sign in and update your
        preferences.
      </ErrorMessage>
    )
  }

  if (!token) {
    return <ErrorMessage>Missing required data</ErrorMessage>
  }

  return (
    <>
      <Heading variant="h1">Unsubscribe</Heading>
      <p>Please select what you would like to unsubscribe from:</p>
      <NotificationSettings token={token} />
    </>
  )
}
