import { cn } from "@/lib/utils";
import { SVGProps } from "react";

export function MetamaskIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      {...props}
      className={cn("h-6 w-6", props.className)}
    >
      <path
        fill="#E2761B"
        d="M58.7 179.8l-56.5-32.6L2.3 50.3l56.4 32.6 38 21.9v43.8z"
      ></path>
      <path
        fill="#E4761B"
        d="M2.2 50.3L58.7 19.7l56.5 32.5v65.1l-18.3 10.5V74.1L58.7 50.3 20.8 72.2v85.1z"
      ></path>
      <path
        fill="#E4761B"
        d="M115.2 117.4V52.2L171.7 20l56.5 32.6v65.2l-18.4 10.5V74.5l-38-21.9-38.2 21.9v85l18.4 10.5z"
      ></path>
      <path
        fill="#D7C1B3"
        d="M133.5 137.9V94.1l18.4-10.5 18.3 10.5v43.8l-18.3 10.5-18.4-10.5z"
      ></path>
      <path
        fill="#233447"
        d="M151.9 83.6l18.3 10.5 18.4-10.5-18.4-10.5-18.3 10.5z"
      ></path>
      <path
        fill="#F6851B"
        d="M97.2 117.3l-18.4-10.6-18.4 10.6 18.4 10.5 18.4-10.5z"
      ></path>
      <path
        fill="#CD6116"
        d="M115.2 117.4l-18 10.4-18.4-10.5V73.6l18.4-10.5 18.3 10.5v43.8z"
      ></path>
      <path
        fill="#161616"
        d="M78.8 106.8l.2.3v.1l18.2 10.2 18.2-10.5V73.8L97.2 63.3l-18.4 10.5z"
      ></path>
      <path
        fill="#763D16"
        d="M115.5 137.9l-18.3 10.5-18.4-10.5v-43.8l18.4-10.5 18.3 10.5v43.8z"
      ></path>
    </svg>
  );
}
