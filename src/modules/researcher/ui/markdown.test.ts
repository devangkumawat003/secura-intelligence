import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Markdown } from "./markdown";

const html = (md: string) => renderToStaticMarkup(createElement(Markdown, { text: md }));

describe("Researcher Markdown (owner, 18 Nov 2026: replies render like other chat apps)", () => {
  it.each([
    ["a link inside bold (the screenshot's case)", "The closest is **[Agency X](/accounts/abc)**: Tier 1.", '<strong><a href="/accounts/abc">Agency X</a></strong>'],
    ["bold inside a link label", "[**Brandweer Fluvia**](/accounts/f1)", '<a href="/accounts/f1"><strong>Brandweer Fluvia</strong></a>'],
    ["italic and code", "*Pending* `v3`", "<em>Pending</em> <code>v3</code>"],
    ["a web link opens in a new tab", "[TED](https://ted.europa.eu)", 'target="_blank"'],
    ["any other address stays text", "[x](javascript:alert(1))", "<span>x</span>"],
    ["a heading", "## Closest accounts", "<h3>Closest accounts</h3>"],
    ["a rule", "---", "<hr/>"],
    ["a quote", "> Pending suggestions are not proof.", "<blockquote>"],
  ])("%s", (_, md, expected) => {
    expect(html(md)).toContain(expected);
  });

  it("a table with a header row", () => {
    const out = html("| Account | Tier |\n| --- | --- |\n| Fluvia | 2 |");
    expect(out).toContain("<th>Account</th>");
    expect(out).toContain("<td>Fluvia</td>");
  });

  it("nested lists by indent", () => {
    const out = html("- Belgium\n  - Fluvia\n  - Oost-Limburg\n- Norway");
    expect(out).toMatch(/<li>Belgium<ul><li>Fluvia<\/li><li>Oost-Limburg<\/li><\/ul><\/li><li>Norway<\/li>/);
  });

  it("numbered list and fenced code", () => {
    expect(html("1. First\n2. Second")).toContain("<ol><li>First</li><li>Second</li></ol>");
    expect(html("```\nselect 1\n```")).toContain("<code>select 1</code>");
  });

  it("never renders raw HTML", () => {
    expect(html("<script>alert(1)</script>")).not.toContain("<script>");
  });
});
