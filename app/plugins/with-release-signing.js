// Signs release builds with our own key when these are set in ~/.gradle/gradle.properties
// (never in the repo): YOLO_STORE_FILE, YOLO_STORE_PASSWORD, YOLO_KEY_ALIAS, YOLO_KEY_PASSWORD.
// Without them a release build falls back to the debug key, so anyone can still build the app.
const { withAppBuildGradle } = require('expo/config-plugins')

const MARKER = '// with-release-signing'

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let src = cfg.modResults.contents
    if (src.includes(MARKER)) return cfg
    const before = src
    src = src.replace(
      /signingConfigs \{\n/,
      `signingConfigs {
        ${MARKER}
        if (project.hasProperty('YOLO_STORE_FILE')) {
            release {
                storeFile file(YOLO_STORE_FILE)
                storePassword YOLO_STORE_PASSWORD
                keyAlias YOLO_KEY_ALIAS
                keyPassword YOLO_KEY_PASSWORD
            }
        }
`,
    )
    src = src.replace(
      /(release \{\n(?:\s*\/\/.*\n)*\s*signingConfig )signingConfigs\.debug/,
      `$1project.hasProperty('YOLO_STORE_FILE') ? signingConfigs.release : signingConfigs.debug`,
    )
    if (src === before || !src.includes('? signingConfigs.release'))
      throw new Error('with-release-signing: build.gradle changed shape')
    cfg.modResults.contents = src
    return cfg
  })
}
