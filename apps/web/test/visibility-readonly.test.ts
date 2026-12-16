import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Skill } from "@/types";

const WEB_ROOT = new URL("../", import.meta.url);
const SRC_ROOT = new URL("../src/", import.meta.url);

async function read(relativePath: string): Promise<string> {
  return readFile(new URL(relativePath, WEB_ROOT), "utf8");
}

test("the visibility write control files are deleted", async () => {
  await assert.rejects(access(new URL("src/components/domain/VisibilitySelect.tsx", WEB_ROOT)));
  await assert.rejects(access(new URL("src/hooks/useVisibilityChange.ts", WEB_ROOT)));
});

test("the API layer has no visibility write path", async () => {
  const api = await read("src/lib/api.ts");
  assert.doesNotMatch(api, /updateSkillVisibility/);
  assert.doesNotMatch(api, /"\/visibility"/);
  assert.doesNotMatch(api, /method:\s*"PATCH"/);
});

test("SkillMetaPanel renders a read-only badge and no select", async () => {
  const panel = await read("src/components/domain/SkillMetaPanel.tsx");
  assert.doesNotMatch(panel, /VisibilitySelect|Select\b|onVisibilityChanged/);
  assert.match(panel, /VisibilityBadge/);
});

test("no source file references the removed visibility write code", async () => {
  const entries = await readdir(SRC_ROOT, { recursive: true });
  for (const entry of entries) {
    if (!/\.(ts|tsx)$/.test(entry)) continue;
    const source = await readFile(new URL(entry, SRC_ROOT), "utf8");
    assert.doesNotMatch(
      source,
      /VisibilitySelect|useVisibilityChange|updateSkillVisibility|RETIERABLE/,
      `${entry} still references removed visibility write code`,
    );
  }
});

const skill: Skill = {
  id: "skill-1",
  name: "Test Skill",
  slug: "test-skill",
  source: "devfellowship/skills",
  kind: "skill",
  description: "A test skill",
  tags: [],
  categories: [],
  updatedAt: "2026-01-01T00:00:00Z",
  visibility: "internal",
};

// Imported inside the render, not at the top: the old panel pulled in lib/api.ts,
// which reads `import.meta.env` and cannot load in node. A top-level import would
// fail the whole file at load time and hide the source assertions above.
async function renderPanel(token: string | null): Promise<string> {
  const { AuthContext } = await import("@/hooks/authContext");
  const { SkillMetaPanel } = await import("@/components/domain/SkillMetaPanel");
  return renderToStaticMarkup(
    createElement(
      AuthContext.Provider,
      {
        value: {
          token,
          email: "a@b.c",
          loading: false,
          configured: true,
          signInWithDfl() {},
          signOut: async () => {},
        },
      },
      createElement(SkillMetaPanel, { skill }),
    ),
  );
}

test("signed-in visitors see the badge and a link to DFL OS, never a select", async () => {
  const html = await renderPanel("t");
  assert.doesNotMatch(html, /role="combobox"/);
  assert.doesNotMatch(html, /aria-label="Change visibility"/);
  assert.doesNotMatch(html, /<select/);
  assert.match(html, /DFL only/);
  assert.match(html, /href="https:\/\/os\.devfellowship\.com\/apps\/skills\/skills"/);
  assert.match(html, /Change in DFL OS/);
});

test("anonymous visitors see the badge without the DFL OS link, never a select", async () => {
  const html = await renderPanel(null);
  assert.doesNotMatch(html, /role="combobox"/);
  assert.doesNotMatch(html, /aria-label="Change visibility"/);
  assert.doesNotMatch(html, /<select/);
  assert.match(html, /DFL only/);
  assert.doesNotMatch(html, /Change in DFL OS/);
});
