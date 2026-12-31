import { Spinner } from "@appligator/ui";
import { LoadError } from "../loading/LoadError.tsx";

export interface PagedQuery {
  isFetchNextPageError: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  fetchNextPage: () => Promise<unknown>;
}

export interface NextPageTexts {
  loadingMore: string;
  loadMoreError: { title: string; description: string };
}

export function nextPageLoader(query: PagedQuery) {
  const canLoad = query.hasNextPage && !query.isFetchingNextPage && !query.isFetchNextPageError;
  return canLoad ? () => void query.fetchNextPage() : undefined;
}

export function NextPageStatus({ query, texts }: { query: PagedQuery; texts: NextPageTexts }) {
  return (
    <>
      {query.isFetchingNextPage && <Spinner label={texts.loadingMore} />}
      {query.isFetchNextPageError && (
        <LoadError
          title={texts.loadMoreError.title}
          description={texts.loadMoreError.description}
          onRetry={() => void query.fetchNextPage()}
        />
      )}
    </>
  );
}
