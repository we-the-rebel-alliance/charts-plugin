import { Plugin } from "@opencode/plugin"
import { assertHost, register, type HostRegistration } from "@we-the-rebel-alliance/plugin-contract/register"
import { createHandlers } from "./handlers/index.js"
import { manifest, packageRoot, version } from "./manifest.js"
import { options } from "./options.js"
import { loadedRenderer } from "./renderer-load.js"
import { registerSkills } from "./skills.js"

/**
 * Build the plugin entry around a host registration. The default entry uses the public `register`, which on a stock
 * host forces a fresh permission question for changes and journals them plugin-locally without claiming a verified
 * issuer, person, project or grant; a trusted host loader passes
 * `createHostRegistration({ execution, authenticateInvocation }).register` for authenticated callers.
 */
export function createPlugin(hostRegistration: HostRegistration = { register }) {
  return Plugin.define({
    id: manifest.plugin.name,
    async setup(ctx) {
      assertHost(ctx, manifest)
      const handlers = createHandlers({
        manifest,
        version,
        hostVersion: ctx.app.version,
        packageRoot,
        workspace: { directory: ctx.location.directory, projectDirectory: ctx.location.project.directory },
        options: options(ctx.options),
        permission: ctx.permission,
      })
      const registration = await hostRegistration.register(ctx, manifest, handlers, { telemetry: { version } })
      let skills: Awaited<ReturnType<typeof registerSkills>>
      try {
        // No module filter: every directory under skills/ is this plugin's, so both charts and charts-cookbook register.
        skills = await registerSkills(ctx)
      } catch (error) {
        await registration.dispose()
        throw error
      }
      return async () => {
        await registration.dispose()
        await skills.dispose()
        // A start that never drew anything never loaded the renderer, so there is no worker to stop.
        await loadedRenderer()?.closeVegaWorker()
      }
    },
  })
}

export default createPlugin()
