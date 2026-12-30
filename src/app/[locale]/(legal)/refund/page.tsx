import { REFUND } from "../_content/refund";
import { legalMetadata, renderLegal, type LegalProps } from "../_lib/route";

export const generateMetadata = (props: LegalProps) => legalMetadata(REFUND, "/refund", props);

export default function RefundPage(props: LegalProps) {
  return renderLegal(REFUND, props);
}
