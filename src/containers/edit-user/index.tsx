import React from 'react'
import { useParams } from 'react-router'
import { Helmet } from '@unhead/react/helmet'

import { CollectionNames } from '@/modules/users'
import * as routes from '@/routes'

import usePermissions from '@/hooks/usePermissions'

import GenericEditor from '@/components/generic-editor'
import Heading from '@/components/heading'
import NoPermissionMessage from '@/components/no-permission-message'
import DangerZoneArea from '@/components/danger-zone-area'
import DeleteAccountForm from '@/components/delete-account-form'
import InfoMessage from '@/components/info-message'

const View = () => {
  const { userId } = useParams<{ userId: string }>()

  if (!usePermissions(routes.editUserWithVar)) {
    return <NoPermissionMessage />
  }

  return (
    <>
      <Heading variant="h1">Edit User</Heading>
      <GenericEditor
        collectionName={CollectionNames.Users}
        id={userId}
        analyticsCategory="EditUser"
        saveBtnAction="Click save button"
        // viewBtnAction="Click view item button after save"
        cancelBtnAction="Click cancel button"
        successUrl={routes.viewUserWithVar.replace(':userId', userId)}
        cancelUrl={routes.viewUserWithVar.replace(':userId', userId)}
        extraFormData={{
          userId,
        }}
      />
      <Heading variant="h1">Edit Metadata</Heading>
      <GenericEditor
        collectionName={CollectionNames.UsersMeta}
        id={userId}
        analyticsCategory="EditUserMeta"
        saveBtnAction="Click save button"
        // viewBtnAction="Click view item button after save"
        cancelBtnAction="Click cancel button"
        successUrl={routes.viewUserWithVar.replace(':userId', userId)}
        cancelUrl={routes.viewUserWithVar.replace(':userId', userId)}
        extraFormData={{
          userId,
        }}
      />
      <Heading variant="h1">Danger Zone</Heading>
      <InfoMessage>
        Admins can delete a user by using this form and providing a special
        admin-only code:
      </InfoMessage>
      <DeleteAccountForm overrideUserId={userId} />
    </>
  )
}

export default () => (
  <>
    <Helmet>
      <title>Edit a user</title>
      <meta name="description" content="Use this form to edit a user." />
    </Helmet>
    <View />
  </>
)
