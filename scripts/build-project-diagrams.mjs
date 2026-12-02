import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { mountDiagramPlayback } from "../app/lib/diagram-playback.mjs";

// The standalone atlas uses the exact copy, topology, and renderer shipped in
// the casebook. Regenerate it whenever those sources change.
const server = await createServer({
  configFile: false, logLevel: "silent", appType: "custom",
  server: { middlewareMode: true }, optimizeDeps: { noDiscovery: true },
});
try {
  const { ArchitectureView } = await server.ssrLoadModule("/app/components/portfolio/architecture-view.tsx");
  const { casebookConfig, casebookChinese, featuredProjectIds } = await server.ssrLoadModule("/app/content/casebook.config.ts");
  const { projects } = await server.ssrLoadModule("/app/content/projects.config.ts");
  const { chinese } = await server.ssrLoadModule("/app/content/zh-CN.config.ts");
  const { projectDiagrams } = await server.ssrLoadModule("/app/content/project-diagrams.ts");
  for (const id of featuredProjectIds) {
    const spec = projectDiagrams[id];
    if (!spec.playback.length) throw new Error(`${id}: empty example path`);
    const ids = new Set(spec.nodes.map(node => node.id));
    if (ids.size !== spec.nodes.length) throw new Error(`${id}: duplicate diagram node`);
    for (const edge of spec.edges) {
      if (!ids.has(edge.from) || !ids.has(edge.to)) throw new Error(`${id}: unknown relationship endpoint`);
      for (let index = 1; index < edge.points.length; index++) {
        const a = edge.points[index - 1], b = edge.points[index];
        if (a[0] !== b[0] && a[1] !== b[1]) throw new Error(`${id}: non-orthogonal connector`);
      }
    }
    for (const index of spec.playback) if (!spec.edges[index]) throw new Error(`${id}: unknown playback edge`);
    // A sequence follows ordered messages; the other views trace a directed path.
    if (spec.type !== "sequence") for (let index = 1; index < spec.playback.length; index++) {
      if (spec.edges[spec.playback[index - 1]].to !== spec.edges[spec.playback[index]].from) throw new Error(`${id}: disconnected example path`);
    }
    for (const config of [casebookConfig, casebookChinese]) {
      const copy = config.projects[id].architecture;
      for (const node of ids) if (!copy.nodes[node]) throw new Error(`${id}: missing translated node ${node}`);
      for (const edge of spec.edges) if (edge.label && !copy.labels[edge.label]) throw new Error(`${id}: missing translated relationship ${edge.label}`);
    }
  }
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const tokens = css.slice(css.indexOf(":root {"), css.indexOf("* { box-sizing"));
  const primitives = css.slice(css.indexOf("/* Project diagrams share"), css.indexOf("/* End project diagram primitives. */"));
  const escape = text => text.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const atlasCss = await readFile(new URL("./project-atlas.css", import.meta.url), "utf8");
  const fonts = css.slice(css.indexOf("@font-face"), css.indexOf(":root {"));
  const systemDark = tokens.slice(tokens.indexOf(':root[data-theme="dark"]')).replace(':root[data-theme="dark"]', ':root:not([data-theme])');
  const sections = [["en", casebookConfig], ["zh-CN", casebookChinese]].map(([lang, config]) => {
    const isEnglish = lang === "en";
    const catalog = isEnglish ? projects : chinese.projects;
    const name = id => escape(catalog.find(project => project.id === id).name);
    const heading = isEnglish ? "Project architectures" : "项目架构图集";
    const intro = isEnglish ? "Explore how six engineering projects connect models, data, tools, and people. Choose a project to read its diagram or follow an example path." : "探索六个工程项目如何连接模型、数据、工具与用户。选择项目后，可以阅读架构图或播放一条示例路径。";
    const index = featuredProjectIds.map(id => `<a href="#${id}-${lang}">${name(id)}</a>`).join("");
    const figures = featuredProjectIds.map(id => {
      const copy = config.projects[id];
      const diagram = renderToStaticMarkup(createElement(ArchitectureView, { projectId: id, locale: lang, inAtlas: true, copy: copy.architecture, hint: config.labels.diagramHint, playback: config.labels.playback }), { identifierPrefix: lang });
      return `<article id="${id}-${lang}"><div class="atlas-story"><h3>${name(id)}</h3><p class="focus"><strong>${escape(copy.focus)}</strong> ${escape(copy.integration)}</p><a lang="${isEnglish ? "zh-CN" : "en"}" href="#${id}-${isEnglish ? "zh-CN" : "en"}">${isEnglish ? "中文" : "English"}</a></div><div class="atlas-drawing"><h4>${escape(copy.architecture.title)}</h4><p>${escape(copy.architecture.description)}</p>${diagram}</div></article>`;
    }).join("\n");
    return `<section lang="${lang}"><header id="index-${lang}"><a href="/?lang=${lang}#featured">${isEnglish ? "← Portfolio" : "← 返回作品集"}</a><h2>${heading}</h2><p>${intro}</p><nav class="atlas-index" aria-label="${config.labels.playback.index}">${index}</nav></header>${figures}</section>`;
  }).join("\n");
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>David Wu — Project architectures</title>
<script>try{const t=localStorage.getItem('portfolio-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch{}</script>
<style>
${fonts}
${tokens}
@media(prefers-color-scheme:dark){${systemDark}}
${atlasCss}
${primitives}
</style></head><body><header class="atlas-bar"><div><a href="/">Jiajin (David) Wu</a><nav aria-label="Language"><a href="#index-en" lang="en">English</a><a href="#index-zh-CN" lang="zh-CN">中文</a></nav></div></header><main><h1 class="atlas-title">David Wu — Engineering diagrams / <span lang="zh-CN">工程架构图</span></h1>${sections}</main><script>document.querySelectorAll('[data-project-diagram]').forEach(figure => (${mountDiagramPlayback.toString()})(figure));</script></body></html>`;
  await writeFile(new URL("../public/project-architectures.html", import.meta.url), html);
  console.log("Generated standalone bilingual architecture atlas from the casebook sources.");
} finally {
  await server.close();
}
