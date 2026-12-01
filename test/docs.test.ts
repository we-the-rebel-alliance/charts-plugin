import { describe, expect, test } from "bun:test"
import { hostInRange } from "@we-the-rebel-alliance/plugin-contract/manifest"
import { spawnSync } from "node:child_process"
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { parse } from "yaml"
import { manifest, version } from "../src/manifest.js"
import { HOST_RANGE, TESTED_HOSTS } from "../src/status.ts"
import { ROOT } from "./helpers.ts"
import { TESTED_HOST } from "./host/harness.ts"

const read = (path: string) => readFileSync(join(ROOT, path), "utf8")

const DOCS = [
  "README.md", "AGENTS.md", "CONTRIBUTING.md", "SECURITY.md", "CHANGELOG.md",
  "mkdocs.yml", "docs/index.md", "docs/requirements.txt",
  "docs/getting-started/installation.md", "docs/getting-started/quickstart.md",
  "docs/guides/charts.md", "docs/guides/documents.md", "docs/guides/tables.md", "docs/guides/diagrams.md",
  "docs/guides/boards.md", "docs/guides/themes.md",
  "docs/capabilities.md", "docs/accounts.md", "docs/configuration.md", "docs/automations.md",
  "docs/reference/contract.md", "docs/reference/errors.md", "docs/reference/security.md",
  "docs/development/architecture.md", "docs/development/testing.md", "docs/development/ci.md",
  "docs/development/release.md",
  "docs/stylesheets/extra.css", "docs/javascripts/mermaid-init.js",
]

/** The repository style's README sections, in their order. The contract is always present. */
const SECTIONS = ["What it does", "Contract", "Highlights", "30-second start", "Documentation", "Development", "Release", "Licence"]

/** The five lines of the contract, in their order. */
const CONTRACT = ["For", "Not for", "Publishes", "Consumes", "Run by"]

const prose = (text: string) => text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "")

/** The `run` scripts of a workflow's steps, in order across its jobs. */
function stepScripts(path: string): string[] {
  const workflow = parse(read(path)) as { jobs: Record<string, { steps?: readonly { readonly run?: string }[] }> }
  return Object.values(workflow.jobs).flatMap(job => (job.steps ?? []).map(step => step.run ?? ""))
}

/** The first step script and trimmed line that match the pattern, with the script's place in the workflow. */
function findLine(path: string, pattern: RegExp): { readonly at: number; readonly line: string } | undefined {
  for (const [at, script] of stepScripts(path).entries()) {
    for (const line of script.split("\n")) if (pattern.test(line.trim())) return { at, line: line.trim() }
  }
  return undefined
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
    expect(page).toContain(`v${version}`)
    expect(page).toContain(manifest.plugin.host.opencode)
    expect(page).toContain(pinned!)
    for (const artefact of ["conformance.json", "SHA256SUMS"]) expect(page).toContain(artefact)
    // The hosted pin is the old release until it moves to this repository's 0.0.0 line (app#8745).
    const runBy = read("README.md").match(/^- \*\*Run by:\*\* (.+)$/m)?.[1] ?? ""
    for (const document of [page, runBy]) {
      expect(document).toContain("`deploy` pins")
      expect(document).toContain("v0.0.8")
    }
    expect(page).toContain("envs/prod.yaml")
    expect(page).toContain("envs/staging.yaml")
    expect(page).toContain("app#8745")
  })

  test("every relative link in the README resolves", () => {
    for (const match of read("README.md").matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
      const target = match[1]!
      if (/^[a-z]+:/i.test(target) || target.startsWith("#")) continue
      const path = target.split("#")[0]!
      expect({ target, exists: existsSync(resolve(ROOT, path)) }).toEqual({ target, exists: true })
    }
  })

  test("every page in the mkdocs navigation exists, and the site is Material", () => {
    const config = read("mkdocs.yml")
    expect(config).toContain("name: material")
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

  test("CI builds the site on boxd-public, and the required ci check fails closed", () => {
    interface Job {
      readonly if?: string
      readonly needs?: readonly string[]
      readonly "runs-on"?: string
      readonly steps?: readonly { readonly name?: string; readonly run?: string; readonly env?: Record<string, string> }[]
    }
    const workflow = parse(read(".github/workflows/ci.yml")) as { jobs: Record<string, Job> }

    const docs = workflow.jobs.docs!
    expect(docs["runs-on"]).toBe("boxd-public")
    expect(docs.steps?.some(step => step.run?.includes("mkdocs build --strict"))).toBe(true)

    // A skipped required check counts as passing, so ci runs even when a job it needs has failed.
    const ci = workflow.jobs.ci!
    expect(ci.needs?.slice().sort()).toEqual(["check", "docs"])
    expect(ci.if?.trim()).toBe("always()")

    // The step fails unless both jobs succeeded, and it does so for every result that is not success.
    const step = ci.steps?.find(candidate => candidate.run !== undefined)
    expect(step).toBeDefined()
    expect(step!.env).toEqual({ CHECK: "${{ needs.check.result }}", DOCS: "${{ needs.docs.result }}" })
    const status = (check: string, docsResult: string) =>
      spawnSync("bash", ["-c", step!.run!], { env: { ...process.env, CHECK: check, DOCS: docsResult } }).status
    expect(status("success", "success")).toBe(0)
    const results: ReadonlyArray<readonly [string, string]> = [["failure", "success"], ["success", "failure"], ["cancelled", "success"], ["success", "skipped"]]
    for (const [check, docsResult] of results) {
      expect({ check, docs: docsResult, status: status(check, docsResult) }).toEqual({ check, docs: docsResult, status: 1 })
    }

    expect(existsSync(join(ROOT, ".github/workflows/docs.yml"))).toBe(true)
  })

  test("every actionlint download retries a transient failure", () => {
    const downloads = readdirSync(join(ROOT, ".github/workflows"))
      .filter(name => name.endsWith(".yml"))
      .flatMap(name => read(`.github/workflows/${name}`).split("\n")
        .map((line, index) => ({ at: `${name}:${index + 1}`, line: line.trim() }))
        .filter(({ line }) => /^curl\b.*actionlint/.test(line)))
    expect(downloads.length).toBeGreaterThanOrEqual(2)
    for (const download of downloads) {
      for (const flag of ["--retry 5", "--retry-delay 5", "--retry-all-errors", "--connect-timeout 20"]) {
        expect({ at: download.at, flag, present: download.line.includes(flag) }).toEqual({ at: download.at, flag, present: true })
      }
    }
  })

  test("the release installs the browser as CI does, on either runner", () => {
    interface Step {
      readonly name?: string
      readonly run?: string
    }
    const step = (file: string, name: string): Step => {
      const workflow = parse(read(file)) as { jobs: Record<string, { steps?: readonly Step[] }> }
      const found = Object.values(workflow.jobs).flatMap(job => job.steps ?? []).find(candidate => candidate.name === name)
      expect({ file, name, found: found !== undefined }).toEqual({ file, name, found: true })
      return found!
    }
    const ci = step(".github/workflows/ci.yml", "Headless Chromium for the browser stage")
    const release = step(".github/workflows/release.yml", "The browser stage's headless Chromium")
    // One script for both: a release that installs differently is a release that fails on the public runner.
    expect(release.run).toBe(ci.run)

    // A stub npx records what the step asks for, so both runner kinds are proven without installing anything.
    const dir = mkdtempSync(join(tmpdir(), "charts-browser-step-"))
    try {
      writeFileSync(join(dir, "npx"), "#!/bin/sh\nprintf '%s' \"$*\" > \"$CAPTURE\"\n", { mode: 0o755 })
      const asked = (environment: string) => {
        const capture = join(dir, "asked")
        rmSync(capture, { force: true })
        const result = spawnSync("bash", ["-c", release.run!], { env: { ...process.env, PATH: `${dir}:${process.env.PATH ?? ""}`, RUNNER_ENVIRONMENT: environment, CAPTURE: capture } })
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

  test("the Release's SHA256SUMS names bare files, so sha256sum -c passes on a download", () => {
    const write = findLine(".github/workflows/release.yml", /sha256sum\b.*> .*SHA256SUMS\)?$/)
    expect({ sums: write?.line }).toEqual({ sums: "(cd release && sha256sum ./*.tgz ./conformance.json > SHA256SUMS)" })
    const check = findLine(".github/workflows/release.yml", /sha256sum -c SHA256SUMS\)?$/)
    expect({ check: check?.line }).toEqual({ check: "(cd release && sha256sum -c SHA256SUMS)" })
    expect({ after: check!.at > write!.at }).toEqual({ after: true })

    // The two lines as the workflow runs them, on stand-in release files, then the check a person runs on a download.
    const directory = mkdtempSync(join(tmpdir(), "charts-release-sums-"))
    const download = mkdtempSync(join(tmpdir(), "charts-release-download-"))
    try {
      const files = ["we-the-rebel-alliance-charts-plugin-0.0.0.tgz", "conformance.json"]
      mkdirSync(join(directory, "release"))
      writeFileSync(join(directory, "release", files[0]!), "the tarball")
      writeFileSync(join(directory, "release", files[1]!), "{}\n")
      const wrote = spawnSync("bash", ["-c", `set -euo pipefail\n${write!.line}\n${check!.line}`], { cwd: directory, encoding: "utf8" })
      expect({ status: wrote.status, stderr: wrote.stderr }).toEqual({ status: 0, stderr: "" })
      const sums = readFileSync(join(directory, "release", "SHA256SUMS"), "utf8").trim().split("\n")
      expect({ named: sums.length }).toEqual({ named: files.length })
      for (const line of sums) {
        const name = line.split(/\s+/).slice(1).join(" ")
        expect({ line, beside: /^\.\/[^/]+$/.test(name) }).toEqual({ line, beside: true })
      }
      for (const file of [...files, "SHA256SUMS"]) copyFileSync(join(directory, "release", file), join(download, file))
      const verified = spawnSync("sha256sum", ["-c", "SHA256SUMS"], { cwd: download, encoding: "utf8" })
      expect({ status: verified.status, stderr: verified.stderr }).toEqual({ status: 0, stderr: "" })
    } finally {
      rmSync(directory, { recursive: true, force: true })
      rmSync(download, { recursive: true, force: true })
    }
  })

  test("the Pages deploy is held to a push to master by the deploying job's own condition", () => {
    interface Job {
      readonly if?: string
      readonly "runs-on"?: string
      readonly steps?: readonly { readonly uses?: string }[]
    }
    const workflow = parse(read(".github/workflows/docs.yml")) as { jobs: Record<string, Job> }

    // The build runs on every trigger, including a manual run from another branch.
    expect(workflow.jobs.build!.if).toBeUndefined()
    expect(workflow.jobs.build!["runs-on"]).toBe("boxd-public")

    // The condition sits on the deploying job itself, not on another job or a step: a manual run, from any branch,
    // builds and stops.
    const deploy = workflow.jobs.deploy!
    expect(deploy["runs-on"]).toBe("boxd-public")
    expect(deploy.steps?.some(step => step.uses?.startsWith("actions/deploy-pages@"))).toBe(true)
    expect(deploy.if?.trim()).toBe("github.event_name == 'push' && github.ref == 'refs/heads/master'")
  })

  test("README installs from a release tag, never from an untagged branch", () => {
    const readme = read("README.md")
    expect(readme).toContain(`github:we-the-rebel-alliance/charts-plugin#v${version}`)
    expect(readme).not.toMatch(/plugin add github:we-the-rebel-alliance\/charts-plugin\s*$/m)
    expect(readme).not.toContain("#master")
    expect(readme).toContain("Nothing to sign in to")
    for (const level of ["`all`", "`ask-changes`", "`read-only`"]) expect(readme).toContain(level)
  })

  test("the changelog opens with the package version", () => {
    const headings = [...read("CHANGELOG.md").matchAll(/^##\s+(\S+)/gm)].map(match => match[1]!)
    expect(headings[0]).toBe(version)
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

describe("the tested hosts", () => {
  test("every \"tested on\" list is TESTED_HOSTS, which is 2.4.1 alone", () => {
    expect([...TESTED_HOSTS]).toEqual(["2.4.1"])
    expect(TESTED_HOST).toBe(TESTED_HOSTS[0]!)
    expect(HOST_RANGE).toBe(manifest.plugin.host.opencode)
    const expected = TESTED_HOSTS.join(", ")
    let found = 0
    for (const document of ["README.md", "AGENTS.md", "SECURITY.md", "docs/configuration.md", "docs/getting-started/installation.md", "CHANGELOG.md"]) {
      const text = read(document).replace(/\s+/g, " ")
      for (let at = text.indexOf("tested on "); at !== -1; at = text.indexOf("tested on ", at + 1)) {
        found += 1
        expect({ document, after: text.slice(at + "tested on ".length, at + "tested on ".length + expected.length) }).toEqual({ document, after: expected })
      }
    }
    expect(found).toBeGreaterThan(0)
    // Inside the range but untested, and outside it.
    expect(hostInRange("2.4.99")).toBe(true)
    expect(hostInRange("2.5.0")).toBe(false)
    expect(hostInRange("2.3.2")).toBe(false)
    expect(TESTED_HOSTS).not.toContain("2.4.99")
  })
})

describe("the model-facing text", () => {
  test("no skill or doc says a tool asks under the default, and every write is named as a write", () => {
    const reads = Object.entries(manifest.methods).filter(([, item]) => item.class === "read").map(([name]) => name)
    const plans = ["render", "quick", "update", "board", "table", "diagram", "theme_save", "theme_sync", "theme_clear"].map(name => `plan_${name}`)
    expect(reads.sort()).toEqual(["capabilities", "catalogue", "recommend", "state", "status", "theme_get", "themes", "validate", ...plans].sort())
    const text = [read("README.md"), read("skills/charts/SKILL.md"), read("docs/capabilities.md")].join("\n")
    expect(text).not.toContain("the writers ask by default")
    for (const name of ["theme_save", "theme_sync", "theme_clear"]) expect(manifest.methods[name]!.effect).toBe("ask")
  })
})
