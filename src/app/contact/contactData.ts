// Ways to reach Aden, read by the Contact window and the page view. The phone
// number in resume.json is left out of both on purpose.

import resume from "@/data/resume";

export const CONTACT_EMAIL = resume.basics.email ?? "";

export const DEFAULT_SUBJECT = "Portfolio conversation";

export function getMailto(subject = DEFAULT_SUBJECT, message = "") {
  const body = message ? `&body=${encodeURIComponent(message)}` : "";
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}${body}`;
}

export const CONTACT_LINKS = [
  {
    label: "Email",
    address: CONTACT_EMAIL,
    href: getMailto(),
    note: "The quickest way to reach me",
  },
  {
    label: "GitHub",
    address: "github.com/AG9898",
    href: "https://github.com/AG9898",
    note: "Source for PigeonCoop, Cloo, Glass Atlas and buddy",
  },
  {
    label: "LinkedIn",
    address: "linkedin.com/in/aden-guo-b39743362",
    href: "https://linkedin.com/in/aden-guo-b39743362",
  },
];

export const CONTACT_INVITATION =
  "If you email me, tell me a bit about the role or the project so I can give you a proper answer.";
