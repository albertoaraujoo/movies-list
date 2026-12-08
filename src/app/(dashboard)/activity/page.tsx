import { auth } from "@/auth";
import { getActivityAction } from "@/actions/list-actions";
import { ActivityItem } from "@/components/activity-item";

export const dynamic = "force-dynamic";

export default async function ActivityPage() {
  const session = await auth();
  if (!session?.accessToken) return null;

  const activity = await getActivityAction("all").catch(() => ({
    mine: [],
    following: [],
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display tracking-wider uppercase text-2xl sm:text-3xl text-foreground">
          Atividade
        </h1>
        <p className="font-sans text-sm text-muted-foreground mt-1">
          O que você fez e o que fizeram as pessoas que você segue ou que te seguem
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="space-y-4">
          <h2 className="font-display tracking-wider uppercase text-sm text-foreground border-b border-white/6 pb-2">
            Atividade da sua rede
          </h2>
          {activity.following.length === 0 ? (
            <p className="font-sans text-sm text-muted-foreground py-4">
              Nenhuma atividade recente de quem você segue ou de quem te segue.
            </p>
          ) : (
            <div className="space-y-3">
              {activity.following.map((item) => (
                <ActivityItem key={item.id} activity={item} />
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="font-display tracking-wider uppercase text-sm text-foreground border-b border-white/6 pb-2">
            Sua Atividade Recente
          </h2>
          {activity.mine.length === 0 ? (
            <p className="font-sans text-sm text-muted-foreground py-4">
              Você ainda não registrou atividades.
            </p>
          ) : (
            <div className="space-y-3">
              {activity.mine.map((item) => (
                <ActivityItem key={item.id} activity={item} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
