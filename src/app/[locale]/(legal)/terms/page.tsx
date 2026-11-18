import { TERMS } from "../_content/terms";
import { legalMetadata, renderLegal, type LegalProps } from "../_lib/route";

export const generateMetadata = (props: LegalProps) => legalMetadata(TERMS, "/terms", props);

export default function TermsPage(props: LegalProps) {
  return renderLegal(TERMS, props);
}
