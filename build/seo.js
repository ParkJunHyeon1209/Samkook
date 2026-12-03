import { dimensionTableGroups } from "../src/data/dimensionTableGroups.js";

const origin = "https://www.samguksteel.com";
const company = "삼국철강(주)";

const pages = [
  ["/products", "주요제품", "삼국철강의 H형강, 앵글, 쟌넬, 철판, 복공판 등 주요 철강재와 제품별 규격을 확인하세요."],
  ["/inventory", "보유 재고", "삼국철강이 보유한 H형강, 철판, 가설자재 등 철강재의 품목과 사진을 확인하세요."],
  ["/company/directions", "찾아오시는 길", "삼국철강의 위치와 방문 경로, 전화 및 이메일 연락처를 확인하세요."],
  ["/company/values", "핵심가치", "삼국철강이 사업과 고객 관계에서 중요하게 여기는 핵심가치를 소개합니다."],
];

for (const group of dimensionTableGroups) {
  const groupPath = `/products/${group.slug}`;
  pages.push([groupPath, `${group.title} 제품 안내`, `삼국철강의 ${group.title} 제품과 품목별 치수 및 중량 정보를 확인하세요.`]);

  for (const table of group.tables) {
    const path = `${groupPath}/${table.slug}`;
    const aliases = (table.previousSlugs ?? []).map((slug) => `${groupPath}/${slug}`);
    pages.push([path, `${table.title} 규격표`, `삼국철강의 ${table.title} 규격표에서 제품별 치수와 중량을 확인하세요.`, aliases]);
  }
}

const escapeHtml = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

function renderPage(template, title, description, canonical) {
  const pageTitle = escapeHtml(`${title} | ${company}`);
  const summary = escapeHtml(description);
  const socialTags = canonical
    ? `<meta property="og:title" content="${pageTitle}" />
    <meta property="og:description" content="${summary}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="ko_KR" />
    <link rel="canonical" href="${canonical}" />`
    : '<meta name="robots" content="noindex" />';

  return template.replace(
    /<!-- page-metadata:start -->[\s\S]*?<!-- page-metadata:end -->/,
    () => `<title>${pageTitle}</title>
    <meta name="description" content="${summary}" />
    ${socialTags}`,
  );
}

export function seoPages() {
  return {
    name: "samguk-seo-pages",
    apply: "build",
    enforce: "post",
    generateBundle(_options, bundle) {
      const template = String(bundle["index.html"].source);

      for (const [path, title, description, aliases = []] of pages) {
        const source = renderPage(template, title, description, origin + path);
        for (const route of [path, ...aliases]) {
          this.emitFile({ type: "asset", fileName: `${route.slice(1)}.html`, source });
        }
      }

      this.emitFile({
        type: "asset",
        fileName: "404.html",
        source: renderPage(template, "페이지를 찾을 수 없습니다", "요청하신 페이지를 찾을 수 없습니다."),
      });
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`,
      });

      const urls = ["/", ...pages.map(([path]) => path)];
      const entries = urls.map((path) => `  <url><loc>${escapeHtml(origin + path)}</loc></url>`);
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...entries, "</urlset>", ""].join("\n"),
      });
    },
  };
}
