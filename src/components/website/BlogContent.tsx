import Image from "next/image";
import type { BlogContentBlock } from "@/lib/validations/blog";

export function blogHeadingId(text: string, index: number) {
  const slug = text
    .normalize("NFC")
    .toLocaleLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
  return `article-heading-${slug || "section"}-${index}`;
}

export function BlogContent({
  blocks,
}: {
  blocks: BlogContentBlock[];
}) {
  return (
    <div className="blog-prose space-y-6 text-base leading-8 text-slate-700 sm:text-lg sm:leading-9">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          const Tag = block.level;
          return (
            <Tag
              key={index}
              id={blogHeadingId(block.text, index)}
              className="scroll-mt-28 pt-4 text-2xl font-bold leading-tight text-[#0b3b5a] sm:text-3xl"
            >
              {block.text}
            </Tag>
          );
        }

        if (block.type === "paragraph") {
          return block.text ? <p key={index}>{block.text}</p> : null;
        }

        if (block.type === "list") {
          const List = block.ordered ? "ol" : "ul";
          const items = block.items.filter((item) => item.trim());
          return items.length ? (
            <List
              key={index}
              className={`space-y-2 ps-6 ${
                block.ordered ? "list-decimal" : "list-disc"
              }`}
            >
              {items.map((item, itemIndex) => (
                <li key={itemIndex}>{item}</li>
              ))}
            </List>
          ) : null;
        }

        if (block.type === "link") {
          return block.text ? (
            <p key={index}>
              <a
                href={block.href}
                target={block.href.startsWith("http") ? "_blank" : undefined}
                rel={
                  block.href.startsWith("http")
                    ? "noopener noreferrer"
                    : undefined
                }
                className="font-semibold text-[#187c78] underline decoration-2 underline-offset-4"
              >
                {block.text}
              </a>
            </p>
          ) : null;
        }

        if (block.type === "image") {
          if (!block.src) return null;
          return (
            <figure
              key={index}
              className="relative my-8 aspect-[16/9] overflow-hidden rounded-3xl bg-[#e8f1ef]"
            >
              <Image
                src={block.src}
                alt={block.alt}
                fill
                sizes="(max-width: 768px) 100vw, 760px"
                className="object-cover"
              />
              {block.alt && (
                <figcaption className="sr-only">{block.alt}</figcaption>
              )}
            </figure>
          );
        }

        if (block.type === "quote") {
          return block.text ? (
            <blockquote
              key={index}
              className="border-s-4 border-[#2b7a78] bg-[#edf6f5] px-6 py-5 text-xl font-semibold leading-relaxed text-[#0b3b5a]"
            >
              {block.text}
            </blockquote>
          ) : null;
        }

        return block.text ? (
          <p
            key={index}
            className="rounded-2xl bg-[#fff7df] px-5 py-4 font-semibold text-[#624c16]"
          >
            {block.text}
          </p>
        ) : null;
      })}
    </div>
  );
}
