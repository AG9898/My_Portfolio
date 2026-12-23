import Image from "next/image";
import PhoneBody from "./PhoneBody";
import { getStillSrc } from "./waypointData";

/** The phone, small enough for the Dock. */
export default function PhoneThumbnail() {
  return (
    <span className="block w-[33%]">
      <PhoneBody className="w-full">
        <Image
          src={getStillSrc("today", "daylight")}
          alt=""
          width={786}
          height={1704}
          unoptimized
          draggable={false}
          className="absolute inset-0 h-full w-full"
        />
      </PhoneBody>
    </span>
  );
}
