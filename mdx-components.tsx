import type { MDXComponents } from "mdx/types";
import Link from "next/link";

const components: MDXComponents = {
  a: ({ href = "", ...props }) => {
    const isInternal = href.startsWith("/");

    if (isInternal) {
      return <Link href={href} {...props} />;
    }

    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        {...props}
      />
    );
  },
};

export function useMDXComponents(): MDXComponents {
  return components;
}
