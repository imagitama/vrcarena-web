import React from 'react'
import { useParams } from 'react-router-dom'
import { Helmet } from '@unhead/react/helmet'

import * as routes from '@/routes'
import { CollectionNames } from '@/modules/tagsuggestions'

import usePermissions from '@/hooks/usePermissions'

import GenericEditor from '@/components/generic-editor'
import Heading from '@/components/heading'
import NoPermissionMessage from '@/components/no-permission-message'
import { TagSuggestion } from '@/modules/tagsuggestions'
import useQueryParam from '@/hooks/useQueryParam'

import tagSuggestionEditableFields from '@/editable-fields/tagsuggestions'
import { isBusyPeriod } from '@/config'

const View = () => {
  const tagNameFromUrl = useQueryParam('tag')
  const { tagSuggestionId } = useParams<{ tagSuggestionId: string }>()
  const isCreating = !tagSuggestionId || tagSuggestionId === 'create'

  if (
    !usePermissions(
      isCreating ? routes.createTagSuggestion : routes.editTagSuggestionWithVar
    )
  ) {
    return <NoPermissionMessage />
  }

  return (
    <>
      <Heading variant="h1">
        {isCreating ? 'Create' : 'Edit'} Tag Suggestion
      </Heading>
      <GenericEditor<TagSuggestion>
        fields={tagSuggestionEditableFields}
        collectionName={CollectionNames.TagSuggestions}
        id={isCreating ? undefined : tagSuggestionId}
        analyticsCategory={
          isCreating ? 'CreateTagSuggestion' : 'EditTagSuggestion'
        }
        saveBtnAction="Click save tag suggestion button"
        cancelBtnAction="Click cancel button"
        successUrl={routes.viewTagSuggestionWithVar.replace(
          ':tagSuggestionId',
          tagSuggestionId
        )}
        getSuccessUrl={(newId) =>
          routes.viewTagSuggestionWithVar.replace(
            ':tagSuggestionId',
            newId || tagSuggestionId
          )
        }
        cancelUrl={
          isCreating
            ? routes.tagSuggestions
            : routes.viewTagSuggestionWithVar.replace(
                ':tagSuggestionId',
                tagSuggestionId
              )
        }
        overrideFields={
          tagNameFromUrl
            ? {
                targettag: tagNameFromUrl,
              }
            : undefined
        }
        successMessage={
          <>
            Tag suggestion {tagSuggestionId ? 'edited' : 'created'} successfully
            <br />
            <br />
            Our volunteer team has been notified and we try to action
            suggestions quickly. If it has been longer than a few weeks please
            open a support ticket or ask in our Discord server.
            {isBusyPeriod && (
              <>
                <br />
                <br />
                This is a busy period for us and approval may take a lot longer
                than expected (at Christmas/NYE time it might be in
                mid-January).
              </>
            )}
          </>
        }
      />
    </>
  )
}

export default () => {
  const { tagSuggestionId } = useParams<{ tagSuggestionId: string }>()
  const isCreating = !tagSuggestionId || tagSuggestionId === 'create'

  return (
    <>
      <Helmet>
        <title>{isCreating ? 'Create' : 'Edit'} tag suggestion</title>
        <meta
          name="description"
          content={`Use this form to ${
            isCreating ? 'create' : 'edit'
          } a tag suggestion.`}
        />
      </Helmet>
      <View />
    </>
  )
}
