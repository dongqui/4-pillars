import { PRIVACY } from "../_content/privacy";
import { legalMetadata, renderLegal, type LegalProps } from "../_lib/route";

export const generateMetadata = (props: LegalProps) => legalMetadata(PRIVACY, "/privacy", props);

export default function PrivacyPage(props: LegalProps) {
  return renderLegal(PRIVACY, props);
}
