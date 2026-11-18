import { BUSINESS } from "../_content/business";
import { legalMetadata, renderLegal, type LegalProps } from "../_lib/route";

export const generateMetadata = (props: LegalProps) => legalMetadata(BUSINESS, "/business", props);

export default function BusinessPage(props: LegalProps) {
  return renderLegal(BUSINESS, props);
}
