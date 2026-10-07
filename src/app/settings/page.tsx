import { signOut } from "@/app/actions";
import { SectionLabel, SettingsRow, TextButton, TopBar } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { Screen, layout } from "@/components/Screen";
import { When } from "@/components/When";
import { canUseTestMode, place, requireSetup } from "@/lib/session";
import { NotificationsRow } from "./NotificationsRow";
import { TestModeRow } from "./TestModeRow";

// 5.1 Settings — both partners can edit both locations (confirmed in 5.3)
export default async function Settings() {
  const { me, partner, couple, email } = await requireSetup();

  return (
    <form action={signOut} style={{ display: "contents" }}>
      <Screen
        footer={
          <>
            <SubmitButton variant="secondary" pendingLabel="Signing out…">
              Sign out
            </SubmitButton>
            <TextButton href="/settings/delete-account">Delete account</TextButton>
          </>
        }
      >
        <TopBar title="Settings" back="/mailbox" />
        <SectionLabel>Locations</SectionLabel>
        <div>
          <SettingsRow label={`You (${me.display_name})`} value={place(me)} action="Edit" href="/settings/location?who=me" />
          {partner ? (
            <SettingsRow
              label={partner.display_name ?? "Partner"}
              value={place(partner)}
              action="Edit"
              href="/settings/location?who=partner"
            />
          ) : (
            <SettingsRow label="Partner" value="Not joined yet" action="Invite" href="/pair/invite" />
          )}
        </div>
        <p className={`type-body-sm ${layout.muted}`}>
          Delivery times are based on these cities. Adjust them if either of you moves.
        </p>
        <SectionLabel>Account</SectionLabel>
        <div>
          <SettingsRow label="Email" value={email ?? ""} />
          <NotificationsRow on={me.notify_email} />
          <SettingsRow
            label="Partner"
            value={
              partner && couple.paired_at ? (
                <>
                  Paired with {partner.display_name} since <When iso={couple.paired_at} />
                </>
              ) : (
                `Invite code ${couple.invite_code}`
              )
            }
          />
        </div>
        {canUseTestMode(email) && (
          <>
            <SectionLabel>Testing</SectionLabel>
            <div>
              <TestModeRow on={couple.test_mode} />
            </div>
            <p className={`type-body-sm ${layout.muted}`}>
              One day of travel becomes one minute. Turning it on also speeds up letters already in the mail.
            </p>
          </>
        )}
      </Screen>
    </form>
  );
}
