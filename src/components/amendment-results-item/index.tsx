import React, { useState } from 'react'
import { TableCell } from '@/components/responsive-table'
import { TableRow } from '@/components/responsive-table'
import { makeStyles } from '@mui/styles'

import * as routes from '@/routes'
import useIsEditor from '@/hooks/useIsEditor'
import { CollectionNames as AssetsCollectionNames } from '@/modules/assets'
import { CollectionNames as AuthorsCollectionNames } from '@/modules/authors'
import { FullAmendment } from '@/modules/amendments'

import FormattedDate from '@/components/formatted-date'
import Button from '@/components/button'
import ShortDiff from '@/components/short-diff'
import SuccessMessage from '@/components/success-message'
import AmendmentEditorRecordManager from '@/components/amendment-editor-record-manager'
import AssetResultsItem from '@/components/asset-results-item'
import AuthorResultsItem from '@/components/author-results-item'
import UsernameLink from '@/components/username-link'
import { HydrateFn } from '@/hooks/useDataStore'
import useTimer from '@/hooks/useTimer'
import ShortId from '../short-id'
import ErrorBoundary from '../error-boundary'

const useStyles = makeStyles({
  mainCell: {
    borderBottom: 'none',
  },
})

const ParentRenderer = ({ table, data }: { table: string; data: any }) => {
  if (!data) return <>No parent data!</>
  switch (table) {
    case AssetsCollectionNames.Assets:
      return <AssetResultsItem asset={data} />
    case AuthorsCollectionNames.Authors:
      return <AuthorResultsItem author={data} />
    default:
      return <>Unknown table "{table}"</>
  }
}

const AmendmentResultsItem = ({
  result,
  showParentDetails = true,
  hydrate,
}: {
  result: FullAmendment<any>
  showParentDetails?: boolean
  hydrate?: HydrateFn
}) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const {
    id: amendmentId,
    parenttable: parentTable,
    fields: fields,
    comments: comments,
    createdat: createdAt,
    createdby: createdBy,
    parentdata: parentData,
    createdbyusername: createdByUsername,
    createdbyreputation: createdByRep,
  } = result
  const hydrateAfterDelay = useTimer(hydrate)

  const classes = useStyles()
  const isEditor = useIsEditor()

  const onDone = () => {
    setIsSuccess(true)
    if (hydrate) hydrateAfterDelay()
  }

  return (
    <ErrorBoundary>
      <TableRow title={amendmentId}>
        {showParentDetails && (
          <TableCell label="Parent" className={classes.mainCell}>
            {parentData ? (
              <ParentRenderer table={parentTable} data={parentData} />
            ) : (
              '(no parent data in the query)'
            )}
          </TableCell>
        )}
        <TableCell label="Fields" className={classes.mainCell}>
          <ShortId
            url={routes.viewAmendmentWithVar.replace(
              ':amendmentId',
              amendmentId
            )}>
            {amendmentId}
          </ShortId>
          <br />
          <br />
          {Object.values(fields).length} fields modified <br />
          {comments ? (
            <>
              <strong>Comments:</strong> {comments}
            </>
          ) : (
            '(no comments)'
          )}
          <br />
          <br />
          <Button
            onClick={() => setIsExpanded((currentVal) => !currentVal)}
            color="secondary"
            hollow>
            Show Fields
          </Button>
        </TableCell>
        <TableCell label="Metadata" className={classes.mainCell}>
          Submitted <FormattedDate date={createdAt} /> by{' '}
          <UsernameLink
            id={createdBy}
            username={createdByUsername}
            reputation={createdByRep}
          />
        </TableCell>
        {isEditor ? (
          <TableCell label="Controls" className={classes.mainCell}>
            {isSuccess ? (
              <SuccessMessage>
                Amendment has been updated successfully, refreshing...
              </SuccessMessage>
            ) : null}
            <AmendmentEditorRecordManager amendment={result} onDone={onDone} />
          </TableCell>
        ) : null}
      </TableRow>
      {isExpanded ? (
        <TableRow>
          <TableCell colSpan={4} style={{ marginBottom: '1rem' }}>
            <ShortDiff
              type={parentTable as any}
              oldFields={parentData}
              newFields={fields}
              onlyNewFields={fields}
            />
          </TableCell>
        </TableRow>
      ) : null}
    </ErrorBoundary>
  )
}

export default AmendmentResultsItem
