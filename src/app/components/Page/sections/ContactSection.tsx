"use client";

// The shortest sheet: an invitation, the address, and two other places to look.

import { CopyButton } from "@/app/components/WindowContent/parts";
import {
  CONTACT_EMAIL,
  CONTACT_INVITATION,
  CONTACT_LINKS,
  getMailto,
} from "@/app/contact/contactData";
import { TEXT_LINK } from "../pageParts";
import { FactLink, Sheet } from "../Sheet";

export default function ContactSection() {
  const [name, host] = CONTACT_EMAIL.split("@");
  const profiles = CONTACT_LINKS.filter((link) => link.href.startsWith("http"));

  return (
    <Sheet app="contact" title="Contact">
      <div
        data-guide-spot="paths"
        className="grid items-start gap-x-12 gap-y-7 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
      >
        <div className="text-[16px] leading-[1.6]">
          <p className="max-w-[62ch]">{CONTACT_INVITATION}</p>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2.5">
            <a href={getMailto()} className={`text-[20px] font-semibold ${TEXT_LINK}`}>
              {name}
              <wbr />@{host}
            </a>
            <CopyButton text={CONTACT_EMAIL} label="Copy the email address" />
          </p>
        </div>
        <ul className="divide-y divide-rule border-y border-rule text-[14px] leading-[1.5]">
          {profiles.map((link) => (
            <li key={link.href} className="py-2.5">
              <FactLink href={link.href}>{link.address}</FactLink>
              {link.note && <span className="block text-ink-soft">{link.note}</span>}
            </li>
          ))}
        </ul>
      </div>
    </Sheet>
  );
}
