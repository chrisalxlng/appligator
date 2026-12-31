import geistUrl from "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url";
import interUrl from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";

const pixelRatio = 2;

export function resolveCssVariables(markup: string, styles: CSSStyleDeclaration) {
  return markup.replace(/var\((--[\w-]+)\)/g, (_, name: string) =>
    styles.getPropertyValue(name).trim(),
  );
}

async function toDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function fontFace(family: string, url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Loading the font ${family} failed`);
  const source = await toDataUrl(await response.blob());
  return `@font-face{font-family:"${family}";font-weight:100 900;src:url(${source})}`;
}

// An image can't use the styles and fonts of the page, so they become part of its markup.
export async function svgToPng(svg: SVGSVGElement) {
  const fontFaces = await Promise.all([
    fontFace("Geist Variable", geistUrl),
    fontFace("Inter Variable", interUrl),
  ]);
  const markup = resolveCssVariables(
    new XMLSerializer().serializeToString(svg),
    getComputedStyle(document.documentElement),
  ).replace(/^<svg[^>]*>/, (tag) => `${tag}<style>${fontFaces.join("")}</style>`);

  const image = new Image();
  image.src = await toDataUrl(new Blob([markup], { type: "image/svg+xml" }));
  await image.decode();

  const canvas = document.createElement("canvas");
  canvas.width = svg.width.baseVal.value * pixelRatio;
  canvas.height = svg.height.baseVal.value * pixelRatio;
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Drawing failed")))),
  );
}
