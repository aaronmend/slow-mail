import { ButtonLink, SectionLabel, TopBar } from "@/components/ui";
import { Screen } from "@/components/Screen";
import { letters, mayaLetter } from "@/lib/mock";
import styles from "../../mailbox/mailbox.module.css";

// 4.5 Reading
export default async function Reading({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const letter = letters.find((l) => l.id === id);
  const from = letter?.from ?? "Maya";
  const body = letter?.body || mayaLetter;

  return (
    <Screen footer={<ButtonLink href="/write">Write back</ButtonLink>}>
      <TopBar title={`From ${from}`} back="/mailbox" />
      <SectionLabel as="p">Sent from {letter?.fromCity ?? "Lisbon"}, Portugal · Sep 30</SectionLabel>
      <article className={`type-letter-body ${styles.letterBody}`}>{body}</article>
    </Screen>
  );
}
