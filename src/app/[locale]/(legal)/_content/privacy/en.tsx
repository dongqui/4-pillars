import { COMPANY_INTL as C } from "@/lib/company";
import type { LegalDoc } from "../types";

/** 개인정보처리방침 영어 번역본. 항목 번호와 내용은 ko 와 일대일. */
export const en: LegalDoc = {
  title: "Privacy Policy",
  description: "Privacy Policy for Project Saju",
  updatedAt: "2026-11-18",
  Body: () => (
    <>
      <p>
        {C.name} (the &ldquo;Company&rdquo;) takes users&rsquo; personal information seriously and
        complies with the Republic of Korea&rsquo;s Personal Information Protection Act and other
        applicable laws. The items of personal information the Company processes, and the purposes
        of processing, are as follows.
      </p>

      <h2>1. Personal Information Collected</h2>
      <ul>
        <li>Social login account identifier, email address and nickname</li>
        <li>
          Details entered to calculate a chart: name, date and time of birth, gender and
          (optionally) place of birth
        </li>
        <li>
          Payment information: transaction and order identifiers (card details and the like are
          handled by the payment service provider and are not stored by the Company)
        </li>
      </ul>

      <h2>2. Purposes of Use</h2>
      <ul>
        <li>Generating and providing Four Pillars (Saju) reports</li>
        <li>Processing payments and refunds</li>
        <li>Responding to inquiries and operating the Service</li>
      </ul>

      <h2>3. Retention Period</h2>
      <p>
        As a rule, personal information is destroyed without delay when a user closes their
        account. However, transaction and payment records that must be kept under the Republic of
        Korea&rsquo;s Act on the Consumer Protection in Electronic Commerce and other applicable
        laws are retained for the period those laws require (for example, five years for records
        of payment and the supply of goods).
      </p>
      <p>
        A name, date and time of birth and gender entered without logging in are not saved as
        member information. So that they can be moved to an account at login, they are kept in
        temporary storage (Upstash) for 7 days and then deleted automatically, and they are
        deleted immediately on logout.
      </p>

      <h2>4. Service Providers (Outsourced Processing)</h2>
      <p>To provide the Service, the Company outsources the processing of personal information to the following service providers.</p>
      <ul>
        <li>PortOne and its connected payment gateways (NHN KCP and others): payment and refund processing</li>
        <li>Paddle (United Kingdom): payment and refund processing for currencies other than Korean won</li>
        <li>Neon: database storage and operation</li>
        <li>Upstash: session management and temporary storage of details entered by non-members</li>
        <li>Social login providers (Kakao, LINE, Google): login authentication</li>
        <li>Vercel: hosting and deployment of the Service</li>
        <li>
          DeepSeek: generation of AI reports (information that can identify a person, such as a
          name or date of birth, is not sent; only non-identifying information such as the chart
          and gender is sent)
        </li>
      </ul>
      <p>
        Some of these processors, including Vercel (United States) and DeepSeek (China), are
        located outside the Republic of Korea, and personal information is processed only to the
        extent needed to provide the Service.
      </p>

      <h2>5. User Rights</h2>
      <p>
        Users may request access to, correction of, deletion of, or suspension of processing of
        their personal information by writing to{" "}
        <a href={`mailto:${C.contactEmail}`}>{C.contactEmail}</a>.
      </p>

      <h2>6. Destruction of Personal Information</h2>
      <p>
        Personal information is destroyed without delay once its retention period has passed or
        the purpose of processing has been achieved. Electronic files are deleted in a way that
        cannot be recovered.
      </p>

      <h2>7. Privacy Officer</h2>
      <p>
        Name: {C.ceo} / Contact: <a href={`mailto:${C.contactEmail}`}>{C.contactEmail}</a>
      </p>

      <h2>8. Notice of Changes</h2>
      <p>If this policy changes, the Company announces the changes through a notice within the Service.</p>
    </>
  ),
};
