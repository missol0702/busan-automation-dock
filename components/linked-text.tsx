import { Fragment } from "react";
import { textParts } from "@/lib/text-links";

export function LinkedText({text}:{text:string}) {
  return <>{textParts(text).map((part,i)=><Fragment key={i}>{part.href?<><a className="content-link" href={part.href} target="_blank" rel="noopener noreferrer">{part.linkText}</a>{part.suffix}</>:part.text}</Fragment>)}</>;
}
