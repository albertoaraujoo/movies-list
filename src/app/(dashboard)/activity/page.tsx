import { auth } from "@/auth";
import { getActivityAction } from "@/actions/list-actions";
import { ActivityFeed } from "@/components/activity-feed";

export const dynamic = "force-dynamic";

const EMPTY = {
  mine: [],
  following: [],
  meta: {
    mine: { total: 0, page: 1, limit: 20, totalPages: 0 },
    following: { total: 0, page: 1, limit: 20, totalPages: 0 },
  },
};

export default async function ActivityPage() {
  const session = await auth();
  if (!session?.accessToken) return null;

  const activity = await getActivityAction("all", 1).catch(() => EMPTY);

  return <ActivityFeed initial={activity} />;
}
