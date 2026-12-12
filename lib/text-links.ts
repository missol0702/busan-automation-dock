export function textParts(text: string) {
  return text.split(/(https?:\/\/[^\s<>"]+)/g).map((part) => {
    if (!/^https?:\/\//i.test(part)) return { text: part };
    const clean=part.replace(/[.,!?;:。。，！？)\]}]+$/g,"");
    try {
      const url=new URL(clean);
      if (!["http:","https:"].includes(url.protocol)) return {text:part};
      return {text:part,href:url.href,linkText:clean,suffix:part.slice(clean.length)};
    } catch {return {text:part};}
  });
}
