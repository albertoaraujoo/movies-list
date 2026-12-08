"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { ActivityItem } from "@/components/activity-item";
import { Button } from "@/components/ui/button";
import { getActivityAction } from "@/actions/list-actions";
import type { ActivityLog, ActivityResponse } from "@/lib/types";

const EMPTY_META = { total: 0, page: 1, limit: 20, totalPages: 0 };

function mergeLatest(current: ActivityLog[], latest: ActivityLog[]) {
  const seen = new Set(current.map((item) => item.id));
  const fresh = latest.filter((item) => !seen.has(item.id));
  return fresh.length > 0 ? [...fresh, ...current] : current;
}

function appendUnique(current: ActivityLog[], next: ActivityLog[]) {
  const seen = new Set(current.map((item) => item.id));
  return [...current, ...next.filter((item) => !seen.has(item.id))];
}

interface ActivityFeedProps {
  initial: ActivityResponse;
}

export function ActivityFeed({ initial }: ActivityFeedProps) {
  const [mine, setMine] = useState(initial.mine);
  const [following, setFollowing] = useState(initial.following);
  const [mineMeta, setMineMeta] = useState(initial.meta?.mine ?? EMPTY_META);
  const [followingMeta, setFollowingMeta] = useState(initial.meta?.following ?? EMPTY_META);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadingMine, startMine] = useTransition();
  const [loadingFollowing, startFollowing] = useTransition();

  const refreshLatest = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const fresh = await getActivityAction("all", 1);
      setMine((current) => mergeLatest(current, fresh.mine));
      setFollowing((current) => mergeLatest(current, fresh.following));
      setMineMeta((current) => ({ ...fresh.meta.mine, page: current.page }));
      setFollowingMeta((current) => ({ ...fresh.meta.following, page: current.page }));
    } catch {
      // Mantém o que já está na tela se a atualização falhar.
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    function refreshIfVisible() {
      if (document.visibilityState === "visible") refreshLatest();
    }
    window.addEventListener("focus", refreshLatest);
    document.addEventListener("visibilitychange", refreshIfVisible);
    return () => {
      window.removeEventListener("focus", refreshLatest);
      document.removeEventListener("visibilitychange", refreshIfVisible);
    };
  }, [refreshLatest]);

  function loadMore(scope: "mine" | "following") {
    const meta = scope === "mine" ? mineMeta : followingMeta;
    const nextPage = meta.page + 1;
    const start = scope === "mine" ? startMine : startFollowing;
    start(async () => {
      const result = await getActivityAction(scope, nextPage);
      const incoming = scope === "mine" ? result.mine : result.following;
      const incomingMeta = scope === "mine" ? result.meta.mine : result.meta.following;
      if (scope === "mine") {
        setMine((current) => appendUnique(current, incoming));
        setMineMeta(incomingMeta);
      } else {
        setFollowing((current) => appendUnique(current, incoming));
        setFollowingMeta(incomingMeta);
      }
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display tracking-wider uppercase text-2xl sm:text-3xl text-foreground">
          Atividade
        </h1>
        <p className="font-sans text-sm text-muted-foreground mt-1">
          O que você fez e o que fizeram as pessoas que você segue ou que te seguem
          {isRefreshing ? " · atualizando" : ""}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <FeedColumn
          title="Atividade da sua rede"
          empty="Nenhuma atividade recente de quem você segue ou de quem te segue."
          items={following}
          total={followingMeta.total}
          loading={loadingFollowing}
          onLoadMore={() => loadMore("following")}
        />
        <FeedColumn
          title="Sua Atividade Recente"
          empty="Você ainda não registrou atividades."
          items={mine}
          total={mineMeta.total}
          loading={loadingMine}
          onLoadMore={() => loadMore("mine")}
        />
      </div>
    </div>
  );
}

function FeedColumn({
  title,
  empty,
  items,
  total,
  loading,
  onLoadMore,
}: {
  title: string;
  empty: string;
  items: ActivityLog[];
  total: number;
  loading: boolean;
  onLoadMore: () => void;
}) {
  const hasMore = items.length < total;

  return (
    <section className="space-y-4">
      <h2 className="font-display tracking-wider uppercase text-sm text-foreground border-b border-white/6 pb-2">
        {title}
        {total > 0 && (
          <span className="ml-2 font-sans text-xs normal-case tracking-normal text-muted-foreground">
            {items.length} de {total}
          </span>
        )}
      </h2>
      {items.length === 0 ? (
        <p className="font-sans text-sm text-muted-foreground py-4">{empty}</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <ActivityItem key={item.id} activity={item} />
          ))}
        </div>
      )}
      {hasMore && (
        <Button variant="outline" size="sm" disabled={loading} onClick={onLoadMore}>
          {loading ? "Carregando..." : "Carregar mais"}
        </Button>
      )}
    </section>
  );
}
