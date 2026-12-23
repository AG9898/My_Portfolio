import {
  Disclosure,
  DisclosureGroup,
  Note,
} from "@/app/components/WindowContent/parts";
import { BFR_CHANGES, BFR_CHANGES_NOTE, BFR_MAIN_CHANGES } from "./bfrData";

/** The changes the account is about: when, what, and what each one did. */
export function MainChanges() {
  return (
    <ol className="divide-y divide-rule border-y border-rule text-[14px] leading-[1.5]">
      {BFR_MAIN_CHANGES.map((change) => (
        <li
          key={change.title}
          className="grid gap-x-4 py-2 win-sm:grid-cols-[6.5rem_minmax(0,1fr)]"
        >
          <p className="flex gap-2 win-sm:block">
            <span className="block tabular-nums">{change.date}</span>
            <span className="block text-ink-soft">{change.basis}</span>
          </p>
          <div>
            <p className="font-medium">{change.title}</p>
            <p className="text-ink-soft">{change.result}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Every change, with what it was like before and what was done. */
export default function ChangeList() {
  return (
    <>
      <DisclosureGroup>
        {BFR_CHANGES.map((change) => (
          <Disclosure
            key={change.title}
            title={change.title}
            result={
              <>
                {change.date}
                {change.basis && `, ${change.basis.toLowerCase()}`}. {change.result}
              </>
            }
          >
            <p>{change.before}</p>
            <p>{change.change}</p>
          </Disclosure>
        ))}
      </DisclosureGroup>
      <Note>{BFR_CHANGES_NOTE}</Note>
    </>
  );
}
