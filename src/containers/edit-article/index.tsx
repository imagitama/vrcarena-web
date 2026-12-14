import React from 'react'
import { Helmet } from '@unhead/react/helmet'
import { useParams } from 'react-router'

import * as routes from '@/routes'
import { CollectionNames, Article } from '@/modules/articles'
import usePermissions from '@/hooks/usePermissions'

import NoPermissionMessage from '@/components/no-permission-message'
import Heading from '@/components/heading'
import GenericEditor from '@/components/generic-editor'
import editableFields from '@/editable-fields/articles'
import { EMAIL, isBusyPeriod } from '@/config'
import InfoMessage from '@/components/info-message'

const View = ({ articleId }: { articleId?: string }) => {
  const { parentTable, parentId } = useParams<{
    parentTable?: string
    parentId?: string
  }>()

  const isCreating = articleId === undefined

  if (
    !usePermissions(
      isCreating ? routes.createArticle : routes.editArticleWithVar
    )
  ) {
    return <NoPermissionMessage />
  }

  return (
    <GenericEditor<Article>
      itemTypeSingular="article"
      collectionName={CollectionNames.Articles}
      id={articleId}
      fields={editableFields}
      overrideFields={{
        parenttable: parentTable || null,
        parentid: parentId || null,
      }}
      getSuccessUrl={(id) =>
        routes.viewArticleWithVar.replace(':articleId', id!)
      }
      successMessage={
        <>
          Article {articleId ? 'edited' : 'created'} successfully
          <br />
          <br />
          Our volunteer team has been notified and it is in our approval queue.
          We try to approve within 48 hours. If it has been longer than 1 week
          please open a support ticket.
          {isBusyPeriod && (
            <>
              <br />
              <br />
              This is a busy period for us and approval may take a lot longer
              than expected (at Christmas/NYE time it might be in mid-January).
            </>
          )}
        </>
      }
    />
  )
}

export default () => {
  const { articleId } = useParams<{
    articleId?: string
  }>()

  const isCreating = articleId === undefined

  return (
    <>
      <Helmet>
        <title>{isCreating ? 'Create' : 'Edit'} an article</title>
        <meta
          name="description"
          content="Use this form to create or edit an article."
        />
      </Helmet>
      <Heading variant="h1">{isCreating ? 'Create' : 'Edit'} Article</Heading>
      <InfoMessage title="How articles work" hideId="what-is-article">
        <p>
          Anyone can submit news articles about <em>anything</em> VR related.
          Use tags.
        </p>
        <ul>
          <li>VRChat/ChilloutVR/Resonite news</li>
          <li>updates to assets like sales or bug fixes</li>
          <li>VR hardware and software news (like SteamVR updates)</li>
          <li>site news</li>
        </ul>
        <p>Only approved articles will be shown on the homepage.</p>
      </InfoMessage>
      <View />
    </>
  )
}
