import { COMPANY_INTL as C } from "@/lib/company";
import type { LegalDoc } from "../types";

/** 환불정책 영어 번역본. 항목 번호와 내용은 ko 와 일대일. 이용권은 화면 표기대로 "tickets". */
export const en: LegalDoc = {
  title: "Refund Policy",
  description: "Refund rules for Project Saju tickets and how to request a refund",
  updatedAt: "2026-11-18",
  Body: () => (
    <>
      <p>
        This policy sets out the refund rules for tickets sold by {C.name} (the
        &ldquo;Company&rdquo;) and how to request a refund. It applies together with Article 5 of
        the Terms of Service.
      </p>

      <h2>1. When a Refund Is Available</h2>
      <ul>
        <li>
          A refund is available <strong>within 7 days of the payment date</strong>, as long as{" "}
          <strong>unused tickets</strong> from that payment remain.
        </li>
        <li>If no tickets have been used, the full amount paid is refunded.</li>
      </ul>

      <h2>2. Refund Amount</h2>
      <ul>
        <li>
          If some tickets have been used, the amount for the used tickets is deducted from the
          amount paid. Used tickets are counted at the single-ticket price in the currency of the
          payment (KRW 1,000, JPY 150 or USD 1.00).
        </li>
        <li>Bonus tickets added to a bundle purchase are not included in the refund amount.</li>
      </ul>

      <h2>3. When a Refund Is Not Available</h2>
      <ul>
        <li>
          Tickets that have already been used. Using a ticket provides digital content such as a
          report immediately, so used tickets are not refunded (Article 17(2)(5) of the Republic of
          Korea&rsquo;s Act on the Consumer Protection in Electronic Commerce).
        </li>
        <li>Payments made more than 7 days ago.</li>
      </ul>

      <h2>4. Causes Attributable to the Company</h2>
      <p>
        Where the cause is attributable to the Company, for example a report that was not
        provided, a serious generation error or a duplicate payment, the full amount is refunded
        regardless of the rules above.
      </p>

      <h2>5. How to Request a Refund</h2>
      <ul>
        <li>
          After logging in, open &ldquo;Request a refund&rdquo; in the menu and choose the payment
          you want refunded.
        </li>
        <li>
          Or write to <a href={`mailto:${C.contactEmail}`}>{C.contactEmail}</a>.
        </li>
      </ul>

      <h2>6. How Refunds Are Processed</h2>
      <ul>
        <li>Refunds are returned to the payment method used for the purchase.</li>
        <li>
          Payments in Korean won (KRW) are cancelled through the payment service provider (PortOne
          and its connected payment gateways). Depending on the card issuer, it can take several
          business days for the money to arrive.
        </li>
        <li>
          For payments in other currencies (Japanese yen or US dollars), the refund is received and
          processed through Paddle.com, the Merchant of Record. Approval and the return of funds
          can take some time.
        </li>
      </ul>
    </>
  ),
};
