import { MessageCircle, Share2 } from "lucide-react";
import { SocialIcon } from "@/components/ui/Icons";
import { CopyLinkButton } from "./CopyLinkButton";

export interface ShareLinksProps {
  url: string;
  title: string;
  labels: { share: string; copy: string; copied: string; openInNewTab: string };
}

const chip =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[#151c2c]/12 bg-[#fbf8f5] px-3.5 text-xs font-semibold text-[#151c2c] shadow-[0_6px_16px_-12px_rgba(21,28,44,0.2)] transition-[border-color,box-shadow,color,background-color,transform] duration-200 hover:-translate-y-px hover:border-[#ff8a24]/65 hover:bg-white hover:text-[#d44d00] motion-reduce:hover:translate-y-0";

export function ShareLinks({ url, title, labels }: ShareLinksProps) {
  const u = encodeURIComponent(url);
  const text = encodeURIComponent(title);
  const targets = [
    {
      name: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
      icon: <SocialIcon network="linkedin" size={14} />,
    },
    {
      name: "X",
      href: `https://twitter.com/intent/tweet?url=${u}&text=${text}`,
      icon: <SocialIcon network="x" size={13} />,
    },
    {
      name: "WhatsApp",
      href: `https://wa.me/?text=${text}%20${u}`,
      icon: <MessageCircle aria-hidden="true" className="size-3.5" />,
    },
  ];
  return (
    <div>
      <p className="mb-3.5 inline-flex items-center gap-2 font-display text-sm font-bold text-[#151c2c]">
        <Share2 aria-hidden="true" className="size-4 text-[#e45500]" />
        <span>{labels.share}</span>
      </p>
      <ul className="grid grid-cols-2 gap-2">
        {targets.map((target) => (
          <li key={target.name}>
            <a
              href={target.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${target.name} (${labels.openInNewTab})`}
              data-cursor="pointer"
              className={`${chip} w-full`}
            >
              {target.icon}
              <span dir="ltr">{target.name}</span>
            </a>
          </li>
        ))}
        <li>
          <CopyLinkButton
            url={url}
            copyLabel={labels.copy}
            copiedLabel={labels.copied}
            className={`${chip} w-full`}
          />
        </li>
      </ul>
    </div>
  );
}
