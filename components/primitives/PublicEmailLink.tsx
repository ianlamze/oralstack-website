import type { ReactNode } from "react";

// The production edge protects ordinary email links and leaves noscript content intact.
export default function PublicEmailLink({
  address,
  className,
  children,
}: {
  address: string;
  className: string;
  children?: ReactNode;
}) {
  const href = `mailto:${address}`;
  const content = children ?? address;
  return (
    <>
      <a href={href} className={`${className} [@media(scripting:none)]:hidden`}>
        {content}
      </a>
      <noscript>
        <a href={href} className={className}>
          {content}
        </a>
      </noscript>
    </>
  );
}
