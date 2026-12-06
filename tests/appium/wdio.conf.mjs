import path from 'node:path'

const apkPath = path.resolve(
  process.env.ANDROID_APK_PATH || 'android/app/build/outputs/apk/debug/app-debug.apk'
)

export const config = {
  runner: 'local',
  hostname: process.env.APPIUM_HOST || '127.0.0.1',
  port: Number(process.env.APPIUM_PORT || 4723),
  path: '/',
  specs: ['./app.e2e.mjs'],
  maxInstances: 1,
  strictSelectors: false,
  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': process.env.ANDROID_DEVICE_NAME || 'Android Emulator',
      'appium:app': apkPath,
      'appium:appPackage': 'eu.qualiadept.lms',
      'appium:appActivity': 'eu.qualiadept.lms.MainActivity',
      'appium:autoGrantPermissions': true,
      'appium:newCommandTimeout': 180,
      'appium:adbExecTimeout': 60000,
      'appium:uiautomator2ServerInstallTimeout': 60000,
      'appium:chromedriverExecutableDir': '/tmp/chromedriver'
    }
  ],
  logLevel: 'warn',
  bail: 0,
  waitforTimeout: 20000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 2,
  framework: 'mocha',
  reporters: ['spec'],
  mochaOpts: {
    ui: 'bdd',
    timeout: 180000
  }
}
