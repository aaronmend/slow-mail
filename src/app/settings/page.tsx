import { ButtonLink, SectionLabel, SettingsRow, TextButton, TopBar } from "@/components/ui";
import { Screen, layout } from "@/components/Screen";
import { me, partner } from "@/lib/mock";

// 5.1 Settings — both partners can edit both locations (confirmed in 5.3)
export default function Settings() {
  return (
    <Screen
      footer={
        <>
          <ButtonLink variant="secondary" href="/">
            Sign out
          </ButtonLink>
          <TextButton href="/settings/delete-account">Delete account</TextButton>
        </>
      }
    >
      <TopBar title="Settings" back="/mailbox" />
      <SectionLabel>Locations</SectionLabel>
      <div>
        <SettingsRow label={`You (${me.name})`} value={`${me.city}, ${me.region}`} action="Edit" href="/settings/partner-location?self=1" />
        <SettingsRow label={partner.name} value={`${partner.city}, ${partner.region}`} action="Edit" href="/settings/partner-location" />
      </div>
      <p className={`type-body-sm ${layout.muted}`}>
        Delivery times are based on these cities. Adjust them if either of you moves.
      </p>
      <SectionLabel>Account</SectionLabel>
      <div>
        <SettingsRow label="Email" value="you@example.com" action="›" />
        <SettingsRow label="Notifications" value="Email me when a letter arrives" action="On" />
        <SettingsRow label="Partner" value={`Paired with ${partner.name} since Oct 1`} action="›" />
      </div>
    </Screen>
  );
}
