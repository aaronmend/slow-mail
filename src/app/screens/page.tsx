import Link from "next/link";
import { SectionLabel } from "@/components/ui";
import { Screen } from "@/components/Screen";

// Dev index — every screen mapped to its Figma frame number. Delete before launch.
const flows: [string, [string, string][]][] = [
  ["1 · Onboarding", [["1.1 Welcome", "/"], ["1.2 Email", "/onboarding/email"], ["1.3 Check inbox", "/onboarding/check-inbox"], ["1.4 Name", "/onboarding/name"], ["1.5 Location", "/onboarding/location"]]],
  ["2 · Pairing", [["2.1 Invite partner", "/pair/invite"], ["2.2 Waiting for partner", "/pair/waiting"], ["2.3 Enter code", "/pair/join"], ["2.4 Connected", "/pair/connected"]]],
  ["3 · Write & send", [["3.1 Compose (+3.1a)", "/write"], ["3.2 Fold & seal", "/write/seal"], ["3.3 Ready to send", "/write/send"], ["3.4 On its way", "/write/sent"]]],
  ["4 · Mailbox", [["4.1 No new mail", "/mailbox"], ["4.2 New mail", "/mailbox?new=1"], ["4.3 New letters", "/mailbox/new"], ["4.4 Swipe to open", "/letters/n1/open"], ["4.5 Reading", "/letters/a1"]]],
  ["5 · Settings", [["5.1 Settings", "/settings"], ["5.2 + 5.3 Edit partner location", "/settings/partner-location"], ["5.4 Delete account", "/settings/delete-account"]]],
];

export default function Screens() {
  return (
    <Screen>
      <h1 className="type-display-md">All screens</h1>
      {flows.map(([name, screens]) => (
        <section key={name} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <SectionLabel>{name}</SectionLabel>
          {screens.map(([label, href]) => (
            <Link key={href} href={href} className="type-body-md" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
              {label}
            </Link>
          ))}
        </section>
      ))}
    </Screen>
  );
}
