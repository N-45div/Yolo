// Pins the CMake used for the app's native build. CMake 3.22's bundled ninja has no
// Windows long-path support, and React Native codegen paths exceed 260 characters,
// so `expo run:android` fails on Windows with "ninja: error: mkdir(...)".
// Usage in app.json: ["./plugins/with-cmake-version", { "version": "4.1.2" }]
const { withAppBuildGradle } = require('expo/config-plugins')

const MARKER = '// with-cmake-version'

module.exports = function withCmakeVersion(config, { version = '4.1.2' } = {}) {
  return withAppBuildGradle(config, (cfg) => {
    let src = cfg.modResults.contents
    if (!src.includes(MARKER)) {
      src = src.replace(
        /^android \{/m,
        `android {\n    ${MARKER}\n    externalNativeBuild { cmake { version "${version}" } }`,
      )
    }
    cfg.modResults.contents = src
    return cfg
  })
}
