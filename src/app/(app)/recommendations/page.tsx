"use client";
import Link from "next/link";
import { SaveProgressPrompt } from "@/components/account";
import { RequireProfile } from "@/components/require-profile";
import { RecommendationCard, RoleCard } from "@/components/roles";
import { ScoreDisclaimer } from "@/components/trust";
import { LinkButton, PageHeader } from "@/components/ui";
import { ROLES, getRole } from "@/lib/data/roles";
import { rankRoles } from "@/lib/matching/engine";

export default function RecommendationsPage() {
  return (
    <RequireProfile>
      {(s) => {
        const recIds = new Set(s.recommendations.map((r) => r.role_id));
        // Alternatives: next-best roles from other categories than the top picks.
        const topCats = new Set(s.recommendations.map((r) => getRole(r.role_id)?.category));
        const alternatives = rankRoles(s.user.profile_data, ROLES)
          .filter((m) => !recIds.has(m.role_id) && !topCats.has(getRole(m.role_id)?.category))
          .slice(0, 3);
        const name = s.user.display_name;
        return (
          <>
            <PageHeader
              title={name ? `${name}, אלה התפקידים שעשויים להתאים לך` : "התפקידים שעשויים להתאים לך"}
              subtitle="ההמלצות מבוססות על תחומי העניין, הלימודים, המיומנויות וההעדפות שמסרת. לכל המלצה מצורף פירוט שקוף של מה שהשפיע עליה."
              actions={
                <>
                  <LinkButton href="/profile" variant="secondary" size="sm" icon="edit">עריכת פרופיל</LinkButton>
                  <LinkButton href="/roles" variant="secondary" size="sm" icon="grid">לכל התפקידים</LinkButton>
                </>
              }
            />
            <div className="mb-6"><SaveProgressPrompt /></div>
            <div className="mb-6"><ScoreDisclaimer /></div>
            <div className="space-y-4">
              {s.recommendations.map((rec, i) => (
                <RecommendationCard key={rec.id} rec={rec} rank={i + 1} isTarget={s.targetRoleId === rec.role_id} />
              ))}
            </div>

            {alternatives.length > 0 && (
              <section className="mt-12">
                <h2 className="text-xl font-semibold">כיוונים חלופיים שכדאי להכיר</h2>
                <p className="mt-1 text-sm text-muted">תפקידים מתחומים אחרים שגם בהם נמצאה התאמה מסוימת — כדי לא לסגור אפשרויות מוקדם מדי.</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {alternatives.map((m) => {
                    const role = getRole(m.role_id);
                    return role ? <RoleCard key={role.id} role={role} /> : null;
                  })}
                </div>
              </section>
            )}
            <p className="mt-10 text-center text-sm text-muted">
              רוצים לראות איך ההכנה יכולה להיראות? <Link href="/simulator" className="text-accent hover:underline">נסו את סימולטור המסלולים</Link>
            </p>
          </>
        );
      }}
    </RequireProfile>
  );
}
