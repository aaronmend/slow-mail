import { ButtonLink } from "@/components/ui";
import { PhotoScreen } from "@/components/Screen";
import { me, partner } from "@/lib/mock";

// 3.4 On its way
export default function Sent() {
  return (
    <PhotoScreen src="/photos/on-its-way.jpg" footer={<ButtonLink variant="light" href="/mailbox">Back to mailbox</ButtonLink>}>
      <h1 className="type-display-md">Your letter is on its way!</h1>
      <p className="type-body-md">
        Your letter left {me.city}. {partner.name} can open it around Fri, Oct 9.
      </p>
    </PhotoScreen>
  );
}
