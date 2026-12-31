import { EmptyState } from "@appligator/ui";
import { Outlet } from "@tanstack/react-router";
import type { ReactNode } from "react";
import emptyIllustration from "../assets/jobs-empty.svg";
import { LoadError } from "../loading/LoadError.tsx";
import { PageSpinner } from "../loading/PageSpinner.tsx";
import { useDelayedSpinner } from "../loading/useDelayedSpinner.ts";
import { Page } from "../pages/Page.tsx";
import { DocumentTitle } from "../shell/DocumentTitle.tsx";
import { ScrollToTop } from "../shell/ScrollToTop.tsx";
import { FloatingActions } from "../shell/FloatingActions.tsx";
import { useIsDesktop } from "../shell/useMediaQuery.ts";
import styles from "./CollectionPage.module.css";
import {
  nextPageLoader,
  NextPageStatus,
  type NextPageTexts,
  type PagedQuery,
} from "./NextPageStatus.tsx";

export interface Message {
  title: string;
  description: string;
}

interface CollectionTexts extends NextPageTexts {
  loading: string;
  loadError: Message;
  empty: Message;
}

interface CollectionQuery<Item> extends PagedQuery {
  data: Item[] | undefined;
  isPending: boolean;
  isLoadingError: boolean;
  refetch: () => Promise<unknown>;
}

interface CollectionPageProps<Item> {
  title: string;
  texts: CollectionTexts;
  query: CollectionQuery<Item>;
  openedId: string | undefined;
  action: ReactNode;
  filter?: ReactNode;
  renderList: (items: Item[], onEndReached: (() => void) | undefined) => ReactNode;
  children?: ReactNode;
}

export function CollectionPage<Item>({
  title,
  texts,
  query,
  openedId,
  action,
  filter,
  renderList,
  children,
}: CollectionPageProps<Item>) {
  const isDesktop = useIsDesktop();
  const showSpinner = useDelayedSpinner(query.isPending);

  const documentTitle = <DocumentTitle title={title} />;
  const floatingAction = !isDesktop && <FloatingActions>{action}</FloatingActions>;

  if (query.isPending || showSpinner) {
    return (
      <Page title={title}>
        {documentTitle}
        {showSpinner && <PageSpinner label={texts.loading} />}
      </Page>
    );
  }

  if (query.isLoadingError) {
    return (
      <Page title={title} hideHeader={isDesktop}>
        {documentTitle}
        <LoadError
          title={texts.loadError.title}
          description={texts.loadError.description}
          onRetry={() => void query.refetch()}
        />
      </Page>
    );
  }

  if (query.data?.length === 0 && !openedId) {
    return (
      <Page title={title} hideHeader={isDesktop} className={styles.empty}>
        {documentTitle}
        <EmptyState
          illustration={<img src={emptyIllustration} alt="" width={210} height={281} />}
          title={texts.empty.title}
          description={texts.empty.description}
          action={isDesktop && action}
        />
        {floatingAction}
        {children}
      </Page>
    );
  }

  return (
    <div className={styles.layout} data-detail-open={openedId ? "" : undefined}>
      <Page title={title} actions={isDesktop && action} className={styles.list}>
        {!openedId && documentTitle}
        <div className={styles.content}>
          {filter}
          {renderList(query.data ?? [], nextPageLoader(query))}
        </div>
        <NextPageStatus query={query} texts={texts} />
        <ScrollToTop scrollsWith="parent" />
      </Page>
      <Outlet />
      {!openedId && floatingAction}
      {children}
    </div>
  );
}
