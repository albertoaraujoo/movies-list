import { auth } from "@/auth";
import { getWatchedMoviesAction } from "@/actions/movie-actions";
import { WatchedPageContent } from "@/components/watched-page-content";

const EMPTY_META = { total: 0, page: 1, limit: 20, totalPages: 0 };

export default async function WatchedPage() {
  const session = await auth();
  if (!session?.accessToken) return null;

  const response = await getWatchedMoviesAction(1).catch(() => ({
    data: [],
    meta: EMPTY_META,
  }));

  return <WatchedPageContent movies={response.data} meta={response.meta} />;
}
