import { ButtonLink, ImagePlaceholder, StepHeader } from "@/components/ui";
import { Screen, layout } from "@/components/Screen";

// 1.5 Location — explain the "why" before the OS prompt; manual city picker is the fallback
export default function Location() {
  return (
    <Screen
      footer={
        <>
          <ButtonLink href="/pair/invite">Use my location</ButtonLink>
          <ButtonLink variant="secondary" href="/settings/partner-location?self=1">
            Choose a city instead
          </ButtonLink>
        </>
      }
    >
      <StepHeader glyph="⌖" step={4} />
      <h1 className="type-display-md">Where do you live?</h1>
      <p className={`type-body-md ${layout.muted}`}>
        Your city postmarks your letters and sets delivery time. We never share your exact location.
      </p>
      <ImagePlaceholder height={300} label="Map" />
    </Screen>
  );
}
