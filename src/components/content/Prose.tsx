import Markdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";

/**
 * Markdown from the admin panel. Rendered on the server, so code highlighting ships
 * no JavaScript: highlight.js only adds `hljs-*` classes, coloured in globals.css.
 * Headings shift down one level because the page title is the only h1.
 */
export default function Prose({ children, className = "" }: { children: string; className?: string }) {
  return (
    <div className={`prose-body ${className}`}>
      <Markdown
        rehypePlugins={[[rehypeHighlight, { detect: false, ignoreMissing: true }]]}
        components={{ h1: "h2" }}
      >
        {children}
      </Markdown>
    </div>
  );
}
