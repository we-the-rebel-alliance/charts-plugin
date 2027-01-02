import { describe, expect, test } from "bun:test"
import { hostInRange } from "@we-the-rebel-alliance/plugin-contract/manifest"
import { spawnSync } from "node:child_process"
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { parse } from "yaml"
import { manifest, version } from "../src/manifest.js"
import { HOST_RANGE, TESTED_HOSTS } from "../src/status.ts"
import { ROOT } from "./helpers.ts"
import { TESTED_HOST } from "./host/harness.ts"

const read = (path: string) => readFileSync(join(ROOT, path), "utf8")

const DOCS = [
  "README.md", "AGENTS.md", "CONTRIBUTING.md", "CHANGELOG.md",
  "mkdocs.yml", "docs/index.md", "docs/requirements.txt",
  "docs/getting-started/installation.md", "docs/getting-started/quickstart.md",
  "docs/guides/charts.md", "docs/guides/documents.md", "docs/guides/tables.md", "docs/guides/diagrams.md",
  "docs/guides/boards.md", "docs/guides/themes.md",
  "docs/capabilities.md", "docs/accounts.md", "docs/configuration.md", "docs/automations.md",
  "docs/reference/contract.md", "docs/reference/errors.md", "docs/reference/security.md",
  "docs/development/architecture.md", "docs/development/testing.md", "docs/development/ci.md",
  "docs/development/release.md",
  "docs/stylesheets/extra.css",
]

/** The repository style's README sections, in their order. The contract is always present. */
const SECTIONS = ["What it does", "Contract", "Highlights", "30-second start", "Documentation", "Capabilities", "Errors", "Development", "Release", "Licence"]

/** The five lines of the contract, in their order. */
const CONTRACT = ["For", "Not for", "Publishes", "Consumes", "Run by"]

/** The organisation's reusable workflows, and the commit reviewed for this repository. */
const REUSABLE = "we-the-rebel-alliance/.github/.github/workflows"
const RELEASE_COMMIT = "676c58ee37ae4d3661ffca68150f37bfe84adabc"
/** The release tag a package version names: `v<version>`. */
const betaTag = (value: string) => `v${value}`

const prose = (text: string) => text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "")

/** The `run` scripts of a workflow's steps, in order across its jobs. */
function stepScripts(path: string): string[] {
  const workflow = parse(read(path)) as { jobs: Record<string, { steps?: readonly { readonly run?: string }[] }> }
  return Object.values(workflow.jobs).flatMap(job => (job.steps ?? []).map(step => step.run ?? ""))
}

describe("the docs set", () => {
  test("has every file the standard names", () => {
    for (const file of DOCS) expect({ file, exists: existsSync(join(ROOT, file)) }).toEqual({ file, exists: true })
  })

  test("README has the standard's sections, in its order", () => {
    expect(read("README.md").split("\n")[0]).toBe("# Charts")
    const heads = [...prose(read("README.md")).matchAll(/^##\s+(.+)$/gm)].map(match => match[1]!.trim())
    expect(heads.filter(head => SECTIONS.some(section => head.toLowerCase().startsWith(section.toLowerCase())))).toEqual(SECTIONS)
  })

  test("the README's contract has its five lines, each saying something", () => {
    const section = read("README.md").match(/^## Contract\s*$([\s\S]*?)(?=^##\s)/m)?.[1] ?? ""
    const lines = [...section.matchAll(/^- \*\*(.+?):\*\* (.+)$/gm)].map(match => [match[1]!, match[2]!.trim()] as const)
    expect(lines.map(([label]) => label)).toEqual(CONTRACT)
    for (const [label, text] of lines) expect({ label, empty: text.length === 0 }).toEqual({ label, empty: false })
  })

  test("the docs page says the contract in full, under Reference", () => {
    const page = read("docs/reference/contract.md")
    const heads = [...page.matchAll(/^##\s+(.+)$/gm)].map(match => match[1]!.trim())
    expect(heads).toEqual(CONTRACT)
    const nav = (parse(read("mkdocs.yml")) as { nav: Array<Record<string, unknown>> }).nav
    const reference = nav.find(entry => "Reference" in entry)?.["Reference"] as Array<Record<string, string>> | undefined
    expect(reference?.some(entry => entry["Contract"] === "reference/contract.md")).toBe(true)
  })

  test("the contract names the release and its pins as the workflow and the lockfile have them", () => {
    const page = read("docs/reference/contract.md")
    const lock = JSON.parse(read("package-lock.json")) as { packages: Record<string, { resolved?: string }> }
    const pinned = lock.packages["node_modules/@we-the-rebel-alliance/plugin-contract"]?.resolved?.split("#")[1]
    expect(pinned).toMatch(/^[0-9a-f]{40}$/)
    expect(page).toContain(betaTag(version))
    expect(page).toContain(manifest.plugin.host.opencode)
    expect(page).toContain(pinned!)
    for (const artefact of ["conformance.json", "SHA256SUMS"]) expect(page).toContain(artefact)
    // The hosted pin is the old release until it moves to this repository's 0.0.0 line.
    const runBy = read("README.md").match(/^- \*\*Run by:\*\* (.+)$/m)?.[1] ?? ""
    for (const document of [page, runBy]) {
      expect(document).toContain("curated release pin")
      expect(document).toContain("v0.0.8")
    }
  })

  test("every relative link in the README resolves", () => {
    for (const match of read("README.md").matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
      const target = match[1]!
      if (/^[a-z]+:/i.test(target) || target.startsWith("#")) continue
      const path = target.split("#")[0]!
      expect({ target, exists: existsSync(resolve(ROOT, path)) }).toEqual({ target, exists: true })
    }
  })

  test("every page in the mkdocs navigation exists, and the site is Material and strict", () => {
    const config = read("mkdocs.yml")
    expect(config).toContain("name: material")
    expect(config).toContain("strict: true")
    for (const match of config.matchAll(/^\s+[\w -]+:\s+([\w/-]+\.md)$/gm)) {
      const page = `docs/${match[1]!}`
      expect({ page, exists: existsSync(join(ROOT, page)) }).toEqual({ page, exists: true })
    }
  })

  test("docs/requirements.txt pins every requirement", () => {
    const requirements = read("docs/requirements.txt").split("\n").filter(line => line.trim() && !line.startsWith("#"))
    expect(requirements.length).toBeGreaterThan(0)
    for (const line of requirements) expect(line).toMatch(/^[A-Za-z][\w.-]*==\S+$/)
  })

  test("CI calls the reusable plugin check on boxd-public, and the required ci check fails closed", () => {
    interface Job {
      readonly if?: string
      readonly needs?: readonly string[]
      readonly uses?: string
      readonly with?: Record<string, unknown>
      readonly "runs-on"?: string
      readonly steps?: readonly { readonly name?: string; readonly run?: string; readonly env?: Record<string, string> }[]
    }
    const text = read(".github/workflows/ci.yml")
    const workflow = parse(text) as { jobs: Record<string, Job> }

    // The canonical check and the suites it does not run. A called workflow's checks report as `<caller> / <callee>`,
    // so the calling job is `plugin` and the required `ci` is a top-level job of this workflow.
    const plugin = workflow.jobs.plugin!
    expect(plugin.uses).toBe(`${REUSABLE}/reusable-plugin-ci.yml@master`)
    expect(plugin.with).toEqual({ runner: "boxd-public", install: true, "opencode-version": "2.6.7" })
    const repoCheck = workflow.jobs["repo-check"]!
    expect(repoCheck.uses).toBe(`${REUSABLE}/reusable-repository-check-v2.yml@9574e8f84a89706c8837fd6efa4919635d5bcb3a`)
    expect(repoCheck.with).toEqual({
      runner: "boxd-public",
      kind: "plugin",
      scripts_ref: "9574e8f84a89706c8837fd6efa4919635d5bcb3a",
      check_site_assets: true,
      check_llms: true,
    })
    expect(workflow.jobs.suites!["runs-on"]).toBe("boxd-public")
    expect(workflow.jobs.generated!["runs-on"]).toBe("boxd-public")
    expect(workflow.jobs.docs!["runs-on"]).toBe("boxd-public")
    expect(workflow.jobs.actionlint!["runs-on"]).toBe("boxd-public")
    expect(workflow.jobs.brand!["runs-on"]).toBe("boxd-public")
    expect(workflow.jobs.ci!.uses).toBeUndefined()

    // Every trigger the branch rule needs, including the merge queue.
    expect(text).toContain("pull_request:")
    expect(text).toMatch(/push:\s*\n\s*branches:\s*\n\s*- master/)
    expect(text).toContain("merge_group:")
    expect(text).toContain("group: ci-${{ github.workflow }}-${{ github.ref }}")
    expect(text).toContain("cancel-in-progress: ${{ github.ref != 'refs/heads/master' }}")

    // A skipped required check counts as passing, so ci runs even when a job it needs has failed.
    const ci = workflow.jobs.ci!
    expect(ci.needs?.slice().sort()).toEqual(["actionlint", "brand", "docs", "generated", "plugin", "repo-check", "suites"])
    expect(ci.if?.trim()).toBe("always()")

    // The step fails unless every needed job succeeded, and it does so for every result that is not success.
    const step = ci.steps?.find(candidate => candidate.run !== undefined)
    expect(step).toBeDefined()
    expect(step!.env).toEqual({ RESULTS: "${{ join(needs.*.result, ' ') }}" })
    const status = (results: string) => spawnSync("bash", ["-c", step!.run!], { env: { ...process.env, RESULTS: results } }).status
    expect(status("success success success success success success success")).toBe(0)
    for (const results of ["failure success success success success success success", "success failure success success success success success", "success success cancelled success success success success", "success skipped success success success success success"]) {
      expect({ results, status: status(results) }).toEqual({ results, status: 1 })
    }
  })

  test("every organisation workflow is pinned, and no workflow rewrites the contract's URL", () => {
    const files = readdirSync(join(ROOT, ".github/workflows")).filter(name => name.endsWith(".yml"))
    const calls = files.flatMap(name => [...read(`.github/workflows/${name}`).matchAll(/^\s+uses:\s*(\S+\.ya?ml@\S+)$/gm)]
      .map(match => ({ file: name, uses: match[1]! })))
      .filter(call => call.uses.startsWith("we-the-rebel-alliance/.github/"))
    expect(calls.length).toBe(3)
    for (const call of calls) {
      const pinned = call.uses.split("@")[1]!
      expect({ call, pinned: pinned === "master" || /^[0-9a-f]{40}$/.test(pinned) }).toEqual({ call, pinned: true })
    }
    expect(calls.find(call => call.uses.includes("reusable-plugin-release.yml"))!.uses)
      .toBe(`${REUSABLE}/reusable-plugin-release.yml@${RELEASE_COMMIT}`)
    expect(calls.map(call => call.uses.split("/").pop()!.split("@")[0]).sort())
      .toEqual(["reusable-plugin-ci.yml", "reusable-plugin-release.yml", "reusable-repository-check-v2.yml"])
    for (const name of files) expect({ file: name, insteadOf: read(`.github/workflows/${name}`).includes("insteadOf") }).toEqual({ file: name, insteadOf: false })
  })

  test("the browser stage installs Chromium as either runner needs it", () => {
    interface Step {
      readonly name?: string
      readonly run?: string
    }
    const workflow = parse(read(".github/workflows/ci.yml")) as { jobs: Record<string, { steps?: readonly Step[] }> }
    const found = Object.values(workflow.jobs).flatMap(job => job.steps ?? []).find(candidate => candidate.name === "Headless Chromium for the browser stage")
    expect({ name: "Headless Chromium for the browser stage", found: found !== undefined }).toEqual({ name: "Headless Chromium for the browser stage", found: true })
    const install = found!

    // A stub npx records what the step asks for, so both runner kinds are proven without installing anything.
    const dir = mkdtempSync(join(tmpdir(), "charts-browser-step-"))
    try {
      writeFileSync(join(dir, "npx"), "#!/bin/sh\nprintf '%s' \"$*\" > \"$CAPTURE\"\n", { mode: 0o755 })
      const asked = (environment: string) => {
        const capture = join(dir, "asked")
        rmSync(capture, { force: true })
        const result = spawnSync("bash", ["-c", install.run!], { env: { ...process.env, PATH: `${dir}:${process.env.PATH ?? ""}`, RUNNER_ENVIRONMENT: environment, CAPTURE: capture } })
        expect({ environment, status: result.status }).toEqual({ environment, status: 0 })
        return readFileSync(capture, "utf8")
      }
      // A GitHub-hosted runner has no system libraries; ours has them and no passwordless sudo.
      expect(asked("github-hosted")).toBe("--no-install playwright-core install --with-deps --only-shell chromium")
      expect(asked("self-hosted")).toBe("--no-install playwright-core install --only-shell chromium")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("the release calls the reusable plugin release with the permission it needs", () => {
    interface Job {
      readonly uses?: string
      readonly with?: Record<string, unknown>
      readonly permissions?: Record<string, string>
    }
    const text = read(".github/workflows/release.yml")
    const workflow = parse(text) as { jobs: Record<string, Job> }
    const release = workflow.jobs.release!
    expect(release.uses).toBe(`${REUSABLE}/reusable-plugin-release.yml@${RELEASE_COMMIT}`)
    expect(release.permissions).toEqual({ contents: "write" })
    expect(release.with).toEqual({ runner: "boxd-public" })
    // The reusable workflow checks the tag and the version and writes bare-name SHA256SUMS; this repository runs no
    // release step of its own.
    expect(stepScripts(".github/workflows/release.yml")).toEqual([])
    expect(text).toMatch(/tags:\s*\n\s*- "v\*"/)
  })

  test("the docs workflow builds with its own faces and deploys only a push to master", () => {
    interface Step {
      readonly uses?: string
      readonly run?: string
    }
    interface Job {
      readonly if?: string
      readonly needs?: readonly string[]
      readonly permissions?: Record<string, string>
      readonly "runs-on"?: string
      readonly steps?: readonly Step[]
    }
    const text = read(".github/workflows/docs.yml")
    const workflow = parse(text) as { jobs: Record<string, Job> }
    const build = workflow.jobs.build!
    expect(build["runs-on"]).toBe("boxd-public")
    // `configure-pages` runs in the build job and needs `pages: write` itself; the top-level block holds `contents: read`.
    expect(build.permissions).toEqual({ contents: "read", pages: "write" })
    expect(stepScripts(".github/workflows/docs.yml").some(script => script.includes("mkdocs build --strict"))).toBe(true)
    expect(stepScripts(".github/workflows/docs.yml").some(script => script.includes("scripts/check-fonts.sh"))).toBe(true)
    const deploy = workflow.jobs.deploy!
    expect(deploy.permissions).toEqual({ pages: "write", "id-token": "write" })
    expect(deploy.if).toBe("github.event_name == 'push' && github.ref == 'refs/heads/master'")
    expect(deploy.steps?.some(step => step.uses?.startsWith("actions/deploy-pages@") === true)).toBe(true)
    expect(text).toMatch(/push:\s*\n\s*branches:\s*\n\s*- master/)
    expect(text).toContain("workflow_dispatch:")
    // The `boxd-public` runner intercepts TLS; every Pages action trusts its CA through this variable, and only an
    // Ubuntu runner has the file, so a path Node cannot read is what an elsewhere runner gets.
    expect((parse(text) as { env?: Record<string, string> }).env).toEqual({ NODE_EXTRA_CA_CERTS: "/etc/ssl/certs/ca-certificates.crt" })
  })

  test("README installs from a release tag, never from an untagged branch", () => {
    const readme = read("README.md")
    expect(readme).toContain(`github:we-the-rebel-alliance/charts-plugin#${betaTag(version)}`)
    expect(readme).not.toContain(`github:we-the-rebel-alliance/charts-plugin#beta-v0.0.0`)
    expect(readme).not.toMatch(/plugin add github:we-the-rebel-alliance\/charts-plugin\s*$/m)
    expect(readme).not.toContain("#master")
    expect(readme).toContain("Nothing to sign in to")
    for (const level of ["`all`", "`ask-changes`", "`read-only`"]) expect(readme).toContain(level)
  })

  test("the changelog opens with the package version", () => {
    const headings = [...read("CHANGELOG.md").matchAll(/^##\s+\[?([^\]\s]+)\]?/gm)].map(match => match[1]!)
    expect(headings[0]).toBe(version)
  })

  test("the package is private, and its description meets the house style", () => {
    const pkg = JSON.parse(read("package.json")) as { readonly private?: boolean; readonly description?: string }
    expect(pkg.private).toBe(true)
    expect(pkg.description).toBeDefined()
    expect(pkg.description!.length).toBeLessThanOrEqual(120)
    expect(pkg.description!.endsWith(".")).toBe(false)
  })

  test("AGENTS points at the standard and the contract under docs/reference", () => {
    const agents = read("AGENTS.md")
    expect(agents).toContain("docs/reference/plugin-standard.md")
    expect(agents).toContain("docs/reference/contract.md")
  })

  test("accounts says there are none, and architecture says there is no provider client", () => {
    expect(read("docs/accounts.md")).toContain("signs in to nothing")
    expect(read("docs/development/architecture.md")).toContain("There is no provider client")
    expect(existsSync(join(ROOT, "src", "provider"))).toBe(false)
  })

  test("the generated sections are present in the files the kit writes", () => {
    expect(read("README.md")).toContain("<!-- generated:capabilities -->")
    expect(read("README.md")).toContain("<!-- generated:errors -->")
    expect(read("docs/capabilities.md")).toContain("<!-- generated:capabilities -->")
    expect(read("docs/configuration.md")).toContain("<!-- generated:configuration -->")
  })
})

describe("the supported and tested hosts", () => {
  test("the host is exact 2.6.7 and tested stays empty until stock verification", () => {
    expect([...TESTED_HOSTS]).toEqual([])
    expect(TESTED_HOST).toBe("2.6.7")
    expect(HOST_RANGE).toBe("2.6.7")
    expect(HOST_RANGE).toBe(manifest.plugin.host.opencode)
    for (const version of ["2.5.1", "2.6.4", "2.6.5", "2.6.6", "2.7.0"]) expect(hostInRange(version)).toBe(false)
    expect(hostInRange("2.6.7")).toBe(true)
    // The current documents must not claim a tested stock binary before one ran.
    for (const document of ["README.md", "AGENTS.md", "docs/configuration.md", "docs/getting-started/installation.md", "docs/reference/contract.md"]) {
      expect({ document, claimsTested: /tested on\s+\d/.test(read(document)) }).toEqual({ document, claimsTested: false })
    }
    expect(read("docs/getting-started/installation.md")).toContain("tested")
    expect(read("README.md")).toContain("tested")
  })
})

describe("the model-facing text", () => {
  test("no skill or doc says a tool asks under the default, and every write is named as a write", () => {
    const reads = Object.entries(manifest.methods).filter(([, item]) => item.class === "read").map(([name]) => name)
    const plans = ["render", "quick", "update", "board", "table", "diagram", "theme_save", "theme_sync", "theme_clear"].map(name => `plan_${name}`)
    expect(reads.sort()).toEqual(["capabilities", "capabilities_snapshot", "catalogue", "catalogue_snapshot", "recommend", "state", "status", "theme_get", "themes", "themes_snapshot", "validate", ...plans].sort())
    const text = [read("README.md"), read("skills/charts/SKILL.md"), read("docs/capabilities.md")].join("\n")
    expect(text).not.toContain("the writers ask by default")
    expect(text).not.toContain("asks even under")
    expect(text).not.toContain('effect: "ask"')
    for (const name of ["theme_save", "theme_sync", "theme_clear"]) expect(manifest.methods[name]!.effect).toBeUndefined()
  })
})
