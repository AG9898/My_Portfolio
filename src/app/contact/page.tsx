"use client";

import { useState, type ReactNode } from "react";
import { Send } from "lucide-react";
import { CopyButton, LinkRows, MAIN_BUTTON } from "@/app/components/WindowContent/parts";
import {
  CONTACT_EMAIL,
  CONTACT_INVITATION,
  CONTACT_LINKS,
  DEFAULT_SUBJECT,
  getMailto,
} from "./contactData";

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-11 items-center gap-3 border-b border-rule px-5 win-md:px-7">
      <label htmlFor={htmlFor} className="w-12 shrink-0 text-ink-soft win-sm:w-14">
        {label}
      </label>
      {children}
    </div>
  );
}

export default function Contact() {
  const [subject, setSubject] = useState(DEFAULT_SUBJECT);
  const [message, setMessage] = useState("");

  const mailto = getMailto(subject, message);
  const field =
    "min-w-0 flex-1 rounded-sm bg-transparent text-ink placeholder:text-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

  return (
    <div className="win-container relative flex h-full flex-col overflow-hidden bg-paper text-[14px] text-ink">
      <div className="flex h-11 shrink-0 items-center gap-3 border-b border-rule bg-bar px-3">
        <a href={mailto} className={MAIN_BUTTON}>
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          Send
        </a>
        <p className="min-w-0 truncate text-[12px] text-ink-soft">Opens in your own mail app</p>
      </div>

      <div className="relative min-h-0 flex-1 overflow-y-auto">
        <h1 className="sr-only">Contact Aden Guo</h1>
        <Field label="To">
          <span className="min-w-0 flex-1 select-all break-words py-2 text-[13px] win-sm:text-[14px]">{CONTACT_EMAIL}</span>
          <CopyButton text={CONTACT_EMAIL} label="Copy the email address" />
        </Field>
        <Field label="Subject" htmlFor="contact-subject">
          <input
            id="contact-subject"
            type="text"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            className={`${field} h-8`}
          />
        </Field>
        <div className="px-5 pt-4 win-md:px-7">
          <label htmlFor="contact-message" className="sr-only">
            Message
          </label>
          <textarea
            id="contact-message"
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              // Grow with the text, so the window keeps its one scrollbar.
              event.target.style.height = "auto";
              event.target.style.height = `${event.target.scrollHeight}px`;
            }}
            rows={5}
            placeholder="Hi Aden,"
            className={`${field} block w-full resize-none overflow-hidden text-[15px] leading-[1.6]`}
          />
        </div>

        <div className="px-5 pb-7 pt-3 win-md:px-7">
          <p className="text-[12px] leading-[1.5] text-ink-soft">
            {CONTACT_INVITATION} This page doesn&apos;t send or store what you type.
          </p>
          <div data-guide-spot="paths" className="mt-6">
            <h2 className="mb-2 font-semibold">Ways to reach me</h2>
            <LinkRows links={CONTACT_LINKS} />
          </div>
        </div>
      </div>
    </div>
  );
}
