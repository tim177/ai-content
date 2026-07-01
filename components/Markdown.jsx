import ReactMarkdown from "react-markdown";

export default function Markdown({ children }) {
  return (
    <div className="prose prose-sm max-w-none dark:prose-invert prose-pre:bg-muted prose-pre:text-foreground">
      <ReactMarkdown>{children || ""}</ReactMarkdown>
    </div>
  );
}
