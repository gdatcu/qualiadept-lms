import { describe, it, expect } from 'vitest'
import { LinuxSession, verifyLinuxChallenge } from '../../.vitepress/theme/linuxEmulator.mjs'

describe('LinuxSession Emulator', () => {
  it('executes pwd and navigation commands correctly', () => {
    const session = new LinuxSession()
    expect(session.execute('pwd').stdout).toBe('/home/qa-tester')

    session.execute('cd /var/log')
    expect(session.execute('pwd').stdout).toBe('/var/log')

    session.execute('cd ..')
    expect(session.execute('pwd').stdout).toBe('/var')

    session.execute('cd ~')
    expect(session.execute('pwd').stdout).toBe('/home/qa-tester')
  })

  it('handles ls and cat on virtual files', () => {
    const session = new LinuxSession()
    const lsRes = session.execute('ls')
    expect(lsRes.stdout).toContain('readme.txt')

    const catRes = session.execute('cat readme.txt')
    expect(catRes.stdout).toContain('terminalul Linux pentru QA Automation')
  })

  it('supports pipelines: grep | wc -l', () => {
    const session = new LinuxSession()
    const pipeRes = session.execute('cat /var/log/app.log | grep ERROR | wc -l')
    expect(pipeRes.stdout.trim()).toBe('3')
  })

  it('supports file redirection > and >>', () => {
    const session = new LinuxSession()
    session.execute('echo "First line" > /tmp/output.txt')
    expect(session.getFile('/tmp/output.txt').content.trim()).toBe('First line')

    session.execute('echo "Second line" >> /tmp/output.txt')
    expect(session.getFile('/tmp/output.txt').content).toContain('First line\nSecond line')
  })

  it('grades linux challenge correctly with verifyLinuxChallenge', () => {
    const script = 'grep ERROR /var/log/app.log > /tmp/errors.txt'
    const testCases = [
      {
        name: 'Fisierul errors.txt a fost creat in /tmp',
        type: 'file_exists',
        expectedPath: '/tmp/errors.txt'
      },
      {
        name: 'Fisierul contine eroarea de conexiune',
        type: 'file_contains',
        expectedPath: '/tmp/errors.txt',
        expected: 'Connection timeout'
      }
    ]

    const result = verifyLinuxChallenge(script, testCases)
    expect(result.success).toBe(true)
    expect(result.passed_count).toBe(2)
  })

  it('verifies all 38 RO and 38 EN LinuxTerminal challenges across Sessions 1-6 (solutions pass, starters fail)', async () => {
    const fs = await import('node:fs')
    const path = await import('node:path')
    const root = path.resolve(process.cwd())

    let totalVerified = 0
    for (const lang of ['ro', 'en']) {
      for (let n = 1; n <= 6; n++) {
        const mdPath = path.join(root, lang, 'sessions', 'linux-for-testing', `session-${n}.md`)
        const md = fs.readFileSync(mdPath, 'utf-8')
        const scriptMatch = md.match(/^<script\s+setup>\s*\n([\s\S]*?)\n<\/script>/m)
        expect(scriptMatch, `Missing <script setup> in ${lang}/session-${n}.md`).not.toBeNull()

        const constNames = [...scriptMatch[1].matchAll(/^const\s+([a-zA-Z0-9_]+)\s*=/gm)].map((m) => m[1])
        const scope = new Function(`${scriptMatch[1]}\nreturn { ${constNames.join(', ')} };`)()

        const tagRegex = /<LinuxTerminal\b([\s\S]*?)\/>/g
        let m
        while ((m = tagRegex.exec(md)) !== null) {
          const attrs = m[1]
          const id = attrs.match(/challenge-id="([^"]+)"/)?.[1]
          const initCode = scope[attrs.match(/:initial-code="([^"]+)"/)?.[1]]
          const solution = scope[attrs.match(/:solution="([^"]+)"/)?.[1]]
          const testCases = scope[attrs.match(/:test-cases="([^"]+)"/)?.[1]]

          expect(id).toBeTruthy()
          expect(Array.isArray(testCases) && testCases.length > 0, `Empty tests for ${lang}/${id}`).toBe(true)

          const solRes = verifyLinuxChallenge(solution, testCases)
          expect(
            solRes.success,
            `Solution failed for ${lang}/${id}: ${JSON.stringify(solRes.tests.filter((t) => !t.passed))} | stderr=${solRes.stderr}`
          ).toBe(true)

          const initRes = verifyLinuxChallenge(initCode, testCases)
          expect(initRes.success, `Starter code should NOT pass all tests for ${lang}/${id}`).toBe(false)

          totalVerified++
        }
      }
    }
    expect(totalVerified).toBe(76)
  })
})


