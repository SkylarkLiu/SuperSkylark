import type { ReactElement } from "react";

type ContentRichProps = {
  content: ReactElement;
};

export function ContentRich({ content }: ContentRichProps) {
  return (
    <article className="mdx-content rounded-[32px] border border-white/10 bg-card/60 p-6 sm:p-8 lg:p-10">
      {content}
    </article>
  );
}
