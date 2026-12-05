// QualiAdept LMS – <LinuxTerminal> simulator fixes F1–F11 – MANDATORY, apply BEFORE integrating the Linux challenges.
// Usage (in the LMS source – NOT in the built bundle – once, where the simulator class is defined/imported):
//   import { applyLinuxSimFixes, checkChallenge, extraCheck } from './linux_sim_fixes.js'
//   applyLinuxSimFixes(LinuxSimulatorClass)   // the class minified as `ar` in theme.*.js
//   …and make the component's checker use checkChallenge(LinuxSimulatorClass, code, testCases)
//   (or call extraCheck(sim, result, test) for the 4 extra test types: stderr_contains, file_not_exists, file_mode, file_regex).
// F1–F10: see PATCH.md. F11: shell language (if/elif/else, for, while/until, case, functions, $(…), `…`, $((…)), ${…} forms,
//   here-docs, test/[ ]/[[ ]], printf, read, local/return/shift/exit, globbing, < <<< 2>&1 >&2 &>), richer text tools
//   (grep BRE/ERE/-A/-B/-C, awk interpreter, sed, sort -n/-r/-k/-t, uniq -c/-d, wc, head/tail -n +N, cut, xargs, jq subset),
//   chmod symbolic incl. empty clauses, stat -c, and a consistent process model (ps/pgrep/kill/pkill/ss/lsof/curl/nohup … &).
// Verified: tests/run_fix_tests.cjs – 107 unit cases vs real bash 5.2.21 + all package challenges (solution passes, starter fails).

export function applyLinuxSimFixes(Sim) {
  const P = Sim.prototype
  const orig = { dispatch: P.dispatchCommand }

  // ---------- helpers ----------
  const OCT = d => ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'][d]
  const permStr = (node) => {
    const p = String(node.permissions || (node.type === 'dir' ? '755' : '644'))
    return /^[0-7]{3,4}$/.test(p) ? p.slice(-3).split('').map(Number).map(OCT).join('') : 'rw-r--r--'
  }
  const parentOf = p => p === '/' ? '/' : (p.replace(/\/[^/]+$/, '') || '/')
  const childrenOf = (fs, dir) => {
    const pre = dir === '/' ? '/' : dir + '/'
    return Object.keys(fs).filter(k => k !== dir && k.startsWith(pre))
  }
  const splitFlags = args => {           // "-in" → ["-i","-n"], keeps "-n 5"-style values to the caller
    const flags = new Set(), rest = []
    for (const a of args) {
      if (/^-[A-Za-z]+$/.test(a)) for (const ch of a.slice(1)) flags.add(ch)
      else rest.push(a)
    }
    return { flags, rest }
  }
  const globToRe = g => new RegExp('^' + g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$')
  const ok = (stdout = '') => ({ stdout, stderr: '', exitCode: 0 })
  const err = (stderr, exitCode = 1, stdout = '') => ({ stdout, stderr, exitCode })

  // ---------- F7: quote-aware split on && || ; and real trailing # comments ----------
  P.tokenizeCompound = function (line) {
    const out = []; let cur = '', sq = false, dq = false
    for (let i = 0; i < line.length; i++) {
      const c = line[i], n = line[i + 1]
      if (c === "'" && !dq) sq = !sq
      else if (c === '"' && !sq) dq = !dq
      if (!sq && !dq) {
        if (c === '#' && (i === 0 || /\s/.test(line[i - 1]))) break
        if ((c === '&' && n === '&') || (c === '|' && n === '|')) { out.push({ cmd: cur.trim(), op: c + n }); cur = ''; i++; continue }
        if (c === ';') { out.push({ cmd: cur.trim(), op: ';' }); cur = ''; continue }
      }
      cur += c
    }
    if (cur.trim()) out.push({ cmd: cur.trim(), op: null })
    return out.filter(x => x.cmd)
  }

  // ---------- F7: variable assignment and expansion inside words/quotes ----------
  P.expandEnvVars = function (word) {
    return word.replace(/\$\?|\$#|\$@|\$\*|\$\{(\w+)\}|\$(\w+)/g, (m, a, b) => {
      if (m === '$?') return String(this.lastExitCode)
      if (m === '$#') return this.env['#'] !== undefined ? this.env['#'] : '0'
      if (m === '$@' || m === '$*') return this.env['@'] !== undefined ? this.env['@'] : ''
      const k = a || b
      return this.env[k] !== undefined ? this.env[k] : ''
    })
  }
  P.parseArgs = function (s) {
    const out = []; let cur = '', sq = false, dq = false, has = false
    for (let i = 0; i < s.length; i++) {
      const c = s[i]
      if (c === "'" && !dq) { sq = !sq; has = true; continue }
      if (c === '"' && !sq) { dq = !dq; has = true; continue }
      if (c === '\\' && !sq && i + 1 < s.length) { cur += s[++i]; has = true; continue }
      if (c === '$' && !sq) {                 // expand now (no expansion inside single quotes)
        const m = s.slice(i).match(/^\$\?|^\$#|^\$@|^\$\*|^\$\{\w+\}|^\$\w+/)
        if (m) { cur += this.expandEnvVars(m[0]); i += m[0].length - 1; has = true; continue }
      }
      if (/\s/.test(c) && !sq && !dq) { if (has || cur) out.push(cur); cur = ''; has = false; continue }
      cur += c; has = true
    }
    if (has || cur) out.push(cur)
    return out
  }

  // ---------- F5: real redirections (> >> 2> 2>> 2>&1 &> /dev/null) ----------
  P.executeSingleCommandWithRedirection = function (cmdLine, stdin = '') {
    let line = cmdLine; const redirs = []
    const re = /\s*(2>&1|&>>|&>|2>>|2>|>>|>)\s*("[^"]*"|'[^']*'|[^\s|]+)?/g
    let m, cleaned = '', last = 0, sq = false, dq = false
    // only match redirections outside quotes
    for (let i = 0; i < line.length; i++) {
      const c = line[i]
      if (c === "'" && !dq) sq = !sq
      else if (c === '"' && !sq) dq = !dq
      if (!sq && !dq && (c === '>' || (c === '2' && line[i + 1] === '>' && /\s/.test(line[i - 1] || ' ')) || (c === '&' && line[i + 1] === '>'))) {
        re.lastIndex = i - (line[i - 1] === ' ' ? 1 : 0)
        m = re.exec(line)
        if (m && m.index <= i) {
          cleaned += line.slice(last, m.index); last = re.lastIndex
          redirs.push({ op: m[1], target: m[1] === '2>&1' ? null : (m[2] || '').replace(/^["']|["']$/g, '') })
          i = re.lastIndex - 1
        }
      }
    }
    cleaned += line.slice(last)
    const args = this.parseArgs(cleaned.trim())
    if (args.length === 0) return ok()
    // F7: NAME=value assignment
    if (args.length === 1 && /^[A-Za-z_]\w*=/.test(args[0])) {
      const [k, ...v] = args[0].split('='); this.env[k] = v.join('='); return ok()
    }
    let r = this.dispatchCommand(args, stdin)
    let { stdout, stderr } = r
    const write = (target, text, append) => {
      if (!target || target === '/dev/null') return
      const p = this.resolvePath(target), f = this.getFile(p)
      const t = text === '' ? '' : text.replace(/\n?$/, '\n')
      if (append && f) f.content += t
      else this.fs[p] = { type: 'file', permissions: '644', content: t }
    }
    // fd model, processed left to right (so `> f 2>&1` and `2>&1 > f` behave like bash)
    let fd1 = { kind: 'tty' }, fd2 = { kind: 'tty' }
    for (const d of redirs) {
      if (d.op === '>' || d.op === '>>') fd1 = { kind: 'file', target: d.target, append: d.op === '>>' }
      else if (d.op === '2>' || d.op === '2>>') fd2 = { kind: 'file', target: d.target, append: d.op === '2>>' }
      else if (d.op === '2>&1') fd2 = fd1
      else if (d.op === '&>' || d.op === '&>>') { fd1 = { kind: 'file', target: d.target, append: d.op === '&>>' }; fd2 = fd1 }
    }
    let outT = '', errT = ''
    const sameFile = fd1.kind === 'file' && fd1 === fd2
    if (fd1.kind === 'file') write(fd1.target, sameFile ? [stdout, stderr].filter(Boolean).join('\n') : stdout, fd1.append)
    else outT = stdout
    if (fd2.kind === 'file' && !sameFile) write(fd2.target, stderr, fd2.append)
    else if (fd2.kind === 'tty') errT = stderr
    stdout = outT; stderr = errT
    return { stdout, stderr, exitCode: r.exitCode }
  }

  // ---------- commands ----------
  P.dispatchCommand = function (argv, stdin) {
    const cmd = argv[0], args = argv.slice(1)
    const read = (name, who) => {
      const f = this.getFile(this.resolvePath(name))
      return f ? f.content : null
    }
    const inputOf = (files, who) => {
      if (!files.length) return { text: stdin }
      let t = ''
      for (const f of files) { const c = read(f); if (c === null) return { error: err(`${who}: ${f}: No such file or directory`, who === 'grep' ? 2 : 1) }; t += c }
      return { text: t }
    }
    const lines = t => t.replace(/\n$/, '').split('\n').filter((l, i, a) => !(a.length === 1 && l === ''))
    switch (cmd) {
      // F1: ls – real flag parsing, rwx permissions, ., .. ; several paths
      case 'ls': {
        const { flags, rest } = splitFlags(args)
        const target = rest[0] || '.', p = this.resolvePath(target)
        const node = this.fs[p]
        if (!node) return err(`ls: cannot access '${target}': No such file or directory`, 2)
        const fmt = (name, n) => {
          if (!flags.has('l')) return name
          const size = n.type === 'dir' ? 4096 : (n.content || '').length
          return `${n.type === 'dir' ? 'd' : '-'}${permStr(n)} 1 ${this.user} ${this.user} ${String(size).padStart(5)} Oct 31 10:00 ${name}`
        }
        if (node.type === 'file') return ok(fmt(target, node))
        let entries = childrenOf(this.fs, p).map(k => k.slice((p === '/' ? 1 : p.length + 1))).filter(k => !k.includes('/'))
        if (!flags.has('a')) entries = entries.filter(e => !e.startsWith('.'))
        entries.sort((a, b) => a.localeCompare(b))
        const list = entries.map(e => fmt(e, this.fs[(p === '/' ? '' : p) + '/' + e]))
        if (flags.has('a')) list.unshift(fmt('.', node), fmt('..', this.fs[parentOf(p)] || node))
        return ok(list.join(flags.has('l') ? '\n' : '  '))
      }
      // F2: mkdir -p creates parents; without -p the parent must exist
      case 'mkdir': {
        const { flags, rest } = splitFlags(args)
        if (!rest.length) return err('mkdir: missing operand')
        for (const d of rest) {
          const p = this.resolvePath(d)
          if (flags.has('p')) {
            let acc = ''
            for (const part of p.split('/').filter(Boolean)) { acc += '/' + part; if (!this.fs[acc]) this.fs[acc] = { type: 'dir', permissions: '755' } }
          } else {
            if (this.fs[p]) return err(`mkdir: cannot create directory ‘${d}’: File exists`)
            if (!this.getDir(parentOf(p))) return err(`mkdir: cannot create directory ‘${d}’: No such file or directory`)
            this.fs[p] = { type: 'dir', permissions: '755' }
          }
        }
        return ok()
      }
      // F3: rm -r removes children; rm dir without -r errors; -f silences missing files
      case 'rm': {
        const { flags, rest } = splitFlags(args)
        const rec = flags.has('r') || flags.has('R'), force = flags.has('f')
        for (const t of rest) {
          const p = this.resolvePath(t), n = this.fs[p]
          if (!n) { if (!force) return err(`rm: cannot remove '${t}': No such file or directory`); continue }
          if (n.type === 'dir' && !rec) return err(`rm: cannot remove '${t}': Is a directory`)
          for (const k of childrenOf(this.fs, p)) delete this.fs[k]
          delete this.fs[p]
        }
        return ok()
      }
      // F4: cp/mv into a directory, cp -r
      case 'cp': case 'mv': {
        const { flags, rest } = splitFlags(args)
        if (rest.length < 2) return err(`${cmd}: missing file operand`)
        const dest = rest[rest.length - 1], srcs = rest.slice(0, -1)
        const dp = this.resolvePath(dest), dIsDir = !!this.getDir(dp)
        for (const s of srcs) {
          const sp = this.resolvePath(s), n = this.fs[sp]
          if (!n) return err(`${cmd}: cannot stat '${s}': No such file or directory`)
          const target = dIsDir ? (dp === '/' ? '' : dp) + '/' + sp.split('/').pop() : dp
          if (n.type === 'dir') {
            if (cmd === 'cp' && !(flags.has('r') || flags.has('R') || flags.has('a'))) return err(`cp: -r not specified; omitting directory '${s}'`)
            const kids = childrenOf(this.fs, sp)
            this.fs[target] = { ...n }
            for (const k of kids) this.fs[target + k.slice(sp.length)] = JSON.parse(JSON.stringify(this.fs[k]))
            if (cmd === 'mv') { for (const k of kids) delete this.fs[k]; delete this.fs[sp] }
          } else {
            this.fs[target] = { ...n }
            if (cmd === 'mv') delete this.fs[sp]
          }
        }
        return ok()
      }
      // F6: grep – combined flags, -E -o -w -q -l -r, several files
      case 'grep': {
        const { flags, rest } = splitFlags(args.filter(a => a !== '--color=auto'))
        if (!rest.length) return err('grep: missing pattern', 2)
        const pat = rest[0]; let files = rest.slice(1)
        const re = new RegExp(flags.has('w') ? `\\b(?:${pat})\\b` : pat, flags.has('i') ? 'gi' : 'g')
        const sources = []
        if ((flags.has('r') || flags.has('R'))) {
          for (const f of files.length ? files : ['.']) {
            const p = this.resolvePath(f)
            if (this.getDir(p)) childrenOf(this.fs, p).filter(k => this.fs[k].type === 'file').sort().forEach(k => sources.push({ name: (f.endsWith('/') ? f : f + '/') + k.slice(p.length + 1), text: this.fs[k].content }))
            else if (this.getFile(p)) sources.push({ name: f, text: this.getFile(p).content })
          }
        } else if (files.length) {
          for (const f of files) { const c = read(f); if (c === null) return err(`grep: ${f}: No such file or directory`, 2); sources.push({ name: f, text: c }) }
        } else sources.push({ name: '(standard input)', text: stdin })
        const multi = sources.length > 1
        const out = []; let count = 0
        for (const src of sources) {
          let c = 0
          lines(src.text).forEach((l, i) => {
            re.lastIndex = 0
            const hit = re.test(l); re.lastIndex = 0
            if (hit !== flags.has('v')) {
              c++; count++
              if (flags.has('c') || flags.has('l') || flags.has('q')) return
              const pre = (multi ? src.name + ':' : '') + (flags.has('n') ? (i + 1) + ':' : '')
              if (flags.has('o') && !flags.has('v')) for (const m of l.matchAll(re)) out.push(pre + m[0])
              else out.push(pre + l)
            }
          })
          if (flags.has('c')) out.push((multi ? src.name + ':' : '') + c)
          if (flags.has('l') && c) out.push(src.name)
        }
        if (flags.has('q')) return { stdout: '', stderr: '', exitCode: count ? 0 : 1 }
        return { stdout: out.join('\n'), stderr: '', exitCode: count ? 0 : 1 }
      }
      // F6: head/tail -N shorthand
      case 'head': case 'tail': {
        const a = args.map(x => /^-\d+$/.test(x) ? ['-n', x.slice(1)] : [x]).flat()
        return orig.dispatch.call(this, [cmd, ...a.filter(x => x !== '-f' && x !== '-F')], stdin)
      }
      // F8: chmod symbolic modes → octal
      case 'chmod': {
        const { rest } = splitFlags(args.filter(a => !/^[ugoa]*[+\-=][rwx]*$/.test(a) || false))
        const modeArg = args.find(a => /^[0-7]{3,4}$/.test(a) || /^[ugoa]*[+\-=][rwx]+(,[ugoa]*[+\-=][rwx]+)*$/.test(a))
        const targets = args.filter(a => a !== modeArg && !a.startsWith('-'))
        if (!modeArg || !targets.length) return err('chmod: missing operand')
        for (const t of targets) {
          const p = this.resolvePath(t), n = this.fs[p]
          if (!n) return err(`chmod: cannot access '${t}': No such file or directory`)
          if (/^[0-7]{3,4}$/.test(modeArg)) { n.permissions = modeArg.slice(-3); continue }
          let digits = String(/^[0-7]{3}$/.test(String(n.permissions)) ? n.permissions : (n.type === 'dir' ? '755' : '644')).split('').map(Number)
          for (const clause of modeArg.split(',')) {
            const m = clause.match(/^([ugoa]*)([+\-=])([rwx]*)$/)
            const who = (m[1] || 'a').replace('a', 'ugo'), bits = [...m[3]].reduce((s, c) => s | { r: 4, w: 2, x: 1 }[c], 0)
            ;['u', 'g', 'o'].forEach((w, i) => { if (!who.includes(w)) return; digits[i] = m[2] === '+' ? digits[i] | bits : m[2] === '-' ? digits[i] & ~bits : bits })
          }
          n.permissions = digits.join('')
        }
        return ok()
      }
      // F9: new text tools
      case 'cut': {
        let d = '\t', f = null, cc = null; const files = []
        for (let i = 0; i < args.length; i++) {
          const a = args[i]
          if (a === '-d') d = args[++i]; else if (a.startsWith('-d')) d = a.slice(2)
          else if (a === '-f') f = args[++i]; else if (a.startsWith('-f')) f = a.slice(2)
          else if (a === '-c') cc = args[++i]; else if (a.startsWith('-c')) cc = a.slice(2)
          else files.push(a)
        }
        if (!f && !cc) return err('cut: you must specify a list of bytes, characters, or fields')
        const inp = inputOf(files, 'cut'); if (inp.error) return inp.error
        if (cc) {
          const [a, b] = cc.split('-'); const st = (+a || 1) - 1, en = cc.includes('-') ? (b ? +b : Infinity) : st + 1
          return ok(lines(inp.text).map(l => l.slice(st, en)).join('\n'))
        }
        const want = []; for (const part of f.split(',')) { const [a, b] = part.split('-'); const s = +a || 1, e = part.includes('-') ? (b ? +b : 999) : s; for (let k = s; k <= e; k++) want.push(k) }
        return ok(lines(inp.text).map(l => { const cols = l.split(d); return l.includes(d) ? want.filter(k => k <= cols.length).map(k => cols[k - 1]).join(d) : l }).join('\n'))
      }
      case 'tr': {
        const { flags, rest } = splitFlags(args)
        const expand = s => s.replace(/\\n/g, '\n').replace(/([^-])-([^-])/g, (m, a, b) => { let o = ''; for (let c = a.charCodeAt(0); c <= b.charCodeAt(0); c++) o += String.fromCharCode(c); return o })
        const set1 = expand(rest[0] || ''), set2 = expand(rest[1] || '')
        let t = stdin
        if (flags.has('d')) t = [...t].filter(c => !set1.includes(c)).join('')
        else if (set2) t = [...t].map(c => { const i = set1.indexOf(c); return i < 0 ? c : (set2[i] ?? set2[set2.length - 1]) }).join('')
        if (flags.has('s')) { const sq = set2 || set1; t = t.replace(new RegExp(`([${sq.replace(/[\]\\^-]/g, '\\$&')}])\\1+`, 'g'), '$1') }
        return ok(t.replace(/\n$/, ''))
      }
      case 'tee': {
        const { flags, rest } = splitFlags(args)
        for (const f of rest) { const p = this.resolvePath(f), cur = this.getFile(p); const t = stdin === '' ? '' : stdin.replace(/\n?$/, '\n'); if (flags.has('a') && cur) cur.content += t; else this.fs[p] = { type: 'file', permissions: '644', content: t } }
        return ok(stdin)
      }
      case 'sed': {
        const { flags, rest } = splitFlags(args)
        const expr = rest[0] || '', files = rest.slice(1)
        const inp = inputOf(files, 'sed'); if (inp.error) return inp.error
        const m = expr.match(/^s(.)(.*?)\1(.*?)\1([gI]*)$/)
        if (!m) return err(`sed: -e expression #1, char 1: unknown command`)
        const re = new RegExp(m[2], (m[4].includes('g') ? 'g' : '') + (m[4].includes('I') ? 'i' : ''))
        const rep = m[3].replace(/\\(\d)/g, '$$$1').replace(/&/g, '$$&')
        return ok(lines(inp.text).map(l => l.replace(re, rep)).join('\n'))
      }
      case 'awk': {
        let F = /\s+/, prog = '', files = []
        for (let i = 0; i < args.length; i++) {
          const a = args[i]
          if (a === '-F') F = args[++i]; else if (a.startsWith('-F')) F = a.slice(2)
          else if (!prog) prog = a; else files.push(a)
        }
        const inp = inputOf(files, 'awk'); if (inp.error) return inp.error
        // supported: [/regex/ | $N=="x" | $N~/re/ | NR>1] { print expr[, expr…] }   and   END { print NR }
        const pm = prog.match(/^\s*(?:(.*?)\s*)?\{\s*print\s*(.*?)\s*;?\s*\}\s*$/)
        if (!pm) return err('awk: program not supported by the simulator (use: [pattern] { print $1, $2 })', 2)
        const cond = (pm[1] || '').trim(), exprs = pm[2] ? pm[2].split(/\s*,\s*/) : ['$0']
        const out = []; const ls = lines(inp.text)
        if (cond === 'END') return ok(exprs.map(e => e === 'NR' ? String(ls.length) : e.replace(/^"|"$/g, '')).join(' '))
        ls.forEach((l, idx) => {
          const cols = typeof F === 'string' && F !== ' ' ? l.split(F) : l.trim().split(/\s+/)
          const val = e => e === '$0' ? l : e === 'NR' ? String(idx + 1) : e === 'NF' ? String(cols.length) : e === '$NF' ? cols[cols.length - 1] : /^\$\d+$/.test(e) ? (cols[+e.slice(1) - 1] ?? '') : e.replace(/^"|"$/g, '')
          let pass = true
          if (cond) {
            let c
            if ((c = cond.match(/^\/(.*)\/$/))) pass = new RegExp(c[1]).test(l)
            else if ((c = cond.match(/^(\$\d+|\$NF)\s*(==|!=)\s*"?(.*?)"?$/))) pass = (val(c[1]) === c[3]) === (c[2] === '==')
            else if ((c = cond.match(/^(\$\d+|\$NF)\s*~\s*\/(.*)\/$/))) pass = new RegExp(c[2]).test(val(c[1]))
            else if ((c = cond.match(/^NR\s*(>|>=|==)\s*(\d+)$/))) pass = c[1] === '>' ? idx + 1 > +c[2] : c[1] === '>=' ? idx + 1 >= +c[2] : idx + 1 === +c[2]
          }
          if (pass) out.push(exprs.map(val).join(' '))
        })
        return ok(out.join('\n'))
      }
      case 'find': {
        const start = args[0] && !args[0].startsWith('-') ? args[0] : '.'
        const opt = {}; for (let i = 0; i < args.length; i++) if (args[i].startsWith('-')) opt[args[i]] = args[i + 1]
        const p = this.resolvePath(start)
        if (!this.fs[p]) return err(`find: ‘${start}’: No such file or directory`)
        const all = [p, ...childrenOf(this.fs, p)].sort()
        const nameRe = opt['-name'] ? globToRe(opt['-name'].replace(/^["']|["']$/g, '')) : null
        const res = all.filter(k => (!nameRe || nameRe.test(k.split('/').pop())) && (!opt['-type'] || (opt['-type'] === 'f' ? this.fs[k].type === 'file' : this.fs[k].type === 'dir')))
        return ok(res.map(k => start === '.' ? '.' + k.slice(this.cwd.length) || '.' : start.replace(/\/$/, '') + k.slice(p.length)).join('\n'))
      }
      case 'less': case 'more': return this.dispatchCommand(['cat', ...args], stdin)
      case 'true': return ok()
      case 'false': return err('', 1)
      case 'exit': return { stdout: '', stderr: '', exitCode: parseInt(args[0] || String(this.lastExitCode), 10) || 0, exit: true }
      case 'sleep': return ok()
      case 'date': return ok(args.includes('+%F') ? '2026-10-31' : 'Sat Oct 31 10:05:00 EET 2026')
      case 'id': return ok(`uid=1000(${this.user}) gid=1000(${this.user}) groups=1000(${this.user}),27(sudo),999(docker)`)
      case 'groups': return ok(`${this.user} sudo docker`)
      case 'which': return ok(args.map(a => `/usr/bin/${a}`).join('\n'))
      case 'clear': return ok()
      case 'history': return ok(this.history.map((h, i) => `  ${String(i + 1).padStart(3)}  ${h}`).join('\n'))
      case 'sudo': {
        if (!args.length) return err('usage: sudo command')
        const saved = this.user; this.user = 'root'
        const r = this.dispatchCommand(args, stdin); this.user = saved
        return r
      }
      case 'chown': case 'chgrp': {
        if (this.user !== 'root') return err(`${cmd}: changing ownership of '${args[args.length - 1]}': Operation not permitted`)
        return ok()
      }
      // F9: processes and ports, consistent with the static ps table
      case 'pgrep': {
        const { flags, rest } = splitFlags(args)
        this._procs = this._procs || [{ pid: 1, cmd: '/sbin/init' }, { pid: 542, cmd: 'python3 -m app.server --port 8080' }, { pid: 1024, cmd: '/bin/bash' }]
        const re = new RegExp(rest[0] || '.')
        const hits = this._procs.filter(p => re.test(flags.has('f') ? p.cmd : p.cmd.split(' ')[0].split('/').pop()))
        return hits.length ? ok(hits.map(p => flags.has('a') || flags.has('l') ? `${p.pid} ${p.cmd}` : String(p.pid)).join('\n')) : err('', 1)
      }
      case 'kill': case 'pkill': {
        this._procs = this._procs || [{ pid: 1, cmd: '/sbin/init' }, { pid: 542, cmd: 'python3 -m app.server --port 8080' }, { pid: 1024, cmd: '/bin/bash' }]
        const ids = args.filter(a => !a.startsWith('-'))
        for (const id of ids) {
          const before = this._procs.length
          this._procs = this._procs.filter(p => cmd === 'kill' ? String(p.pid) !== id : !new RegExp(id).test(p.cmd))
          if (before === this._procs.length) return err(cmd === 'kill' ? `bash: kill: (${id}) - No such process` : '', 1)
        }
        return ok()
      }
      case 'ps': {
        if (!this._procs) return orig.dispatch.call(this, argv, stdin)
        const base = orig.dispatch.call(this, argv, stdin).stdout.split('\n')
        return ok(base.filter(l => !/^\S+\s+(\d+)\s/.test(l) || this._procs.some(p => l.match(/^\S+\s+(\d+)\s/)[1] === String(p.pid)) || /ps aux/.test(l)).join('\n'))
      }
      case 'ss': case 'netstat': {
        const up = !this._procs || this._procs.some(p => p.pid === 542)
        const rows = ['Netid State  Recv-Q Send-Q Local Address:Port Peer Address:Port Process', 'tcp   LISTEN 0      128          0.0.0.0:22        0.0.0.0:*']
        if (up) rows.push('tcp   LISTEN 0      128          0.0.0.0:8080      0.0.0.0:*     users:(("python3",pid=542,fd=5))')
        return ok(rows.join('\n'))
      }
      case 'lsof': {
        const up = !this._procs || this._procs.some(p => p.pid === 542)
        const port = (args.find(a => a.startsWith(':')) || '').slice(1)
        if (!up || (port && port !== '8080')) return err('', 1)
        return ok('COMMAND PID      USER   FD   TYPE DEVICE SIZE/OFF NODE NAME\npython3 542 qa-tester    5u  IPv4  31337      0t0  TCP *:8080 (LISTEN)')
      }
      case 'curl': {
        const up = !this._procs || this._procs.some(p => p.pid === 542)
        const url = args.find(a => /^https?:\/\//.test(a)) || ''
        if (/localhost|127\.0\.0\.1/.test(url) && !up) return err(`curl: (7) Failed to connect to localhost port 8080 after 0 ms: Couldn't connect to server`, 7)
        const w = args.indexOf('-w')
        if (w >= 0 && /http_code/.test(args[w + 1] || '')) return ok('200')
        return orig.dispatch.call(this, ['curl', url], stdin)
      }
      // F10: run scripts – bash/sh file, ./file (needs x bit), shebang ignored
      case 'bash': case 'sh': case 'source': case '.': {
        if (!args.length) return ok()
        const f = this.getFile(this.resolvePath(args[0]))
        if (!f) return err(`${cmd}: ${args[0]}: No such file or directory`, 127)
        return this.runScript(f.content, args.slice(1))
      }
      default: {
        if (/^\.?\.?\//.test(cmd) || cmd.startsWith('~/')) {
          const p = this.resolvePath(cmd), f = this.getFile(p)
          if (!f) return err(`bash: ${cmd}: No such file or directory`, 127)
          const perms = String(f.permissions)
          const ux = /^[0-7]{3}$/.test(perms) ? (+perms[0] & 1) : /x/.test(perms)
          if (!ux) return err(`bash: ${cmd}: Permission denied`, 126)
          return this.runScript(f.content, args)
        }
        return orig.dispatch.call(this, argv, stdin)
      }
    }
  }

  P.runScript = function (content, params = []) {
    const savedEnv = { ...this.env }
    params.forEach((v, i) => { this.env[String(i + 1)] = v })
    this.env['#'] = String(params.length); this.env['@'] = params.join(' ')
    let out = [], errs = [], code = 0
    for (const raw of content.split('\n')) {
      const line = raw.trim()
      if (!line || line.startsWith('#')) continue
      if (/^set\s+-[euxo]/.test(line)) { this._setE = /e/.test(line); continue }
      const r = this.executeCompoundCommand(line)
      if (r.stdout) out.push(r.stdout); if (r.stderr) errs.push(r.stderr)
      code = r.exitCode; this.lastExitCode = code
      if (r.exit || (this._setE && code !== 0)) break
    }
    this._setE = false
    for (const k of Object.keys(this.env)) if (/^\d+$|^[#@]$/.test(k)) delete this.env[k]
    return { stdout: out.join('\n'), stderr: errs.join('\n'), exitCode: code }
  }

  // honour `exit` and `set -e` in the top-level editor script too
  const execOrig = P.execute
  P.execute = function (script) {
    if (!script || typeof script !== 'string') return { stdout: '', stderr: '', exitCode: 0 }
    let out = [], errs = [], code = 0, setE = false
    for (const raw of script.split('\n')) {
      const line = raw.trim()
      if (!line || line.startsWith('#')) continue
      this.history.push(line)
      if (/^set\s+-[euxo]/.test(line)) { setE = /e/.test(line); continue }
      const r = this.executeCompoundCommand(line)
      if (r.stdout) out.push(r.stdout); if (r.stderr) errs.push(r.stderr)
      code = r.exitCode; this.lastExitCode = code
      if (r.exit || (setE && code !== 0)) break
    }
    return { stdout: out.join('\n'), stderr: errs.join('\n'), exitCode: code }
  }
  // propagate `exit` from compound commands
  const compOrig = P.executeCompoundCommand
  P.executeCompoundCommand = function (line) {
    const parts = this.tokenizeCompound(line)
    let out = [], errs = [], code = 0, exit = false
    for (let i = 0; i < parts.length; i++) {
      if (i > 0) { const op = parts[i - 1].op; if ((op === '&&' && code !== 0) || (op === '||' && code === 0)) continue }
      const r = this.executePipeline(parts[i].cmd, '')
      if (r.stdout) out.push(r.stdout); if (r.stderr) errs.push(r.stderr)
      code = r.exitCode; this.lastExitCode = code
      if (r.exit) { exit = true; break }
    }
    return { stdout: out.join('\n'), stderr: errs.join('\n'), exitCode: code, exit }
  }
  const pipeOrig = P.executePipeline
  P.executePipeline = function (line, stdin = '') {
    const segs = this.splitPipes(line)
    let input = stdin, r = { stdout: '', stderr: '', exitCode: 0 }, errs = []
    for (const s of segs) { r = this.executeSingleCommandWithRedirection(s.trim(), input); input = r.stdout; if (r.stderr) errs.push(r.stderr) }
    return { stdout: r.stdout, stderr: errs.join('\n'), exitCode: r.exitCode, exit: r.exit }
  }
  applyShellExtensions(Sim)   // F11
  applyShellExtensions(Sim)   // F11 – shell language & tools
  return Sim
}


// ---------- F11: shell language – control flow, substitutions, here-docs, printf/test/read, richer text tools, process model ----------
// Applied automatically at the end of applyLinuxSimFixes(). Everything is plain JS, no eval/Function.
export function applyShellExtensions(Sim) {
  const P = Sim.prototype
  const baseDispatch = P.dispatchCommand
  const ok = (stdout = '') => ({ stdout, stderr: '', exitCode: 0 })
  const err = (stderr, exitCode = 1, stdout = '') => ({ stdout, stderr, exitCode })
  const globToRe = g => new RegExp('^' + g.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]') + '$')
  const linesOf = t => { if (!t) return []; const a = t.replace(/\n$/, '').split('\n'); return a }
  const childrenOf = (fs, dir) => { const pre = dir === '/' ? '/' : dir + '/'; return Object.keys(fs).filter(k => k !== dir && k.startsWith(pre)) }
  const KW_LEAD = /^(then|do|else|\{)\s+(.*)$/s
  const joinOut = arr => arr.filter(x => x !== '' && x !== undefined && x !== null).join('\n')

  // ---------- statements, here-docs ----------
  P.splitStatements = function (text) {
    const out = []; let cur = '', sq = false, dq = false, depth = 0, bq = false, pendingHd = []
    this._hd = this._hd || {}; this._hdN = this._hdN || 0
    const push = () => { const s = cur.trim(); cur = ''; if (!s) return; let x = s; let m
      while ((m = x.match(KW_LEAD))) { out.push(m[1]); x = m[2].trim() }
      if ((m = x.match(/^(function\s+)?([A-Za-z_][\w-]*)\s*\(\s*\)\s*(\{)?\s*(.*)$/s)) && !/^(if|while|for|until|case)$/.test(m[2])) {
        out.push(m[2] + '()'); if (m[3]) { out.push('{'); if (m[4].trim()) { const r = m[4].trim(); if (r === '}') out.push('}'); else if (r.endsWith('}') && !r.endsWith('${') ) { out.push(r.replace(/\s*\}$/, '')); out.push('}') } else out.push(r) } } return }
      if ((m = x.match(/^function\s+([A-Za-z_][\w-]*)\s*(\{)?\s*(.*)$/s))) { out.push(m[1] + '()'); if (m[2]) out.push('{'); if (m[3].trim()) out.push(m[3].trim()); return }
      out.push(x) }
    for (let i = 0; i < text.length; i++) {
      const c = text[i], n = text[i + 1]
      if (c === '\\' && !sq && i + 1 < text.length) { if (n === '\n') { i++; continue } cur += c + n; i++; continue }
      if (c === "'" && !dq && !bq) sq = !sq
      else if (c === '"' && !sq && !bq) dq = !dq
      else if (c === '`' && !sq) bq = !bq
      if (!sq && !dq && !bq) {
        if (c === '$' && n === '(') { depth++; cur += c + n; i++; continue }
        if (c === '(' && depth > 0) { depth++; cur += c; continue }
        if (c === ')' && depth > 0) { depth--; cur += c; continue }
        if (depth === 0) {
          if (c === '<' && n === '<' && text[i + 2] !== '<') {
            const m = text.slice(i).match(/^<<(-?)\s*(['"]?)([A-Za-z_][\w-]*)\2/)
            if (m) { const id = '__HD' + (++this._hdN) + '__'; pendingHd.push({ id, delim: m[3], strip: !!m[1], quoted: !!m[2] }); cur += '<<' + id; i += m[0].length - 1; continue }
          }
          if (c === '#' && (cur === '' || /\s/.test(text[i - 1]))) { while (i < text.length && text[i] !== '\n') i++; i--; continue }
          if (c === '\n') {
            push()
            while (pendingHd.length) { const h = pendingHd.shift(); const body = []; i++
              while (i < text.length) { let e = text.indexOf('\n', i); if (e < 0) e = text.length; let ln = text.slice(i, e); if (h.strip) ln = ln.replace(/^\t+/, '')
                if (ln.trim() === h.delim) { i = e; break } body.push(ln); i = e + 1 }
              this._hd[h.id] = { text: body.length ? body.join('\n') + '\n' : '', quoted: h.quoted }
              if (i >= text.length) i = text.length; }
            continue
          }
          if (c === ';' && n === ';') { push(); out.push(';;'); i++; continue }
          if (c === ';') { push(); continue }
          if (c === '&' && n !== '&' && text[i - 1] !== '&' && text[i - 1] !== '>' && n !== '>') { cur += ' &'; push(); continue }
        }
      }
      cur += c
    }
    push()
    return out
  }

  // ---------- parser ----------
  const first = s => (s.match(/^\S+/) || [''])[0]
  P.parseNodes = function (st, pos, stop) {
    const nodes = []
    while (pos < st.length) {
      const s = st[pos], w = first(s)
      if (stop.includes(w) || (stop.includes(s))) return { nodes, pos }
      if (w === 'if') {
        const branches = []; let cond = s.slice(2).trim(); pos++
        let elseBody = null
        while (true) {
          if (st[pos] !== 'then') throw new Error('syntax error near if: expected then')
          const b = this.parseNodes(st, pos + 1, ['elif', 'else', 'fi']); branches.push({ cond, body: b.nodes }); pos = b.pos
          const t = first(st[pos] || '')
          if (t === 'elif') { cond = st[pos].slice(4).trim(); pos++; continue }
          if (t === 'else') { const e = this.parseNodes(st, pos + 1, ['fi']); elseBody = e.nodes; pos = e.pos }
          if (first(st[pos] || '') !== 'fi') throw new Error('syntax error: expected fi')
          nodes.push({ t: 'if', branches, elseBody, redir: st[pos].slice(2).trim() }); pos++; break
        }
        continue
      }
      { const segs = this.splitPipes(s); const last = (segs[segs.length - 1] || '').trim()
        if (segs.length > 1 && /^(while|until)\s/.test(last) && st[pos + 1] === 'do') {
          const lw = first(last); const cond = last.slice(lw.length).trim(); const b = this.parseNodes(st, pos + 2, ['done'])
          nodes.push({ t: 'while', until: lw === 'until', cond, body: b.nodes, redir: (st[b.pos] || '').slice(4).trim(), src: segs.slice(0, -1).join('|') }); pos = b.pos + 1; continue } }
      if (w === 'while' || w === 'until') {
        const cond = s.slice(w.length).trim(); pos++
        if (st[pos] !== 'do') throw new Error('syntax error: expected do')
        const b = this.parseNodes(st, pos + 1, ['done']); pos = b.pos
        nodes.push({ t: 'while', until: w === 'until', cond, body: b.nodes, redir: (st[pos] || '').slice(4).trim() }); pos++; continue
      }
      if (w === 'for') {
        let m = s.match(/^for\s+([A-Za-z_]\w*)(?:\s+in\s+(.*))?$/s), words = m && m[2] !== undefined ? m[2] : null
        let cstyle = s.match(/^for\s*\(\((.*)\)\)$/s)
        pos++
        if (st[pos] !== 'do') throw new Error('syntax error: expected do')
        const b = this.parseNodes(st, pos + 1, ['done']); pos = b.pos
        if (cstyle) { const [a, c, d] = cstyle[1].split(';'); nodes.push({ t: 'cfor', init: a, cond: c, step: d, body: b.nodes, redir: (st[pos] || '').slice(4).trim() }) }
        else nodes.push({ t: 'for', v: m[1], words, body: b.nodes, redir: (st[pos] || '').slice(4).trim() })
        pos++; continue
      }
      if (w === 'case') {
        const m = s.match(/^case\s+(.*?)\s+in(?:\s+(.*))?$/s); const items = []; let curItem = null; pos++
        const pend = m && m[2] ? [m[2]] : []
        const handle = x => { const pm = x.match(/^\(?\s*([^)]*?)\s*\)\s*(.*)$/s)
          if (pm && (curItem === null || curItem.closed)) { curItem = { pats: pm[1].split('|').map(p => p.trim()), body: [], closed: false }; items.push(curItem); if (pm[2].trim()) curItem.raw = [pm[2].trim()]; else curItem.raw = [] }
          else if (curItem) curItem.raw.push(x) }
        pend.forEach(handle)
        while (pos < st.length && first(st[pos]) !== 'esac') { if (st[pos] === ';;') { if (curItem) curItem.closed = true } else handle(st[pos]); pos++ }
        for (const it of items) it.body = this.parseNodes(it.raw, 0, []).nodes
        nodes.push({ t: 'case', word: m ? m[1] : '', items }); pos++; continue
      }
      if (/^[A-Za-z_][\w-]*\(\)$/.test(s)) {
        const name = s.slice(0, -2); pos++
        if (st[pos] !== '{') throw new Error('syntax error: expected {')
        const b = this.parseNodes(st, pos + 1, ['}']); pos = b.pos + 1
        nodes.push({ t: 'func', name, body: b.nodes }); continue
      }
      if (s === '{') { const b = this.parseNodes(st, pos + 1, ['}']); nodes.push({ t: 'group', body: b.nodes, redir: (st[b.pos] || '').slice(1).trim() }); pos = b.pos + 1; continue }
      if (/^\(\(.*\)\)$/s.test(s)) { nodes.push({ t: 'arith', expr: s.slice(2, -2) }); pos++; continue }
      nodes.push({ t: 'cmd', s }); pos++
    }
    return { nodes, pos }
  }
  P.parseScript = function (text) { const st = this.splitStatements(text); return this.parseNodes(st, 0, []).nodes }

  // ---------- executor ----------
  P.applyBlockRedir = function (redir, fn) {
    // supports: < file, > file, >> file, 2>/dev/null on loops/if/groups
    let input = null, outT = null, app = false, m
    if (redir) {
      if (redir && /^\|/.test(redir.trim())) {} else if ((m = redir.match(/<\s*(\S+)/))) { const f = this.getFile(this.resolvePath(this.parseArgs(m[1])[0])); input = f ? f.content : '' }
      if (!/^\|/.test(redir.trim()) && (m = redir.match(/(>>|>)\s*(\S+)/))) { outT = this.parseArgs(m[2])[0]; app = m[1] === '>>' }
    }
    const savedQ = this._readQ; if (input !== null) this._readQ = linesOf(input)
    let r = fn()
    if (input !== null) this._readQ = savedQ
    if (redir && /^\|/.test(redir.trim())) { const pr = this.executePipeline(redir.trim().slice(1).trim(), r.stdout ? r.stdout + '\n' : ''); return { ...r, stdout: pr.stdout, stderr: joinOut([r.stderr, pr.stderr]), exitCode: pr.exitCode } }
    if (outT && outT !== '/dev/null') { const p = this.resolvePath(outT), f = this.getFile(p), t = r.stdout ? r.stdout.replace(/\n?$/, '\n') : ''
      if (app && f) f.content += t; else this.fs[p] = { type: 'file', permissions: '644', content: t }; return { ...r, stdout: '' } }
    if (outT === '/dev/null') return { ...r, stdout: '' }
    return r
  }
  P.runNodes = function (nodes) {
    const out = [], errs = []; let code = 0, flow = null
    const add = r => { if (r.stdout) out.push(r.stdout); if (r.stderr) errs.push(r.stderr) }
    const cond = c => { const r = this.executeCompoundCommand(c); add(r); this.lastExitCode = r.exitCode; return r }
    for (const n of nodes) {
      let r = { stdout: '', stderr: '', exitCode: 0 }
      if (n.t === 'cmd') {
        if (this.history && this._top) this.history.push(n.s)
        let m = n.s.match(/^set\s+((?:[-+][a-z]+\s*)+)(?:\s+(pipefail))?/)
        if (m || /^set\s+-o\s+pipefail/.test(n.s)) { if (/-[a-z]*e/.test(n.s)) this._setE = true; if (/\+[a-z]*e/.test(n.s)) this._setE = false; code = 0; continue }
        r = this.executeCompoundCommand(n.s)
        add(r); code = r.exitCode; this.lastExitCode = code
        if (r.flow) { flow = r.flow; break }
        if (r.exit) { flow = 'exit'; break }
        if (this._setE && code !== 0 && !/(&&|\|\|)/.test(n.s)) { flow = 'exit'; break }
        continue
      }
      if (n.t === 'if') {
        r = this.applyBlockRedir(n.redir, () => {
          for (const b of n.branches) { const c = cond(b.cond); if (c.flow || c.exit) return { stdout: '', stderr: '', exitCode: c.exitCode, flow: c.flow || 'exit' }
            if (c.exitCode === 0) return this.runNodes(b.body) }
          return n.elseBody ? this.runNodes(n.elseBody) : { stdout: '', stderr: '', exitCode: 0 } })
      } else if (n.t === 'while') {
        let srcOut = null, envSnap = null, srcErr = ''
        if (n.src) { const sr = this.executeCompoundCommand(n.src); srcOut = sr.stdout; srcErr = sr.stderr; envSnap = { ...this.env } }
        const savedQ0 = this._readQ; if (srcOut !== null) this._readQ = linesOf(srcOut)
        r = this.applyBlockRedir(n.redir, () => {
          const o = [], e = []; let c = 0, f = null, guard = 0
          while (guard++ < 10000) { const cr = this.executeCompoundCommand(n.cond); if (cr.stdout) o.push(cr.stdout); if (cr.stderr) e.push(cr.stderr); this.lastExitCode = cr.exitCode
            if ((cr.exitCode === 0) === !!n.until) break
            const br = this.runNodes(n.body); if (br.stdout) o.push(br.stdout); if (br.stderr) e.push(br.stderr); c = br.exitCode
            if (br.flow === 'break') break; if (br.flow === 'continue') continue; if (br.flow) { f = br.flow; break } }
          return { stdout: joinOut(o), stderr: joinOut(e), exitCode: c, flow: f } })
        if (srcOut !== null) { this._readQ = savedQ0; this.env = envSnap; if (srcErr) r = { ...r, stderr: joinOut([srcErr, r.stderr]) } }
      } else if (n.t === 'for' || n.t === 'cfor') {
        r = this.applyBlockRedir(n.redir, () => {
          const o = [], e = []; let c = 0, f = null
          const body = () => { const br = this.runNodes(n.body); if (br.stdout) o.push(br.stdout); if (br.stderr) e.push(br.stderr); c = br.exitCode; return br.flow }
          if (n.t === 'for') {
            const items = n.words === null ? (this.env['@'] ? this.env['@'].split(' ') : []) : this.parseArgs(n.words)
            for (const it of items) { this.env[n.v] = it; const fl = body(); if (fl === 'break') break; if (fl === 'continue') continue; if (fl) { f = fl; break } }
          } else {
            this.arith(n.init || ''); let guard = 0
            while (guard++ < 10000 && (n.cond.trim() === '' || this.arith(n.cond) !== 0)) { const fl = body(); if (fl === 'break') break; if (fl && fl !== 'continue') { f = fl; break } this.arith(n.step || '') }
          }
          return { stdout: joinOut(o), stderr: joinOut(e), exitCode: c, flow: f } })
      } else if (n.t === 'case') {
        const word = this.parseArgs(n.word).join(' ')
        for (const it of n.items) { if (it.pats.some(p => { const pp = this.parseArgs(p).join(' ') || p; return globToRe(pp).test(word) || pp === '*' })) { r = this.runNodes(it.body); break } }
      } else if (n.t === 'func') { this._funcs = this._funcs || {}; this._funcs[n.name] = n.body; r = ok()
      } else if (n.t === 'group') { r = this.applyBlockRedir(n.redir, () => this.runNodes(n.body))
      } else if (n.t === 'arith') { const v = this.arith(n.expr); r = { stdout: '', stderr: '', exitCode: v !== 0 ? 0 : 1 } }
      add(r); code = r.exitCode; this.lastExitCode = code
      if (r.flow) { flow = r.flow; break }
    }
    return { stdout: joinOut(out), stderr: joinOut(errs), exitCode: code, flow, exit: flow === 'exit' }
  }
  P.execute = function (script) {
    if (!script || typeof script !== 'string') return { stdout: '', stderr: '', exitCode: 0 }
    let nodes
    try { nodes = this.parseScript(script) } catch (e) { return { stdout: '', stderr: 'bash: ' + e.message, exitCode: 2 } }
    this._top = true; this._setE = false
    const r = this.runNodes(nodes); this._top = false
    return { stdout: r.stdout, stderr: r.stderr, exitCode: r.exitCode }
  }
  P.runScript = function (content, params = [], name) {
    name = name || this._scriptName || 'script'; this._scriptName = null
    const saved = {}; for (const k of Object.keys(this.env)) if (/^\d+$|^[#@]$/.test(k)) saved[k] = this.env[k]
    for (const k of Object.keys(saved)) delete this.env[k]
    params.forEach((v, i) => { this.env[String(i + 1)] = v }); this.env['0'] = name
    this.env['#'] = String(params.length); this.env['@'] = params.join(' ')
    const savedE = this._setE, savedTop = this._top; this._setE = false; this._top = false
    let nodes, r
    try { nodes = this.parseScript(content.replace(/^#!.*\n/, '')) ; r = this.runNodes(nodes) } catch (e) { r = { stdout: '', stderr: `${name}: ${e.message}`, exitCode: 2 } }
    this._setE = savedE; this._top = savedTop
    for (const k of Object.keys(this.env)) if (/^\d+$|^[#@]$/.test(k)) delete this.env[k]
    Object.assign(this.env, saved)
    return { stdout: r.stdout, stderr: r.stderr, exitCode: r.exitCode }
  }
  P.callFunction = function (name, args, stdin) {
    const saved = {}; for (const k of Object.keys(this.env)) if (/^\d+$|^[#@]$/.test(k)) saved[k] = this.env[k]
    for (const k of Object.keys(saved)) if (k !== '0') delete this.env[k]
    args.forEach((v, i) => { this.env[String(i + 1)] = v }); this.env['#'] = String(args.length); this.env['@'] = args.join(' ')
    const savedLocals = this._locals; this._locals = {}
    const savedQ = this._readQ; if (stdin) this._readQ = linesOf(stdin)
    this._depth = (this._depth || 0) + 1
    const r = this._depth > 100 ? err('bash: maximum function nesting level exceeded', 1) : this.runNodes(this._funcs[name])
    this._depth--
    if (stdin) this._readQ = savedQ
    for (const [k, v] of Object.entries(this._locals)) { if (v === undefined) delete this.env[k]; else this.env[k] = v }
    this._locals = savedLocals
    for (const k of Object.keys(this.env)) if (/^\d+$|^[#@]$/.test(k) && k !== '0') delete this.env[k]
    Object.assign(this.env, saved)
    const code = r.flow === 'return' ? this._retCode : r.exitCode
    return { stdout: r.stdout, stderr: r.stderr, exitCode: code, exit: r.flow === 'exit' }
  }

  // ---------- compound & pipeline (propagate flow, pipe awareness) ----------
  P.tokenizeCompound = function (line) {
    const out = []; let cur = '', sq = false, dq = false, br = 0, depth = 0
    for (let i = 0; i < line.length; i++) {
      const c = line[i], n = line[i + 1]
      if (c === '\\' && !sq) { cur += c + (n || ''); i++; continue }
      if (c === "'" && !dq) sq = !sq
      else if (c === '"' && !sq) dq = !dq
      if (!sq && !dq) {
        if (c === '$' && n === '(') { depth++; cur += c + n; i++; continue }
        if (c === '(' && depth > 0) depth++
        if (c === ')' && depth > 0) depth--
        if (c === '[' && n === '[') br++
        if (c === ']' && n === ']' && br > 0) br--
        if (depth === 0 && br === 0) {
          if ((c === '&' && n === '&') || (c === '|' && n === '|')) { out.push({ cmd: cur.trim(), op: c + n }); cur = ''; i++; continue }
          if (c === ';') { out.push({ cmd: cur.trim(), op: ';' }); cur = ''; continue }
        }
      }
      cur += c
    }
    if (cur.trim()) out.push({ cmd: cur.trim(), op: null })
    return out.filter(x => x.cmd)
  }
  P.executeCompoundCommand = function (line) {
    const parts = this.tokenizeCompound(line)
    let out = [], errs = [], code = 0, exit = false, flow = null
    for (let i = 0; i < parts.length; i++) {
      if (i > 0) { const op = parts[i - 1].op; if ((op === '&&' && code !== 0) || (op === '||' && code === 0)) continue }
      let cmd = parts[i].cmd, neg = false
      if (/^!\s+/.test(cmd)) { neg = true; cmd = cmd.replace(/^!\s+/, '') }
      const r = this.executePipeline(cmd, '')
      if (r.stdout) out.push(r.stdout); if (r.stderr) errs.push(r.stderr)
      code = neg ? (r.exitCode === 0 ? 1 : 0) : r.exitCode; this.lastExitCode = code
      if (r.flow) { flow = r.flow; break }
      if (r.exit) { exit = true; break }
    }
    return { stdout: out.join('\n'), stderr: errs.join('\n'), exitCode: code, exit, flow }
  }
  P.splitPipes = function (line) {
    const segs = []; let cur = '', sq = false, dq = false, depth = 0, br = 0
    for (let i = 0; i < line.length; i++) {
      const c = line[i], n = line[i + 1]
      if (c === '\\' && !sq) { cur += c + (n || ''); i++; continue }
      if (c === "'" && !dq) sq = !sq; else if (c === '"' && !sq) dq = !dq
      if (!sq && !dq) { if (c === '$' && n === '(') { depth++; cur += c + n; i++; continue } if (c === '(' && depth) depth++; if (c === ')' && depth) depth--
        if (c === '[' && n === '[') br++; if (c === ']' && n === ']' && br) br--
        if (c === '|' && n !== '|' && line[i - 1] !== '|' && depth === 0 && br === 0) { segs.push(cur); cur = ''; continue } }
      cur += c
    }
    segs.push(cur); return segs
  }
  P.executePipeline = function (line, stdin = '') {
    const segs = this.splitPipes(line)
    let input = stdin, r = { stdout: '', stderr: '', exitCode: 0 }, errs = [], codes = []
    for (let k = 0; k < segs.length; k++) {
      this._toPipe = k < segs.length - 1; this._fromPipe = k > 0
      r = this.executeSingleCommandWithRedirection(segs[k].trim(), input)
      input = r.stdout === '' ? '' : r.stdout + '\n'; if (r.stderr) errs.push(r.stderr); codes.push(r.exitCode)
      if (r.exit && segs.length === 1) break
    }
    this._toPipe = false; this._fromPipe = false
    return { stdout: r.stdout, stderr: errs.join('\n'), exitCode: r.exitCode, exit: segs.length === 1 ? r.exit : false, flow: segs.length === 1 ? r.flow : null }
  }

  // ---------- expansion ----------
  P.expandParam = function (expr) {
    let m
    if ((m = expr.match(/^#(\w+|@)$/))) { const v = m[1] === '@' ? this.env['#'] : (this.env[m[1]] || ''); return m[1] === '@' ? (v || '0') : String(v.length) }
    if ((m = expr.match(/^(\w+|[@#?])(:?[-=+?])(.*)$/s))) { const name = m[1]; let v = this.getVar(name); const set = v !== undefined && (m[2].startsWith(':') ? v !== '' : true)
      const word = () => this.expandWord(m[3])
      if (m[2].endsWith('-')) return set ? v : word()
      if (m[2].endsWith('=')) { if (!set) { this.env[name] = word() } return this.env[name] }
      if (m[2].endsWith('+')) return set ? word() : ''
      if (m[2].endsWith('?')) { if (!set) throw new Error(`${name}: ${word() || 'parameter null or not set'}`); return v } }
    if ((m = expr.match(/^(\w+)(##|#|%%|%)(.*)$/s))) { const v = this.getVar(m[1]) || '', pat = this.expandWord(m[3])
      const re = pat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')
      if (m[2] === '#') return v.replace(new RegExp('^' + re.replace(/\.\*/g, '.*?')), ''); if (m[2] === '##') return v.replace(new RegExp('^' + re), '')
      if (m[2] === '%') { for (let i = v.length; i >= 0; i--) if (new RegExp('^' + re + '$').test(v.slice(i))) return v.slice(0, i); return v }
      if (m[2] === '%%') { for (let i = 0; i <= v.length; i++) if (new RegExp('^' + re + '$').test(v.slice(i))) return v.slice(0, i); return v } }
    if ((m = expr.match(/^(\w+)\/(\/?)([^/]*)\/?(.*)$/s))) { const v = this.getVar(m[1]) || ''; const re = new RegExp(m[3].replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*'), m[2] ? 'g' : ''); return v.replace(re, m[4]) }
    if ((m = expr.match(/^(\w+):(-?\d+)(?::(\d+))?$/))) { const v = this.getVar(m[1]) || ''; let s = +m[2]; if (s < 0) s = Math.max(0, v.length + s); return m[3] !== undefined ? v.substr(s, +m[3]) : v.slice(s) }
    const v = this.getVar(expr); return v === undefined ? '' : v
  }
  P.getVar = function (name) {
    if (name === '?') return String(this.lastExitCode)
    if (name === '#') return this.env['#'] !== undefined ? this.env['#'] : '0'
    if (name === '@' || name === '*') return this.env['@'] !== undefined ? this.env['@'] : ''
    if (name === '$') return '1024'
    if (name === 'RANDOM') return '4242'
    if (name === 'PWD') return this.cwd
    return this.env[name]
  }
  P.commandSubst = function (inner) {
    const savedTop = this._top; this._top = false
    let r; try { r = this.runNodes(this.parseScript(inner)) } catch (e) { r = { stdout: '', stderr: 'bash: ' + e.message, exitCode: 2 } }
    this._top = savedTop; this.lastExitCode = r.exitCode
    if (r.stderr) this._substErr = (this._substErr ? this._substErr + '\n' : '') + r.stderr
    return (r.stdout || '').replace(/\n+$/, '')
  }
  P.matchClose = function (s, i, open, close) { // s[i] is just after the opening; returns index of matching close
    let d = 1, sq = false, dq = false
    for (let j = i; j < s.length; j++) { const c = s[j]
      if (c === '\\') { j++; continue }
      if (c === "'" && !dq) sq = !sq; else if (c === '"' && !sq) dq = !dq
      if (sq || dq) continue
      if (s.startsWith(open, j)) { d++; j += open.length - 1; continue }
      if (s.startsWith(close, j)) { d--; if (d === 0) return j; j += close.length - 1 } }
    return -1
  }
  // returns [{text, quoted}] pieces of an expansion starting at s[i]=='$' (or backtick); null if literal $
  P.expandDollar = function (s, i) {
    const rest = s.slice(i)
    if (rest.startsWith('$((')) { const e = this.matchClose(s, i + 3, '((', '))'); if (e > 0) return { val: String(this.arith(s.slice(i + 3, e))), len: e + 2 - i } }
    if (rest.startsWith('$(')) { const e = this.matchClose(s, i + 2, '(', ')'); if (e > 0) return { val: this.commandSubst(s.slice(i + 2, e)), len: e + 1 - i, split: true } }
    if (rest.startsWith('`')) { const e = s.indexOf('`', i + 1); if (e > 0) return { val: this.commandSubst(s.slice(i + 1, e)), len: e + 1 - i, split: true } }
    if (rest.startsWith('${')) { const e = this.matchClose(s, i + 2, '{', '}'); if (e > 0) return { val: this.expandParam(s.slice(i + 2, e)), len: e + 1 - i, split: true } }
    const m = rest.match(/^\$([?#@*$!0-9]|[A-Za-z_]\w*)/)
    if (m) return { val: this.getVar(m[1]) === undefined ? '' : this.getVar(m[1]), len: m[0].length, split: true }
    return null
  }
  P.expandWord = function (s) { return this.parseArgs(s, { noSplit: true, noGlob: true }).join(' ') }
  P.parseArgs = function (s, opt = {}) {
    const out = []; let cur = '', sq = false, dq = false, has = false, globbable = false
    const flush = () => { if (has || cur) { if (globbable && !opt.noGlob && (/[*?]/.test(cur) || /\[[^\]]+\]/.test(cur)) && !/^\[\[?$|^\]\]?$/.test(cur)) { const g = this.glob(cur); if (g.length) out.push(...g); else out.push(cur) } else out.push(cur) } cur = ''; has = false; globbable = false }
    for (let i = 0; i < s.length; i++) {
      const c = s[i]
      if (c === "'" && !dq) { sq = !sq; has = true; continue }
      if (c === '"' && !sq) { dq = !dq; has = true; continue }
      if (c === '\\' && !sq && i + 1 < s.length) { const n = s[i + 1]; if (dq && !'$`"\\\n'.includes(n)) { cur += c; has = true; continue } cur += n; i++; has = true; continue }
      if ((c === '$' || c === '`') && !sq) {
        if (dq && (s.startsWith('$@', i) || s.startsWith('${@}', i)) && !opt.noSplit) { const L = s.startsWith('$@', i) ? 2 : 4; const ps = this.env['@'] ? this.env['@'].split(' ') : []
          i += L - 1; if (!ps.length) { continue } has = true; cur += ps[0]; for (let k = 1; k < ps.length; k++) { flush(); cur = ps[k]; has = true } continue }
        const x = this.expandDollar(s, i)
        if (x) { i += x.len - 1; has = true
          if (!dq && x.split && !opt.noSplit && /\s/.test(x.val)) { const parts = x.val.split(/\s+/); if (parts[0] === '') parts.shift(); if (parts[parts.length - 1] === '') parts.pop()
            if (!parts.length) continue
            if (/^\s/.test(x.val) && (cur || has)) { if (cur) flush() }
            cur += parts[0]; for (let k = 1; k < parts.length; k++) { flush(); cur = parts[k]; has = true }
            if (/\s$/.test(x.val)) flush()
          } else { cur += x.val; if (!dq && x.val === '' && !cur) has = false }
          continue }
      }
      if (/\s/.test(c) && !sq && !dq) { flush(); continue }
      if (!sq && !dq && /[*?[]/.test(c)) globbable = true
      if (c === '~' && !sq && !dq && cur === '' && (s[i + 1] === undefined || s[i + 1] === '/' || /\s/.test(s[i + 1]))) { cur += this.homeDir; has = true; continue }
      cur += c; has = true
    }
    flush()
    return out
  }
  P.glob = function (pattern) {
    const abs = pattern.startsWith('/'), base = abs ? '' : (this.cwd === '/' ? '' : this.cwd)
    const parts = pattern.split('/').filter((p, i) => p !== '' || i === 0)
    let cands = [abs ? '/' : this.cwd]
    for (const part of parts) {
      if (part === '') continue
      const next = []
      for (const c of cands) {
        if (!/[*?[]/.test(part)) { const p = (c === '/' ? '' : c) + '/' + part; if (this.fs[p]) next.push(p); continue }
        let re; try { re = new RegExp('^' + part.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$') } catch (e) { continue }
        const pre = c === '/' ? '/' : c + '/'
        for (const k of Object.keys(this.fs)) { if (!k.startsWith(pre) || k === c) continue; const name = k.slice(pre.length); if (name.includes('/')) continue; if (name.startsWith('.') && !part.startsWith('.')) continue; if (re.test(name)) next.push(k) }
      }
      cands = next
    }
    const res = cands.sort()
    return abs ? res : res.map(p => base && p.startsWith(base + '/') ? p.slice(base.length + 1) : p)
  }
  // integer arithmetic: + - * / % ** comparisons && || ! ternary, assignment = += -= *= /= ++ --
  P.arith = function (src) {
    const toks = String(src).match(/\d+|[A-Za-z_]\w*|\$\{?\w+\}?|\*\*|\+\+|--|[+\-*/%]=|==|!=|<=|>=|&&|\|\||[-+*/%()<>!=?:,]/g) || []
    let p = 0
    const peek = () => toks[p], next = () => toks[p++]
    const val = name => { const v = this.env[name.replace(/^\$\{?|\}$/g, '')]; return v === undefined || v === '' ? 0 : (parseInt(v, 10) || 0) }
    const assign = (name, v) => { this.env[name.replace(/^\$\{?|\}$/g, '')] = String(v); return v }
    const isName = t => t && /^[A-Za-z_$]/.test(t)
    const primary = () => {
      let t = next()
      if (t === '(') { const v = comma(); next(); return v }
      if (t === '!') return primary() ? 0 : 1
      if (t === '-') return -primary()
      if (t === '+') return primary()
      if (t === '++' || t === '--') { const n = next(); return assign(n, val(n) + (t === '++' ? 1 : -1)) }
      if (isName(t)) {
        if (peek() === '++' || peek() === '--') { const o = val(t); assign(t, o + (next() === '++' ? 1 : -1)); return o }
        if (['=', '+=', '-=', '*=', '/=', '%='].includes(peek())) { const op = next(); const r = ternary(); const o = val(t)
          return assign(t, op === '=' ? r : op === '+=' ? o + r : op === '-=' ? o - r : op === '*=' ? o * r : op === '/=' ? Math.trunc(o / r) : o % r) }
        return val(t)
      }
      return parseInt(t, 10) || 0
    }
    const pow = () => { let a = primary(); while (peek() === '**') { next(); a = Math.pow(a, primary()) } return a }
    const mul = () => { let a = pow(); while (['*', '/', '%'].includes(peek())) { const o = next(), b = pow(); a = o === '*' ? a * b : o === '/' ? Math.trunc(a / b) : a % b } return a }
    const add = () => { let a = mul(); while (['+', '-'].includes(peek())) { const o = next(), b = mul(); a = o === '+' ? a + b : a - b } return a }
    const cmp = () => { let a = add(); while (['<', '>', '<=', '>='].includes(peek())) { const o = next(), b = add(); a = +(o === '<' ? a < b : o === '>' ? a > b : o === '<=' ? a <= b : a >= b) } return a }
    const eq = () => { let a = cmp(); while (['==', '!='].includes(peek())) { const o = next(), b = cmp(); a = +(o === '==' ? a === b : a !== b) } return a }
    const and = () => { let a = eq(); while (peek() === '&&') { next(); const b = eq(); a = +(a && b) } return a }
    const or = () => { let a = and(); while (peek() === '||') { next(); const b = and(); a = +(a || b) } return a }
    const ternary = () => { const c = or(); if (peek() === '?') { next(); const a = ternary(); next(); const b = ternary(); return c ? a : b } return c }
    const comma = () => { let v = ternary(); while (peek() === ',') { next(); v = ternary() } return v }
    try { return toks.length ? comma() : 0 } catch (e) { return 0 }
  }

  // ---------- test / [ / [[ ----------
  P.evalTest = function (a, dbl) {
    const fileOf = f => this.fs[this.resolvePath(f)]
    const num = x => parseInt(x, 10)
    const isInt = x => /^-?\d+$/.test(String(x).trim())
    const unary = (op, x) => { const n = fileOf(x)
      switch (op) { case '-f': return !!n && n.type === 'file'; case '-d': return !!n && n.type === 'dir'; case '-e': case '-a': return !!n
        case '-s': return !!n && n.type === 'file' && (n.content || '').length > 0; case '-r': return !!n && (+String(n.permissions)[0] & 4) > 0
        case '-w': return !!n && (+String(n.permissions)[0] & 2) > 0; case '-x': return !!n && (+String(n.permissions)[0] & 1) > 0
        case '-z': return x === ''; case '-n': return x !== ''; case '-L': case '-h': return false }
      return null }
    const prim = (t) => {
      if (t.length === 0) return false
      if (t[0] === '!') return !prim(t.slice(1))
      if (t[0] === '(' && t[t.length - 1] === ')') return expr(t.slice(1, -1))
      if (t.length === 1) return t[0] !== ''
      if (t.length === 2) { const u = unary(t[0], t[1]); if (u === null) throw new Error(`${t[0]}: unary operator expected`); return u }
      if (t.length === 3) { const [x, op, y] = t
        switch (op) { case '=': case '==': return dbl ? globToRe(y).test(x) || x === y : x === y; case '!=': return dbl ? !(globToRe(y).test(x) || x === y) : x !== y
          case '=~': try { return new RegExp(y).test(x) } catch (e) { return false }
          case '<': return x < y; case '>': return x > y
          case '-eq': case '-ne': case '-lt': case '-le': case '-gt': case '-ge':
            if (!isInt(x) || !isInt(y)) throw new Error(`${isInt(x) ? y : x}: integer expression expected`)
            return { '-eq': num(x) === num(y), '-ne': num(x) !== num(y), '-lt': num(x) < num(y), '-le': num(x) <= num(y), '-gt': num(x) > num(y), '-ge': num(x) >= num(y) }[op]
          case '-nt': case '-ot': return false } }
      return t.join(' ') !== ''
    }
    const expr = t => { const o = dbl ? '||' : '-o', an = dbl ? '&&' : '-a'
      for (let i = 0; i < t.length; i++) if (t[i] === o) return expr(t.slice(0, i)) || expr(t.slice(i + 1))
      for (let i = 0; i < t.length; i++) if (t[i] === an && i > 0 && i < t.length - 1) return expr(t.slice(0, i)) && expr(t.slice(i + 1))
      return prim(t) }
    return expr(a)
  }

  // ---------- printf ----------
  const fmtPrintf = (fmt, args) => {
    const esc = s => s.replace(/\\(n|t|r|\\|e|a|0[0-7]{0,3}|")/g, (m, c) => c === 'n' ? '\n' : c === 't' ? '\t' : c === 'r' ? '\r' : c === '\\' ? '\\' : c === 'e' ? '\x1b' : c === '"' ? '"' : c === 'a' ? '' : String.fromCharCode(parseInt(c, 8) || 0))
    let out = '', ai = 0, guard = 0
    do {
      out += esc(fmt).replace(/%([-+ 0#]*)(\d+)?(?:\.(\d+))?([sdifxXoc%b])/g, (m, fl, w, pr, cv) => {
        if (cv === '%') return '%'
        let a = args[ai++]; if (a === undefined) a = cv === 's' || cv === 'b' || cv === 'c' ? '' : '0'
        let s
        if (cv === 's') s = pr !== undefined ? a.slice(0, +pr) : a
        else if (cv === 'b') s = esc(a)
        else if (cv === 'c') s = a.charAt(0)
        else if (cv === 'd' || cv === 'i') { const n = parseInt(a, 10) || 0; s = String(Math.abs(n)); if (pr) s = s.padStart(+pr, '0'); if (n < 0) s = '-' + s; else if (fl.includes('+')) s = '+' + s }
        else if (cv === 'f') { const n = parseFloat(a) || 0; s = n.toFixed(pr !== undefined ? +pr : 6) }
        else if (cv === 'x' || cv === 'X') { s = (parseInt(a, 10) || 0).toString(16); if (cv === 'X') s = s.toUpperCase() }
        else if (cv === 'o') s = (parseInt(a, 10) || 0).toString(8)
        if (w) s = fl.includes('-') ? s.padEnd(+w) : (fl.includes('0') && cv !== 's' ? s.padStart(+w, '0') : s.padStart(+w))
        return s })
    } while (ai < args.length && ai > 0 && guard++ < 1000 && /%[-+ 0#]*\d*(?:\.\d+)?[sdifxXocb]/.test(fmt))
    return out
  }

  // ---------- redirections (fixes 2>&1 target bug, adds <, <<<, here-docs, >&2) ----------
  P.executeSingleCommandWithRedirection = function (cmdLine, stdin = '') {
    let line = cmdLine; const redirs = []; let cleaned = '', sq = false, dq = false, depth = 0
    for (let i = 0; i < line.length; i++) {
      const c = line[i], n = line[i + 1]
      if (c === '\\' && !sq) { cleaned += c + (n || ''); i++; continue }
      if (c === "'" && !dq) sq = !sq; else if (c === '"' && !sq) dq = !dq
      if (!sq && !dq) {
        if (c === '$' && n === '(') depth++; else if (c === ')' && depth) depth--
        if (depth === 0) {
          const m = line.slice(i).match(/^(?:(\d)?(>>|>&|>)|(&>>|&>)|(<<<)|(<<)|(<))/)
          const atWord = i === 0 || /[\s]/.test(line[i - 1]) || /\d/.test(c)
          if (m && (atWord || c === '>' || c === '<') && !(c === '>' && line[i - 1] === '=') && !/[\w=]/.test(c === '<' || c === '>' ? '' : (line[i - 1] || ''))) {
            if (/\d/.test(c) && !(i === 0 || /\s/.test(line[i - 1]))) { cleaned += c; continue }
            let j = i + m[0].length; while (line[j] === ' ') j++
            let tgt = ''; if (m[2] === '>&') { const mm = line.slice(j).match(/^(\d|-)/); tgt = mm ? mm[1] : ''; j += tgt.length }
            else { let q = null; while (j < line.length) { const cc = line[j]; if (q) { if (cc === q) q = null; tgt += cc; j++; continue } if (cc === '"' || cc === "'") { q = cc; tgt += cc; j++; continue } if (/\s/.test(cc) || cc === '|' || cc === '>' || cc === '<' || cc === ';' || cc === '&') break; tgt += cc; j++ } }
            const fd = m[1] !== undefined ? +m[1] : null
            redirs.push({ op: m[2] || m[3] || m[4] || m[5] || m[6], fd, target: tgt })
            i = j - 1; cleaned += ' '; continue
          }
        }
      }
      cleaned += c
    }
    // stdin redirections
    let input = stdin
    for (const d of redirs) {
      if (d.op === '<') { const f = this.getFile(this.resolvePath(this.parseArgs(d.target)[0] || '')); if (!f) return err(`bash: ${this.parseArgs(d.target)[0]}: No such file or directory`, 1); input = f.content }
      else if (d.op === '<<<') input = this.expandWord(d.target) + '\n'
      else if (d.op === '<<') { const h = this._hd && this._hd[d.target]; input = h ? (h.quoted ? h.text : this.expandHeredoc(h.text)) : '' }
    }
    // fd model, left to right
    let fd1 = { kind: 'tty' }, fd2 = { kind: 'tty' }
    for (const d of redirs) {
      if (d.op === '<' || d.op === '<<' || d.op === '<<<') continue
      const t = d.target ? this.parseArgs(d.target)[0] : ''
      if (d.op === '>&') { if (d.fd === 2 && d.target === '1') fd2 = fd1; else if ((d.fd === 1 || d.fd === null) && d.target === '2') fd1 = fd2; continue }
      if (d.op === '&>' || d.op === '&>>') { fd1 = { kind: 'file', target: t, append: d.op === '&>>' }; fd2 = fd1; continue }
      const f = { kind: 'file', target: t, append: d.op === '>>' }
      if (d.fd === 2) fd2 = f; else fd1 = f
    }
    this._substErr = ''
    const args = this.parseArgs(cleaned.trim())
    const substErr = this._substErr; this._substErr = ''
    let r
    if (args.length === 0) r = ok()
    else if (args.every(a => /^[A-Za-z_]\w*(\+?)=/.test(a)) && /^[A-Za-z_]\w*\+?=/.test(cleaned.trim())) {
      for (const a of args) { const m = a.match(/^([A-Za-z_]\w*)(\+?)=(.*)$/s); this.env[m[1]] = m[2] ? (this.env[m[1]] || '') + m[3] : m[3] }
      r = { stdout: '', stderr: '', exitCode: this.lastExitCode && substErr !== undefined && /\$\(/.test(cleaned) ? this.lastExitCode : 0 }
    } else {
      this._stdoutToTTY = fd1.kind === 'tty' && !this._toPipe
      r = this.dispatchCommand(args, input)
    }
    let stdout = (r.stdout || '').replace(/\n$/, ''), stderr = [substErr, r.stderr].filter(Boolean).join('\n')
    const write = (target, text, append) => {
      if (!target || target === '/dev/null') return true
      const p = this.resolvePath(target), node = this.fs[p]
      if (node && node.type === 'dir') return `bash: ${target}: Is a directory`
      const parent = p.replace(/\/[^/]+$/, '') || '/'
      if (!this.fs[parent]) return `bash: ${target}: No such file or directory`
      const t = text === '' ? '' : text.replace(/\n?$/, '\n')
      if (append && node) node.content += t
      else this.fs[p] = { type: 'file', permissions: node ? node.permissions : '644', content: t }
      return true
    }
    let outT = '', errT = ''
    const same = fd1.kind === 'file' && fd1 === fd2
    if (fd1.kind === 'file') { const w = write(fd1.target, same ? [stdout, stderr].filter(Boolean).join('\n') : stdout, fd1.append); if (w !== true) return { stdout: '', stderr: w, exitCode: 1 } }
    else if (fd1 === fd2 && fd1.kind === 'tty') outT = stdout
    else outT = stdout
    if (fd2.kind === 'file' && !same) write(fd2.target, stderr, fd2.append)
    else if (fd2.kind === 'tty') errT = stderr
    if (fd1.kind === 'tty' && fd2 !== fd1 && fd2.kind === 'tty') { /* both to tty */ }
    if (fd1.kind === 'tty' && redirs.some(d => d.op === '>&' && (d.fd === 1 || d.fd === null) && d.target === '2')) { errT = [errT, outT].filter(Boolean).join('\n'); outT = '' }
    return { stdout: outT, stderr: errT, exitCode: r.exitCode, exit: r.exit, flow: r.flow }
  }
  P.expandHeredoc = function (text) {
    return text.split('\n').map(l => { let o = ''; for (let i = 0; i < l.length; i++) { const c = l[i]
      if (c === '\\' && /[$`\\]/.test(l[i + 1] || '')) { o += l[++i]; continue }
      if (c === '$' || c === '`') { const x = this.expandDollar(l, i); if (x) { o += x.val; i += x.len - 1; continue } }
      o += c } return o }).join('\n')
  }

  // ---------- process model (consistent ps / pgrep / kill / ss / lsof / curl) ----------
  const PS_HEAD = 'USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND'
  const psRow = p => `${p.user.padEnd(9)}${String(p.pid).padStart(7)}  ${p.cpu}  ${p.mem} ${String(p.vsz).padStart(6)} ${String(p.rss).padStart(5)} ${p.tty.padEnd(8)} ${p.stat.padEnd(4)} ${p.start}   ${p.time} ${p.cmd}`
  P.procs = function () {
    if (!this._pt) this._pt = [
      { pid: 1, user: 'root', cpu: '0.0', mem: '0.1', vsz: 168924, rss: 11488, tty: '?', stat: 'Ss', start: '09:00', time: '0:02', cmd: '/sbin/init' },
      { pid: 542, user: 'qa-tester', cpu: '0.1', mem: '0.5', vsz: 892300, rss: 45210, tty: '?', stat: 'Ssl', start: '09:15', time: '0:05', cmd: 'python3 -m app.server --port 8080', port: 8080 },
      { pid: 1024, user: 'qa-tester', cpu: '0.0', mem: '0.2', vsz: 18450, rss: 4120, tty: 'pts/0', stat: 'Ss', start: '10:00', time: '0:00', cmd: '/bin/bash' }]
    return this._pt
  }
  P.killPid = function (pid, sig) { const pt = this.procs(); const i = pt.findIndex(p => p.pid === pid); if (i < 0) return false
    const p = pt[i]; if (p.pid === 1 && this.user !== 'root') return 'perm'
    if (p.ignoresTerm && (sig === 15 || sig === 'TERM')) return true
    pt.splice(i, 1); return true }
  P.portOwner = function (port) { return this.procs().find(p => p.port === port) }

  // ---------- awk (subset: BEGIN/END, patterns, print/printf, vars, arrays, for-in, if, +=, ++, NR NF FS OFS, $N, ~, functions) ----------
  const runAwk = (prog, text, FS, vars) => {
    const src = prog; let i = 0
    const ws = () => { while (i < src.length && /[ \t\n;]/.test(src[i])) i++ }
    const toks = []
    { let j = 0; const s = src
      while (j < s.length) { const c = s[j]
        if (/\s/.test(c)) { if (c === '\n') toks.push({ t: ';' }); j++; continue }
        if (c === '#') { while (j < s.length && s[j] !== '\n') j++; continue }
        if (c === '"') { let v = ''; j++; while (j < s.length && s[j] !== '"') { if (s[j] === '\\') { const n = s[++j]; v += n === 'n' ? '\n' : n === 't' ? '\t' : n } else v += s[j]; j++ } j++; toks.push({ t: 'str', v }); continue }
        if (c === '/' && (!toks.length || ['(', ',', '{', ';', '!', '~', '!~', '&&', '||', '}'].includes(toks[toks.length - 1].t) || toks[toks.length - 1].t === 'op' && ['~', '!~', '&&', '||', '!'].includes(toks[toks.length - 1].v))) { let v = ''; j++; while (j < s.length && s[j] !== '/') { if (s[j] === '\\') { v += s[j] + s[j + 1]; j += 2; continue } v += s[j++] } j++; toks.push({ t: 're', v }); continue }
        let m = s.slice(j).match(/^(\d+(?:\.\d+)?)/); if (m) { toks.push({ t: 'num', v: +m[1] }); j += m[1].length; continue }
        m = s.slice(j).match(/^([A-Za-z_]\w*)/); if (m) { toks.push({ t: 'id', v: m[1] }); j += m[1].length; continue }
        m = s.slice(j).match(/^(\+\+|--|\+=|-=|\*=|\/=|%=|==|!=|<=|>=|&&|\|\||!~|[-+*/%<>=!~$(){},;\[\]?:])/)
        if (m) { const v = m[1]; toks.push(['(', ')', '{', '}', ',', ';', '[', ']'].includes(v) ? { t: v } : { t: 'op', v }); j += v.length; continue }
        j++ } }
    let p = 0
    const pk = (o = 0) => toks[p + o] || { t: 'eof' }, nx = () => toks[p++] || { t: 'eof' }
    const isT = (t, v) => pk().t === t && (v === undefined || pk().v === v)
    const expect = t => { const x = nx(); if (x.t !== t) throw new Error('awk: syntax error') ; return x }
    const skipSemi = () => { while (isT(';')) nx() }
    // AST builders
    const parseExpr = () => ternary()
    const ternary = () => { const c = orE(); if (isT('op', '?')) { nx(); const a = ternary(); nx(); const b = ternary(); return { k: 'tern', c, a, b } } return c }
    const orE = () => { let a = andE(); while (isT('op', '||')) { nx(); a = { k: 'or', a, b: andE() } } return a }
    const andE = () => { let a = matchE(); while (isT('op', '&&')) { nx(); a = { k: 'and', a, b: matchE() } } return a }
    const matchE = () => { let a = cmpE(); while (isT('op', '~') || isT('op', '!~')) { const o = nx().v; a = { k: 'match', neg: o === '!~', a, b: cmpE() } } return a }
    const cmpE = () => { let a = catE(); while (pk().t === 'op' && ['<', '>', '<=', '>=', '==', '!='].includes(pk().v)) { const o = nx().v; a = { k: 'cmp', o, a, b: catE() } } return a }
    const startsPrimary = () => { const t = pk(); return ['num', 'str', 'id', 're', '('].includes(t.t) || (t.t === 'op' && ['$', '!', '-', '++', '--'].includes(t.v)) }
    const catE = () => { let a = addE(); while (startsPrimary() && !(pk().t === 'op' && pk().v === '-')) { a = { k: 'cat', a, b: addE() } } return a }
    const addE = () => { let a = mulE(); while (pk().t === 'op' && ['+', '-'].includes(pk().v)) { const o = nx().v; a = { k: 'bin', o, a, b: mulE() } } return a }
    const mulE = () => { let a = unE(); while (pk().t === 'op' && ['*', '/', '%'].includes(pk().v)) { const o = nx().v; a = { k: 'bin', o, a, b: unE() } } return a }
    const unE = () => { if (isT('op', '!')) { nx(); return { k: 'not', a: unE() } } if (isT('op', '-')) { nx(); return { k: 'neg', a: unE() } } return postE() }
    const postE = () => { const a = prim(); if (isT('op', '++') || isT('op', '--')) { const o = nx().v; return { k: 'post', o, a } }
      if (pk().t === 'op' && ['=', '+=', '-=', '*=', '/=', '%='].includes(pk().v) && (a.k === 'var' || a.k === 'idx' || a.k === 'fld')) { const o = nx().v; return { k: 'asg', o, a, b: ternary() } } return a }
    const prim = () => { const t = nx()
      if (t.t === 'num') return { k: 'num', v: t.v }; if (t.t === 'str') return { k: 'str', v: t.v }; if (t.t === 're') return { k: 're', v: t.v }
      if (t.t === '(') { const e = parseExpr(); expect(')'); return e }
      if (t.t === 'op' && t.v === '$') return { k: 'fld', a: prim() }
      if (t.t === 'op' && (t.v === '++' || t.v === '--')) return { k: 'pre', o: t.v, a: prim() }
      if (t.t === 'id') {
        if (isT('(') && ['length', 'toupper', 'tolower', 'substr', 'int', 'index', 'split', 'sprintf', 'gsub', 'sub'].includes(t.v)) { nx(); const args = []; while (!isT(')')) { args.push(parseExpr()); if (isT(',')) nx() } nx(); return { k: 'call', f: t.v, args } }
        if (t.v === 'length') return { k: 'call', f: 'length', args: [] }
        if (isT('[')) { nx(); const ks = [parseExpr()]; while (isT(',')) { nx(); ks.push(parseExpr()) } expect(']'); return { k: 'idx', n: t.v, ks } }
        return { k: 'var', n: t.v } }
      throw new Error('awk: syntax error') }
    const parseStmt = () => { skipSemi()
      if (isT('{')) { nx(); const b = []; skipSemi(); while (!isT('}') && !isT('eof')) { b.push(parseStmt()); skipSemi() } nx(); return { k: 'blk', b } }
      if (isT('id', 'print') || isT('id', 'printf')) { const f = nx().v; const args = []; let par = false
        if (isT('(') ) { /* print(…) */ }
        while (!isT(';') && !isT('}') && !isT('eof') && !(isT('op', '>') ) ) { args.push(ternary()); if (isT(',')) nx(); else break }
        let red = null; if (isT('op', '>')) { nx(); red = parseExpr() }
        return { k: f, args, red } }
      if (isT('id', 'if')) { nx(); expect('('); const c = parseExpr(); expect(')'); const a = parseStmt(); skipSemi(); let b = null; if (isT('id', 'else')) { nx(); b = parseStmt() } return { k: 'if', c, a, b } }
      if (isT('id', 'for')) { nx(); expect('('); if (pk(1).t === 'id' && pk(1).v === 'in') { const v = nx().v; nx(); const arr = nx().v; expect(')'); return { k: 'forin', v, arr, s: parseStmt() } }
        const init = isT(';') ? null : parseExpr(); expect(';'); const c = isT(';') ? null : parseExpr(); expect(';'); const st = isT(')') ? null : parseExpr(); expect(')'); return { k: 'for', init, c, st, s: parseStmt() } }
      if (isT('id', 'while')) { nx(); expect('('); const c = parseExpr(); expect(')'); return { k: 'while', c, s: parseStmt() } }
      if (isT('id', 'next')) { nx(); return { k: 'next' } }
      if (isT('id', 'exit')) { nx(); return { k: 'exit' } }
      if (isT('id', 'delete')) { nx(); const e = prim(); return { k: 'del', e } }
      return { k: 'expr', e: parseExpr() } }
    const rules = []
    while (!isT('eof')) { skipSemi(); if (isT('eof')) break
      let pat = null, kind = 'main'
      if (isT('id', 'BEGIN')) { nx(); kind = 'begin' } else if (isT('id', 'END')) { nx(); kind = 'end' } else if (!isT('{')) pat = parseExpr()
      let act = null; if (isT('{')) act = parseStmt()
      rules.push({ kind, pat, act }) }
    // runtime
    const V = Object.assign({ FS, OFS: ' ', NR: 0, NF: 0 }, vars), A = {}
    let F = [], out = [], line = '', nextFlag = false, exitFlag = false
    const num = v => typeof v === 'number' ? v : (parseFloat(v) || 0)
    const str = v => typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(+v.toFixed(6))) : (v === undefined ? '' : String(v))
    const looksNum = v => typeof v === 'number' || (/^\s*[-+]?\d+(\.\d+)?\s*$/.test(v))
    const setLine = l => { line = l; F = V.FS === ' ' ? l.trim().split(/\s+/).filter(x => x !== '') : l.split(V.FS.length === 1 ? V.FS : new RegExp(V.FS)); V.NF = F.length }
    const getF = n => n === 0 ? line : (F[n - 1] === undefined ? '' : F[n - 1])
    const setF = (n, v) => { if (n === 0) setLine(str(v)); else { while (F.length < n) F.push(''); F[n - 1] = str(v); V.NF = F.length; line = F.join(V.OFS) } }
    const key = ks => ks.map(k => str(ev(k))).join('\x1c')
    const lv = (n, val) => { if (n.k === 'var') V[n.n] = val; else if (n.k === 'idx') { A[n.n] = A[n.n] || {}; A[n.n][key(n.ks)] = val } else if (n.k === 'fld') setF(num(ev(n.a)), val); return val }
    const ev = n => { switch (n.k) {
      case 'num': return n.v; case 'str': return n.v; case 're': return new RegExp(n.v).test(line) ? 1 : 0
      case 'var': return V[n.n] === undefined ? '' : V[n.n]
      case 'idx': { const a = A[n.n] || {}; const k = key(n.ks); return a[k] === undefined ? '' : a[k] }
      case 'fld': return getF(num(ev(n.a)))
      case 'cat': return str(ev(n.a)) + str(ev(n.b))
      case 'bin': { const a = num(ev(n.a)), b = num(ev(n.b)); return n.o === '+' ? a + b : n.o === '-' ? a - b : n.o === '*' ? a * b : n.o === '/' ? a / b : a % b }
      case 'neg': return -num(ev(n.a)); case 'not': return truth(ev(n.a)) ? 0 : 1
      case 'cmp': { const a = ev(n.a), b = ev(n.b); const both = looksNum(a) && looksNum(b); const x = both ? num(a) : str(a), y = both ? num(b) : str(b)
        return +({ '<': x < y, '>': x > y, '<=': x <= y, '>=': x >= y, '==': x === y, '!=': x !== y }[n.o]) }
      case 'match': { const re = n.b.k === 're' ? new RegExp(n.b.v) : new RegExp(str(ev(n.b))); const r = re.test(str(ev(n.a))); return +(n.neg ? !r : r) }
      case 'and': return +(truth(ev(n.a)) && truth(ev(n.b))); case 'or': return +(truth(ev(n.a)) || truth(ev(n.b)))
      case 'tern': return truth(ev(n.c)) ? ev(n.a) : ev(n.b)
      case 'asg': { const b = ev(n.b); if (n.o === '=') return lv(n.a, b); const a = num(ev(n.a)), v = num(b); return lv(n.a, n.o === '+=' ? a + v : n.o === '-=' ? a - v : n.o === '*=' ? a * v : n.o === '/=' ? a / v : a % v) }
      case 'post': { const o = num(ev(n.a)); lv(n.a, n.o === '++' ? o + 1 : o - 1); return o }
      case 'pre': { const o = num(ev(n.a)); return lv(n.a, n.o === '++' ? o + 1 : o - 1) }
      case 'call': { const a = n.args.map(x => x); const s0 = () => str(ev(a[0]))
        switch (n.f) { case 'length': return a.length ? s0().length : line.length; case 'toupper': return s0().toUpperCase(); case 'tolower': return s0().toLowerCase()
          case 'substr': { const s = s0(), st = num(ev(a[1])); return a[2] ? s.substr(Math.max(0, st - 1), num(ev(a[2]))) : s.slice(Math.max(0, st - 1)) }
          case 'int': return Math.trunc(num(ev(a[0]))); case 'index': return s0().indexOf(str(ev(a[1]))) + 1
          case 'split': { const parts = s0().split(a[2] ? str(ev(a[2])) : /\s+/); A[a[1].n] = {}; parts.forEach((x, i) => { A[a[1].n][String(i + 1)] = x }); return parts.length }
          case 'sprintf': return fmtPrintf(str(ev(a[0])), a.slice(1).map(x => str(ev(x))))
          case 'gsub': case 'sub': { const re = a[0].k === 're' ? new RegExp(a[0].v, n.f === 'gsub' ? 'g' : '') : new RegExp(str(ev(a[0])), n.f === 'gsub' ? 'g' : ''); const target = a[2] || { k: 'fld', a: { k: 'num', v: 0 } }; const s = str(ev(target)); let c = 0; const r = s.replace(re, () => { c++; return str(ev(a[1])) }); lv(target, r); return c } }
        return '' } }
      return '' }
    const truth = v => typeof v === 'number' ? v !== 0 : v !== '' && !(looksNum(v) && num(v) === 0)
    const exec = s => { if (!s || nextFlag || exitFlag) return
      switch (s.k) { case 'blk': for (const x of s.b) { exec(x); if (nextFlag || exitFlag) return } return
        case 'print': { const t = s.args.length ? s.args.map(a => str(ev(a))).join(V.OFS) : line; if (s.red) { /* ignore file output */ } out.push(t); return }
        case 'printf': { const vals = s.args.map(a => str(ev(a))); const t = fmtPrintf(vals[0] || '', vals.slice(1)); out.push({ raw: t }); return }
        case 'if': if (truth(ev(s.c))) exec(s.a); else if (s.b) exec(s.b); return
        case 'forin': { const a = A[s.arr] || {}; for (const k of Object.keys(a)) { V[s.v] = k; exec(s.s); if (nextFlag || exitFlag) return } return }
        case 'for': { if (s.init) ev(s.init); let g = 0; while (g++ < 100000 && (!s.c || truth(ev(s.c)))) { exec(s.s); if (nextFlag || exitFlag) return; if (s.st) ev(s.st) } return }
        case 'while': { let g = 0; while (g++ < 100000 && truth(ev(s.c))) { exec(s.s); if (nextFlag || exitFlag) return } return }
        case 'next': nextFlag = true; return; case 'exit': exitFlag = true; return
        case 'del': { if (s.e.k === 'idx') { const a = A[s.e.n] || {}; delete a[key(s.e.ks)] } else if (s.e.k === 'var') A[s.e.n] = {}; return }
        case 'expr': ev(s.e); return } }
    for (const r of rules) if (r.kind === 'begin') exec(r.act)
    const ls = text ? text.replace(/\n$/, '').split('\n') : []
    if (!exitFlag && rules.some(r => r.kind === 'main')) for (const l of ls) { V.NR++; setLine(l); nextFlag = false
      for (const r of rules) { if (r.kind !== 'main') continue; if (r.pat && !truth(ev(r.pat))) continue; if (r.act) exec(r.act); else out.push(line); if (nextFlag || exitFlag) break }
      if (exitFlag) break }
    else V.NR = ls.length
    exitFlag = false
    for (const r of rules) if (r.kind === 'end') exec(r.act)
    // join: print lines end with \n, printf raw
    let s = ''; for (const o of out) s += typeof o === 'string' ? o + '\n' : o.raw
    return s.replace(/\n$/, '')
  }

  // ---------- grep (BRE/ERE/fixed, -A/-B/-C, -m, -e, -h/-H, -L, -x) ----------
  const breToJs = p => { let o = ''; for (let i = 0; i < p.length; i++) { const c = p[i]
      if (c === '\\' && i + 1 < p.length) { const n = p[++i]; o += '+?|(){}'.includes(n) ? n : '\\' + n; continue }
      o += '+?|(){}'.includes(c) ? '\\' + c : c } return o }

  // ---------- dispatch wrapper ----------
  P.dispatchCommand = function (argv, stdin = '') {
    // prefix assignments: VAR=val cmd …
    let pre = 0; while (pre < argv.length - 1 && /^[A-Za-z_]\w*=/.test(argv[pre])) pre++
    if (pre > 0) { const saved = {}; for (let k = 0; k < pre; k++) { const [n, ...v] = argv[k].split('='); saved[n] = this.env[n]; this.env[n] = v.join('=') }
      const r = this.dispatchCommand(argv.slice(pre), stdin); for (const [n, v] of Object.entries(saved)) { if (v === undefined) delete this.env[n]; else this.env[n] = v } return r }
    let cmd = argv[0], args = argv.slice(1)
    if (args[args.length - 1] === '&') { args = args.slice(0, -1); return this.background([cmd, ...args]) }
    if (this._funcs && this._funcs[cmd]) return this.callFunction(cmd, args, stdin)
    if ((cmd === 'bash' || cmd === 'sh') && args[0] && !args[0].startsWith('-')) this._scriptName = args[0]
    else if (/^(\.{0,2}\/|~\/)/.test(cmd)) this._scriptName = cmd
    const fileArgs = (files, who) => { if (!files.length) return { text: stdin, list: [{ name: '', text: stdin }] }
      const list = []; for (const f of files) { if (f === '-') { list.push({ name: '-', text: stdin }); continue } const p = this.resolvePath(f), n = this.fs[p]
        if (!n) return { error: err(`${who}: ${f}: No such file or directory`, who === 'grep' ? 2 : 1) }
        if (n.type === 'dir') return { error: err(`${who}: ${f}: Is a directory`, 1) }
        list.push({ name: f, text: n.content || '' }) }
      return { text: list.map(x => x.text).join(''), list } }
    switch (cmd) {
      case ':': return ok()
      case 'echo': { let nl = true, e = false, i = 0
        while (i < args.length && /^-[neE]+$/.test(args[i])) { if (args[i].includes('n')) nl = false; if (args[i].includes('e')) e = true; if (args[i].includes('E')) e = false; i++ }
        let s = args.slice(i).join(' '); if (e) s = s.replace(/\\(n|t|\\|e|r)/g, (m, c) => c === 'n' ? '\n' : c === 't' ? '\t' : c === '\\' ? '\\' : c === 'r' ? '' : '\x1b')
        return ok(nl ? s : s) }
      case 'printf': { if (!args.length) return err('printf: usage: printf format [arguments]', 2); let o = fmtPrintf(args[0], args.slice(1)); return ok(o.replace(/\n$/, '')) }
      case 'test': case '[': case '[[': {
        let a = args.slice(); if (cmd === '[') { if (a[a.length - 1] !== ']') return err("bash: [: missing `]'", 2); a.pop() } if (cmd === '[[') { if (a[a.length - 1] !== ']]') return err("bash: syntax error in conditional expression", 2); a.pop() }
        try { return { stdout: '', stderr: '', exitCode: this.evalTest(a, cmd === '[[') ? 0 : 1 } } catch (e) { return err(`bash: ${cmd}: ${e.message}`, 2) } }
      case 'read': { let raw = false, prompt = '', i = 0; const names = []
        for (; i < args.length; i++) { if (args[i] === '-r') raw = true; else if (args[i] === '-p') prompt = args[++i]; else if (args[i] === '-s' || args[i] === '-e') {} else names.push(args[i]) }
        let lineIn
        if (this._fromPipe || (stdin && !this._readQ)) { this._pipeQ = this._pipeQ && this._pipeSrc === stdin ? this._pipeQ : linesOf(stdin); this._pipeSrc = stdin; lineIn = this._pipeQ.length ? this._pipeQ.shift() : undefined }
        else if (stdin) { lineIn = linesOf(stdin)[0] }
        else if (this._readQ) lineIn = this._readQ.length ? this._readQ.shift() : undefined
        if (lineIn === undefined) { for (const n of (names.length ? names : ['REPLY'])) this.env[n] = ''; return { stdout: '', stderr: '', exitCode: 1 } }
        if (!raw) lineIn = lineIn.replace(/\\(.)/g, '$1')
        const ifs = this.env.IFS !== undefined ? this.env.IFS : ' \t\n'
        const nm = names.length ? names : ['REPLY']
        if (nm.length === 1) { this.env[nm[0]] = ifs === '' ? lineIn : lineIn.replace(new RegExp('^[' + ifs.replace(/[\]\\^-]/g, '\\$&').replace(/\S/g, '') + ']+|[' + ifs.replace(/[\]\\^-]/g, '\\$&').replace(/\S/g, '') + ']+$', 'g'), '') ; if (/^\s*$/.test(ifs.replace(/\S/g, '')) && ifs.replace(/\s/g, '') === '') this.env[nm[0]] = lineIn.trim(); else if (ifs.trim() !== '' ) this.env[nm[0]] = lineIn; return ok() }
        const parts = ifs.trim() === '' ? lineIn.trim().split(/\s+/) : lineIn.split(new RegExp('[' + ifs.replace(/[\]\\^-]/g, '\\$&') + ']'))
        nm.forEach((n, k) => { this.env[n] = k === nm.length - 1 ? parts.slice(k).join(ifs.trim() === '' ? ' ' : ifs[0]) : (parts[k] || '') })
        return ok() }
      case 'local': case 'declare': case 'typeset': case 'readonly': { for (const a of args) { if (a.startsWith('-')) continue; const [n, ...v] = a.split('='); if (this._locals && !(n in this._locals)) this._locals[n] = this.env[n]; if (v.length) this.env[n] = v.join('='); else if (this.env[n] === undefined) this.env[n] = '' } return ok() }
      case 'export': { for (const a of args) { if (a.startsWith('-')) continue; const [n, ...v] = a.split('='); if (v.length) this.env[n] = v.join('='); else if (this.env[n] === undefined) this.env[n] = '' } return ok() }
      case 'unset': { for (const a of args) { if (a.startsWith('-')) continue; delete this.env[a]; if (this._funcs) delete this._funcs[a] } return ok() }
      case 'return': { this._retCode = args[0] !== undefined ? (parseInt(args[0], 10) & 255) : this.lastExitCode; return { stdout: '', stderr: '', exitCode: this._retCode, flow: 'return' } }
      case 'break': return { stdout: '', stderr: '', exitCode: 0, flow: 'break' }
      case 'continue': return { stdout: '', stderr: '', exitCode: 0, flow: 'continue' }
      case 'exit': return { stdout: '', stderr: '', exitCode: args[0] !== undefined ? (parseInt(args[0], 10) & 255) : this.lastExitCode, exit: true }
      case 'shift': { const n = +(args[0] || 1); const all = this.env['@'] ? this.env['@'].split(' ') : []; const restA = all.slice(n)
        for (const k of Object.keys(this.env)) if (/^[1-9]\d*$/.test(k)) delete this.env[k]; restA.forEach((v, i) => { this.env[String(i + 1)] = v }); this.env['#'] = String(restA.length); this.env['@'] = restA.join(' '); return ok() }
      case 'set': { if (args[0] === '--') { const restA = args.slice(1); for (const k of Object.keys(this.env)) if (/^[1-9]\d*$/.test(k)) delete this.env[k]; restA.forEach((v, i) => { this.env[String(i + 1)] = v }); this.env['#'] = String(restA.length); this.env['@'] = restA.join(' ') }
        else for (const a of args) { if (/^-[a-z]*e/.test(a)) this._setE = true; if (/^\+[a-z]*e/.test(a)) this._setE = false } return ok() }
      case 'eval': return this.runNodes(this.parseScript(args.join(' ')))
      case 'type': case 'command': { if (cmd === 'command' && args[0] === '-v') return args[1] && (this._funcs && this._funcs[args[1]] ? ok(args[1]) : /^(curl|grep|awk|sed|bash|ls|cat|jq|python3|ps|ss)$/.test(args[1]) ? ok('/usr/bin/' + args[1]) : err('', 1)) ; return this.dispatchCommand(args, stdin) }
      case 'seq': { const n = args.map(Number); const [a, s, b] = n.length === 1 ? [1, 1, n[0]] : n.length === 2 ? [n[0], 1, n[1]] : n; const o = []; for (let x = a; s > 0 ? x <= b : x >= b; x += s) o.push(x); return ok(o.join('\n')) }
      case 'basename': { if (!args[0]) return err('basename: missing operand'); let b = args[0].replace(/\/+$/, '').split('/').pop(); if (args[1] && b.endsWith(args[1])) b = b.slice(0, -args[1].length); return ok(b) }
      case 'dirname': { if (!args[0]) return err('dirname: missing operand'); const s = args[0].replace(/\/+$/, ''); const i = s.lastIndexOf('/'); return ok(i < 0 ? '.' : i === 0 ? '/' : s.slice(0, i)) }
      case 'realpath': return ok(args.map(a => this.resolvePath(a)).join('\n'))
      case 'hostname': return ok(this.hostname || 'linux-sandbox')
      case 'whoami': return ok(this.user)
      case 'nproc': return ok('2')
      case 'uptime': return ok(' 10:05:00 up 1:05,  1 user,  load average: 0.12, 0.08, 0.03')
      case 'free': return ok(args.includes('-h') ? '               total        used        free      shared  buff/cache   available\nMem:           3.8Gi       1.2Gi       1.9Gi        12Mi       0.7Gi       2.4Gi\nSwap:          1.0Gi          0B       1.0Gi' : '               total        used        free      shared  buff/cache   available\nMem:         3984340     1258300     1990120       12288      735920     2482212\nSwap:        1048572           0     1048572')
      case 'df': return ok('Filesystem      Size  Used Avail Use% Mounted on\n/dev/root        30G   12G   18G  41% /\ntmpfs           2.0G     0  2.0G   0% /dev/shm\n/dev/sdb1        50G   46G  4.0G  92% /var/log')
      case 'du': { const t = args.filter(a => !a.startsWith('-')); const tg = t.length ? t : ['.']; const o = []
        for (const x of tg) { const p = this.resolvePath(x); if (!this.fs[p]) return err(`du: cannot access '${x}': No such file or directory`); const files = this.fs[p].type === 'file' ? [p] : childrenOf(this.fs, p).filter(k => this.fs[k].type === 'file')
          const bytes = files.reduce((s, k) => s + (this.fs[k].content || '').length, 0); const kb = Math.max(4, Math.ceil(bytes / 4096) * 4 + (this.fs[p].type === 'dir' ? 4 : 0))
          o.push((args.some(a => /h/.test(a) && a.startsWith('-')) ? kb + '.0K' : String(kb)) + '\t' + x) } return ok(o.join('\n')) }
      case 'top': return ok('top - 10:05:00 up  1:05,  1 user,  load average: 0.12, 0.08, 0.03\nTasks:   4 total,   1 running,   3 sleeping,   0 stopped,   0 zombie\n%Cpu(s):  1.3 us,  0.7 sy,  0.0 ni, 97.9 id,  0.0 wa,  0.0 hi,  0.1 si,  0.0 st\nMiB Mem :   3890.9 total,   1943.5 free,   1228.8 used,    718.7 buff/cache\n\n    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND\n' + this.procs().map(p => `${String(p.pid).padStart(7)} ${p.user.padEnd(9)} 20   0 ${String(p.vsz).padStart(7)} ${String(p.rss).padStart(6)}   8192 S   ${p.cpu}   ${p.mem}   ${p.time}.00 ${p.cmd.split(' ')[0].split('/').pop()}`).join('\n'))
      case 'date': { const fmt = args.find(a => a.startsWith('+')); const D = { Y: '2026', m: '10', d: '31', H: '10', M: '05', S: '00', F: '2026-10-31', T: '10:05:00', s: '1793430300', j: '304', a: 'Sat', b: 'Oct', Z: 'EET', z: '+0200' }
        if (!fmt) return ok('Sat Oct 31 10:05:00 EET 2026'); return ok(fmt.slice(1).replace(/%([A-Za-z%])/g, (m, c) => c === '%' ? '%' : (D[c] !== undefined ? D[c] : m))) }
      case 'stat': { const fi = args.indexOf('-c'); const fmt = fi >= 0 ? args[fi + 1] : null; const files = args.filter((a, i) => !a.startsWith('-') && i !== fi + 1); const o = []
        for (const f of files) { const n = this.fs[this.resolvePath(f)]; if (!n) return err(`stat: cannot statx '${f}': No such file or directory`); const perm = String(n.permissions || (n.type === 'dir' ? '755' : '644'))
          const OCT = d => ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'][+d]; const A = (n.type === 'dir' ? 'd' : '-') + perm.split('').map(OCT).join('')
          if (fmt) o.push(fmt.replace(/%([anAsUGF])/g, (m, c) => c === 'a' ? perm.replace(/^0/, '') : c === 'n' ? f : c === 'A' ? A : c === 's' ? String((n.content || '').length) : c === 'U' ? (n.owner || this.user) : c === 'G' ? (n.group || this.user) : (n.type === 'dir' ? 'directory' : 'regular file')))
          else o.push(`  File: ${f}\n  Size: ${(n.content || '').length}\nAccess: (0${perm}/${A})  Uid: ( 1000/qa-tester)   Gid: ( 1000/qa-tester)`) } return ok(o.join('\n')) }
      case 'umask': return ok(this._umask || '0022')
      case 'chmod': { const rec = args.includes('-R'); const a = args.filter(x => x !== '-R' && x !== '-v' && x !== '-c'); const modeArg = a[0], targets = a.slice(1)
        if (!modeArg || !targets.length) return err(`chmod: missing operand${modeArg ? ` after '${modeArg}'` : ''}`)
        if (!/^[0-7]{3,4}$/.test(modeArg) && !/^([ugoa]*[+\-=][rwxX]*)(,[ugoa]*[+\-=][rwxX]*)*$/.test(modeArg)) return err(`chmod: invalid mode: '${modeArg}'`)
        for (const t of targets) { const p = this.resolvePath(t), n = this.fs[p]; if (!n) return err(`chmod: cannot access '${t}': No such file or directory`)
          const list = rec && n.type === 'dir' ? [p, ...childrenOf(this.fs, p)] : [p]
          for (const q of list) { const node = this.fs[q]
            if (/^[0-7]{3,4}$/.test(modeArg)) { node.permissions = modeArg.slice(-3); continue }
            let d = String(/^[0-7]{3}$/.test(String(node.permissions)) ? node.permissions : (node.type === 'dir' ? '755' : '644')).split('').map(Number)
            for (const cl of modeArg.split(',')) { const m = cl.match(/^([ugoa]*)([+\-=])([rwxX]*)$/); const who = (m[1] || 'a').replace('a', 'ugo'); const bits = [...m[3]].reduce((s, c) => s | ({ r: 4, w: 2, x: 1, X: (node.type === 'dir' || d.some(x => x & 1)) ? 1 : 0 }[c]), 0)
              ;['u', 'g', 'o'].forEach((w, i) => { if (!who.includes(w)) return; d[i] = m[2] === '+' ? d[i] | bits : m[2] === '-' ? d[i] & ~bits : bits }) }
            node.permissions = d.join('') } }
        return ok() }
      case 'cat': { const nflag = args.includes('-n'); const files = args.filter(a => !/^-[nAE]$/.test(a)); const fa = fileArgs(files, 'cat'); if (fa.error) return fa.error
        let t = fa.text.replace(/\n$/, ''); if (nflag) t = linesOf(fa.text).map((l, i) => String(i + 1).padStart(6) + '\t' + l).join('\n'); return ok(t) }
      case 'nl': { const fa = fileArgs(args.filter(a => !a.startsWith('-')), 'nl'); if (fa.error) return fa.error; let k = 0; return ok(linesOf(fa.text).map(l => l.trim() === '' ? l : String(++k).padStart(6) + '\t' + l).join('\n')) }
      case 'wc': { let fl = args.filter(a => a.startsWith('-')).join('').replace(/-/g, ''); const files = args.filter(a => !a.startsWith('-'))
        if (!fl) fl = 'lwc'; const which = ['l', 'w', 'c'].filter(x => fl.includes(x) || (x === 'c' && fl.includes('m')))
        const count = t => ({ l: (t.match(/\n/g) || []).length, w: (t.match(/\S+/g) || []).length, c: (typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(t).length : t.length) })
        if (!files.length) { const c = count(stdin && !stdin.endsWith('\n') ? stdin + '\n' : stdin); return ok(which.length === 1 ? String(c[which[0]]) : which.map(x => String(c[x]).padStart(7)).join(' ')) }
        const rows = []; const tot = { l: 0, w: 0, c: 0 }
        for (const f of files) { const n = this.fs[this.resolvePath(f)]; if (!n) return err(`wc: ${f}: No such file or directory`); const c = count(n.content || ''); for (const k of 'lwc') tot[k] += c[k]; rows.push([c, f]) }
        if (files.length > 1) rows.push([tot, 'total'])
        const width = which.length === 1 && files.length === 1 ? 0 : String(Math.max(...rows.map(r => Math.max(...which.map(x => r[0][x]))))).length
        return ok(rows.map(([c, f]) => which.map(x => String(c[x]).padStart(width)).join(' ') + ' ' + f).join('\n')) }
      case 'head': case 'tail': { let n = 10, c = null, plus = false; const files = []
        for (let i = 0; i < args.length; i++) { const a = args[i]
          if (a === '-n' || a === '-c') { const v = args[++i] || '10'; if (a === '-c') c = parseInt(v, 10); else { plus = v.startsWith('+'); n = parseInt(v.replace('+', ''), 10) } }
          else if (/^-n\+?\d+$/.test(a)) { plus = a.includes('+'); n = parseInt(a.replace(/^-n\+?/, ''), 10) }
          else if (/^-\d+$/.test(a)) n = parseInt(a.slice(1), 10)
          else if (/^\+\d+$/.test(a) && cmd === 'tail') { plus = true; n = parseInt(a.slice(1), 10) }
          else if (a === '-f' || a === '-F' || a === '-q') {} else files.push(a) }
        const one = t => { if (c !== null) return cmd === 'head' ? t.slice(0, c) : t.slice(-c); const ls = linesOf(t); if (cmd === 'head') return ls.slice(0, n).join('\n'); return (plus ? ls.slice(Math.max(0, n - 1)) : (n === 0 ? [] : ls.slice(-n))).join('\n') }
        if (!files.length) return ok(one(stdin))
        const o = []; for (const f of files) { const nd = this.fs[this.resolvePath(f)]; if (!nd || nd.type !== 'file') return err(`${cmd}: cannot open '${f}' for reading: No such file or directory`); o.push((files.length > 1 ? `==> ${f} <==\n` : '') + one(nd.content || '')) }
        return ok(o.join('\n\n')) }
      case 'sort': { let num = false, rev = false, uniq = false, key = null, sep = null, human = false, fold = false; const files = []
        for (let i = 0; i < args.length; i++) { const a = args[i]
          if (a === '-k') key = args[++i]; else if (a.startsWith('-k')) key = a.slice(2); else if (a === '-t') sep = args[++i]; else if (a.startsWith('-t')) sep = a.slice(2)
          else if (/^-[nrufhV]+$/.test(a)) { if (a.includes('n')) num = true; if (a.includes('r')) rev = true; if (a.includes('u')) uniq = true; if (a.includes('h')) human = true; if (a.includes('f')) fold = true } else files.push(a) }
        const fa = fileArgs(files, 'sort'); if (fa.error) return fa.error
        let ls = linesOf(fa.text)
        const keyOf = l => { if (!key) return l; const [k1, k2] = key.split(','); const a1 = parseInt(k1, 10), a2 = k2 ? parseInt(k2, 10) : null; const f = sep ? l.split(sep) : l.trim().split(/\s+/); return (a2 ? f.slice(a1 - 1, a2) : f.slice(a1 - 1)).join(sep || ' ') }
        const hv = s => { const m = String(s).trim().match(/^([\d.]+)\s*([KMGT]?)/i); if (!m) return 0; return parseFloat(m[1]) * ({ '': 1, K: 1e3, M: 1e6, G: 1e9, T: 1e12 }[m[2].toUpperCase()]) }
        const cmpS = (a, b) => { const x = fold ? a.toLowerCase() : a, y = fold ? b.toLowerCase() : b; const ax = x.replace(/[^\w\s]/g, ''), by = y.replace(/[^\w\s]/g, ''); return ax.localeCompare(by, 'en', { sensitivity: 'base' }) || (x < y ? -1 : x > y ? 1 : 0) }
        ls = ls.map((l, i) => ({ l, i })).sort((A, B) => { const a = keyOf(A.l), b = keyOf(B.l); let r = num ? ((parseFloat(a) || 0) - (parseFloat(b) || 0)) : human ? hv(a) - hv(b) : cmpS(a, b); if (r === 0 && (num || human || key)) r = cmpS(A.l, B.l); return rev ? -r : r }).map(x => x.l)
        if (uniq) ls = ls.filter((l, i) => i === 0 || (num ? (parseFloat(keyOf(l)) || 0) !== (parseFloat(keyOf(ls[i - 1])) || 0) : keyOf(l) !== keyOf(ls[i - 1])))
        return ok(ls.join('\n')) }
      case 'uniq': { const c = args.some(a => /^-\w*c/.test(a)), d = args.some(a => /^-\w*d/.test(a)), u = args.some(a => /^-\w*u/.test(a)), ic = args.some(a => /^-\w*i/.test(a)); const files = args.filter(a => !a.startsWith('-'))
        const fa = fileArgs(files.slice(0, 1), 'uniq'); if (fa.error) return fa.error; const ls = linesOf(fa.text); const groups = []
        for (const l of ls) { const g = groups[groups.length - 1]; if (g && (ic ? g.l.toLowerCase() === l.toLowerCase() : g.l === l)) g.n++; else groups.push({ l, n: 1 }) }
        return ok(groups.filter(g => (!d || g.n > 1) && (!u || g.n === 1)).map(g => c ? String(g.n).padStart(7) + ' ' + g.l : g.l).join('\n')) }
      case 'awk': { let FS = ' ', prog = null; const files = [], vars = {}
        for (let i = 0; i < args.length; i++) { const a = args[i]
          if (a === '-F') FS = args[++i]; else if (a.startsWith('-F')) FS = a.slice(2); else if (a === '-v') { const [k, ...v] = args[++i].split('='); vars[k] = v.join('=') } else if (prog === null) prog = a; else files.push(a) }
        if (FS === '\\t' || FS === 't') FS = FS === '\\t' ? '\t' : FS
        const fa = fileArgs(files, 'awk'); if (fa.error) return fa.error
        try { return ok(runAwk(prog || '', fa.text, FS, vars)) } catch (e) { return err(`awk: cmd. line:1: ${prog}\nawk: cmd. line:1: ${e.message.replace(/^awk: /, '')}`, 2) } }
      case 'grep': case 'egrep': case 'fgrep': {
        const F = new Set(cmd === 'egrep' ? ['E'] : cmd === 'fgrep' ? ['F'] : []); const pats = []; const files = []; let A = 0, B = 0, M = Infinity
        for (let i = 0; i < args.length; i++) { const a = args[i]
          if (a === '--') { files.push(...args.slice(i + 1)); break }
          if (a === '-e') { pats.push(args[++i]); continue } if (/^-[ABCm]$/.test(a)) { const v = parseInt(args[++i], 10); if (a === '-A') A = v; else if (a === '-B') B = v; else if (a === '-C') A = B = v; else M = v; continue }
          if (/^-[ABCm]\d+$/.test(a)) { const v = parseInt(a.slice(2), 10); if (a[1] === 'A') A = v; else if (a[1] === 'B') B = v; else if (a[1] === 'C') A = B = v; else M = v; continue }
          if (a.startsWith('--color') || a === '--colour') continue
          if (/^-[a-zA-Z]+$/.test(a)) { for (const ch of a.slice(1)) F.add(ch); continue }
          if (!pats.length && !F.has('__p')) { pats.push(a); F.add('__p'); continue } files.push(a) }
        if (!pats.length) return err('Usage: grep [OPTION]... PATTERNS [FILE]...', 2)
        const toRe = p => { let s = F.has('F') ? p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : F.has('E') ? p : breToJs(p); if (F.has('w')) s = `(?<![\\w])(?:${s})(?![\\w])`; if (F.has('x')) s = `^(?:${s})$`; return s }
        let re; try { re = new RegExp(pats.flatMap(p => p.split('\n')).map(toRe).join('|'), F.has('i') ? 'gi' : 'g') } catch (e) { return err('grep: Invalid regular expression', 2) }
        let srcs = []
        if (!files.length) { if (F.has('r') || F.has('R')) files.push('.'); else srcs.push({ name: '(standard input)', text: stdin }) }
        const errsG = []
        for (const f of files) { const p = this.resolvePath(f), n = this.fs[p]
          if (!n) { errsG.push(`grep: ${f}: No such file or directory`); continue }
          if (n.type === 'dir') { if (F.has('r') || F.has('R')) { for (const k of childrenOf(this.fs, p).sort()) if (this.fs[k].type === 'file') srcs.push({ name: (f === '.' ? '' : f.replace(/\/$/, '') + '/') + k.slice((p === '/' ? '' : p).length + 1), text: this.fs[k].content || '' }) } else errsG.push(`grep: ${f}: Is a directory`); continue }
          srcs.push({ name: f, text: n.content || '' }) }
        const showName = F.has('H') || (!F.has('h') && (srcs.length > 1 || F.has('r') || F.has('R')))
        const out = []; let any = false
        for (const s of srcs) { const ls = linesOf(s.text); let cnt = 0, lastPrinted = -1, after = 0; const pre = (i, sepc) => (showName ? s.name + sepc : '') + (F.has('n') ? (i + 1) + sepc : '')
          for (let i = 0; i < ls.length && cnt < M; i++) { re.lastIndex = 0; let hit = re.test(ls[i]); re.lastIndex = 0; if (F.has('v')) hit = !hit
            if (hit) { cnt++; any = true
              if (F.has('q') || F.has('l') || F.has('L') || F.has('c')) continue
              if (B && !F.has('o')) { for (let k = Math.max(lastPrinted + 1, i - B); k < i; k++) { if (lastPrinted >= 0 && k > lastPrinted + 1 && out.length) out.push('--'); out.push(pre(k, '-') + ls[k]); lastPrinted = k } }
              if ((A || B) && lastPrinted >= 0 && i > lastPrinted + 1 && out.length && out[out.length - 1] !== '--') out.push('--')
              if (F.has('o') && !F.has('v')) { const mm = ls[i].match(new RegExp(re.source, re.flags)) || []; for (const x of mm) if (x !== '') out.push(pre(i, ':') + x) } else out.push(pre(i, ':') + ls[i])
              lastPrinted = i; after = A
            } else if (after > 0 && !F.has('c') && !F.has('l') && !F.has('q')) { out.push(pre(i, '-') + ls[i]); lastPrinted = i; after-- } }
          if (F.has('c')) out.push((showName ? s.name + ':' : '') + cnt)
          if (F.has('l') && cnt) out.push(s.name); if (F.has('L') && !cnt) out.push(s.name) }
        if (F.has('q')) return { stdout: '', stderr: F.has('s') ? '' : errsG.join('\n'), exitCode: any ? 0 : (errsG.length ? 2 : 1) }
        return { stdout: out.join('\n'), stderr: F.has('s') ? '' : errsG.join('\n'), exitCode: errsG.length && !any ? 2 : (F.has('L') ? (out.length ? 0 : 1) : (any ? 0 : 1)) } }
      case 'sed': { let n = false, inplace = false, ere = false; const exprs = [], files = []
        for (let i = 0; i < args.length; i++) { const a = args[i]; if (a === '-n') n = true; else if (a === '-i' || a.startsWith('-i')) inplace = true; else if (a === '-E' || a === '-r') ere = true; else if (a === '-e') exprs.push(args[++i]); else if (/^-[nEr]+$/.test(a)) { if (a.includes('n')) n = true; if (/[Er]/.test(a)) ere = true } else if (!exprs.length) exprs.push(a); else files.push(a) }
        const cmds = []; for (const e of exprs) { let s = e
          while (s.trim()) { s = s.replace(/^[\s;]+/, ''); if (!s) break
            let addr = null, m
            if ((m = s.match(/^(\d+|\$|\/(?:[^/\\]|\\.)*\/)(?:,(\d+|\$|\/(?:[^/\\]|\\.)*\/))?/))) { addr = [m[1], m[2]]; s = s.slice(m[0].length) }
            const c = s[0]; s = s.slice(1)
            if (c === 's') { const d = s[0]; let parts = [], cur = '', k = 1; for (; k < s.length && parts.length < 2; k++) { if (s[k] === '\\' && s[k + 1] === d) { cur += d; k++; continue } if (s[k] === d) { parts.push(cur); cur = ''; continue } cur += s[k] } const fl = (s.slice(k).match(/^[gIip0-9]*/) || [''])[0]; s = s.slice(k + fl.length); cmds.push({ addr, c, re: parts[0], rep: parts[1] || '', fl }) }
            else if ('dpq='.includes(c)) cmds.push({ addr, c })
            else if (c === 'a' || c === 'i' || c === 'c') { const txt = s.replace(/^\\?\s*/, ''); cmds.push({ addr, c, txt }); s = '' }
            else return err(`sed: -e expression #1, char 1: unknown command: \`${c}'`) } }
        const conv = r => ere ? r : breToJs(r)
        const doSed = text => { const ls = linesOf(text), out = []; const ranges = cmds.map(() => false)
          const matchA = (a, i, l) => a === '$' ? i === ls.length - 1 : /^\d+$/.test(a) ? i + 1 === +a : new RegExp(conv(a.slice(1, -1))).test(l)
          for (let i = 0; i < ls.length; i++) { let l = ls[i], del = false, quit = false
            for (let k = 0; k < cmds.length && !del; k++) { const cm = cmds[k]; let sel = true
              if (cm.addr) { const [a1, a2] = cm.addr; if (!a2) sel = matchA(a1, i, l); else { if (ranges[k]) { sel = true; if (matchA(a2, i, l)) ranges[k] = false } else if (matchA(a1, i, l)) { sel = true; ranges[k] = !(/^\d+$/.test(a2) && +a2 <= i + 1) } else sel = false } }
              if (!sel) continue
              if (cm.c === 's') { const re = new RegExp(conv(cm.re), (cm.fl.includes('g') ? 'g' : '') + (/[Ii]/.test(cm.fl) ? 'i' : '')); const rep = cm.rep.replace(/\\(\d)/g, '$$$1').replace(/(^|[^\\])&/g, '$1$$&').replace(/\\&/g, '&').replace(/\\n/g, '\n'); const nl = l.replace(re, rep); if (cm.fl.includes('p') && nl !== l) out.push(nl); l = nl }
              else if (cm.c === 'd') del = true; else if (cm.c === 'p') out.push(l); else if (cm.c === 'q') quit = true; else if (cm.c === '=') out.push(String(i + 1))
              else if (cm.c === 'a') { if (!n) out.push(l); out.push(cm.txt); del = true } else if (cm.c === 'i') out.push(cm.txt); else if (cm.c === 'c') { out.push(cm.txt); del = true } }
            if (!del && !n) out.push(l); if (quit) break }
          return out.join('\n') }
        if (inplace) { for (const f of files) { const nd = this.getFile(this.resolvePath(f)); if (!nd) return err(`sed: can't read ${f}: No such file or directory`, 2); const r = doSed(nd.content || ''); nd.content = r === '' ? '' : r + '\n' } return ok() }
        const fa = fileArgs(files, 'sed'); if (fa.error) return { ...fa.error, stderr: fa.error.stderr.replace(/^sed: (.*): No such file or directory$/, "sed: can't read $1: No such file or directory"), exitCode: 2 }
        return ok(doSed(fa.text)) }
      case 'xargs': { let nPer = Infinity, rep = null, i = 0; for (; i < args.length; i++) { if (args[i] === '-n') nPer = +args[++i]; else if (args[i] === '-I') rep = args[++i]; else if (args[i] === '-0' || args[i] === '-r') {} else break }
        const c = args.slice(i).length ? args.slice(i) : ['echo']; const items = rep ? linesOf(stdin) : (stdin.match(/\S+/g) || []); const outs = [], errs2 = []; let code = 0
        if (!items.length && rep) return ok()
        const runOne = a => { const r = this.dispatchCommand(a, ''); if (r.stdout) outs.push(r.stdout); if (r.stderr) errs2.push(r.stderr); if (r.exitCode) code = 123 }
        if (rep) for (const it of items) runOne(c.map(x => x.split(rep).join(it)))
        else if (!items.length) runOne(c)
        else for (let k = 0; k < items.length; k += (nPer === Infinity ? items.length : nPer)) runOne([...c, ...items.slice(k, k + (nPer === Infinity ? items.length : nPer))])
        return { stdout: outs.join('\n'), stderr: errs2.join('\n'), exitCode: code } }
      case 'jq': { let raw = false, compact = false, filt = '.'; const files = []; let fset = false
        for (const a of args) { if (a === '-r') raw = true; else if (a === '-c') compact = true; else if (/^-[rc]+$/.test(a)) { raw = a.includes('r'); compact = a.includes('c') } else if (!fset) { filt = a; fset = true } else files.push(a) }
        const fa = fileArgs(files, 'jq'); if (fa.error) return fa.error
        let data; try { data = JSON.parse(fa.text) } catch (e) { return err('jq: error (at <stdin>:1): Cannot parse input as JSON', 2) }
        const apply = (vals, f) => { f = f.trim(); if (f === '' || f === '.') return vals
          const parts = []; { let d = 0, cur = ''; for (const ch of f) { if ('([{'.includes(ch)) d++; if (')]}'.includes(ch)) d--; if (ch === '|' && d === 0) { parts.push(cur); cur = '' } else cur += ch } parts.push(cur) }
          if (parts.length > 1) return parts.reduce((v, p) => apply(v, p), vals)
          if (f === 'length') return vals.map(v => Array.isArray(v) || typeof v === 'string' ? v.length : v && typeof v === 'object' ? Object.keys(v).length : 0)
          if (f === 'keys') return vals.map(v => Object.keys(v || {}).sort())
          let m = f.match(/^select\((.*)\)$/); if (m) { const mm = m[1].match(/^(.*?)\s*(==|!=|>=|<=|>|<)\s*(.*)$/); return vals.filter(v => { if (!mm) return !!apply([v], m[1])[0]; const l = apply([v], mm[1])[0]; let r = mm[3].trim(); r = /^".*"$/.test(r) ? r.slice(1, -1) : /^(true|false|null)$/.test(r) ? JSON.parse(r) : isNaN(+r) ? apply([v], r)[0] : +r; return { '==': l === r, '!=': l !== r, '>': l > r, '<': l < r, '>=': l >= r, '<=': l <= r }[mm[2]] }) }
          m = f.match(/^map\((.*)\)$/); if (m) return vals.map(v => (v || []).map(x => apply([x], m[1])[0]))
          let out = vals; const re = /\.([A-Za-z_]\w*)|\.?\[(\d*)\]|\."([^"]+)"/g; let mm2, consumed = 0
          while ((mm2 = re.exec(f))) { consumed += mm2[0].length
            if (mm2[1] || mm2[3]) { const k = mm2[1] || mm2[3]; out = out.map(v => v === null || v === undefined ? null : v[k] === undefined ? null : v[k]) }
            else if (mm2[2] === '') out = out.flatMap(v => Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v) : [])
            else out = out.map(v => Array.isArray(v) ? (v[+mm2[2]] === undefined ? null : v[+mm2[2]]) : null) }
          if (consumed !== f.replace(/\s/g, '').length) throw new Error('jq: error: unsupported filter ' + f)
          return out }
        let res; try { res = apply([data], filt) } catch (e) { return err(e.message, 3) }
        return ok(res.map(v => typeof v === 'string' && raw ? v : JSON.stringify(v, null, compact ? 0 : 2)).join('\n')) }
      case 'ls': { const flags = args.filter(a => /^-/.test(a)).join(''); const targets = args.filter(a => !/^-/.test(a))
        const long = /l/.test(flags), one = /1/.test(flags) || !this._stdoutToTTY
        const fixFlags = flags ? [flags.replace(/1/g, '') || '-'].filter(f => f !== '-') : []
        const run = t => { const r = baseDispatch.call(this, ['ls', ...fixFlags, ...(t ? [t] : [])], stdin); if (r.exitCode || long) return r
          return { ...r, stdout: one ? r.stdout.split(/ {2,}/).filter(Boolean).join('\n') : r.stdout } }
        if (targets.length <= 1) return run(targets[0])
        const filesT = [], dirsT = [], errsL = []
        for (const t of targets) { const n = this.fs[this.resolvePath(t)]; if (!n) errsL.push(`ls: cannot access '${t}': No such file or directory`); else if (n.type === 'dir' && !/d/.test(flags)) dirsT.push(t); else filesT.push(t) }
        const blocks = []
        if (filesT.length) { const rs = filesT.map(t => run(t).stdout); blocks.push(long || one ? rs.join('\n') : rs.join('  ')) }
        for (const d of dirsT) { const r = run(d); blocks.push(d + ':' + (r.stdout ? '\n' + r.stdout : '')) }
        return { stdout: blocks.join('\n\n'), stderr: errsL.join('\n'), exitCode: errsL.length ? 2 : 0 } }
      case 'ps': { const pt = this.procs(); const rows = pt.map(psRow); rows.push(psRow({ pid: 1105, user: this.user, cpu: '0.0', mem: '0.1', vsz: 14200, rss: 2100, tty: 'pts/0', stat: 'R+', start: '10:05', time: '0:00', cmd: 'ps ' + args.join(' ') }).replace(/ +$/, ''))
        if (args.length && !/^(aux|-ef|-aux|ax|-e|-A)$/.test(args[0]) && !args.includes('-p')) return ok(['    PID TTY          TIME CMD', '   1024 pts/0    00:00:00 bash', '   1105 pts/0    00:00:00 ps'].join('\n'))
        if (args.includes('-p')) { const pid = +args[args.indexOf('-p') + 1]; const p = pt.find(x => x.pid === pid); return p ? ok('    PID TTY          TIME CMD\n' + String(p.pid).padStart(7) + ' ' + p.tty.padEnd(8) + ' 00:00:05 ' + p.cmd.split(' ')[0]) : { stdout: '    PID TTY          TIME CMD', stderr: '', exitCode: 1 } }
        return ok([PS_HEAD, ...rows].join('\n')) }
      case 'pgrep': { const f = args.includes('-f'), l = args.includes('-l') || args.includes('-a'); const pat = args.filter(a => !a.startsWith('-'))[0] || ''; const re = new RegExp(pat)
        const hits = this.procs().filter(p => re.test(f ? p.cmd : p.cmd.split(' ')[0].split('/').pop()))
        return { stdout: hits.map(p => l ? `${p.pid} ${args.includes('-a') ? p.cmd : p.cmd.split(' ')[0].split('/').pop()}` : String(p.pid)).join('\n'), stderr: '', exitCode: hits.length ? 0 : 1 } }
      case 'kill': case 'pkill': { let sig = 15; const rest = []; for (let i = 0; i < args.length; i++) { const a = args[i]; if (a === '-s' || a === '-n') { const v = args[++i]; sig = /9|KILL/.test(v) ? 9 : 15; continue } if (/^-(\d+|[A-Z]+)$/.test(a)) { sig = /^-(9|KILL|SIGKILL)$/.test(a) ? 9 : a === '-0' ? 0 : 15; continue } if (a === '-f') continue; rest.push(a) }
        if (!rest.length) return err(`${cmd}: usage: ${cmd} [-s sigspec | -n signum | -sigspec] pid | jobspec ...`, 2)
        if (cmd === 'pkill') { const re = new RegExp(rest[0]); const hits = this.procs().filter(p => re.test(args.includes('-f') ? p.cmd : p.cmd.split(' ')[0].split('/').pop())); if (!hits.length) return { stdout: '', stderr: '', exitCode: 1 }; if (sig !== 0) for (const p of hits) this.killPid(p.pid, sig); return ok() }
        const errs3 = []; for (const x of rest) { const pid = parseInt(x, 10); if (isNaN(pid)) { errs3.push(`bash: kill: ${x}: arguments must be process or job IDs`); continue } const pr = this.procs().find(p => p.pid === pid); if (!pr) { errs3.push(`bash: kill: (${pid}) - No such process`); continue } if (sig === 0) continue
          const r = this.killPid(pid, sig); if (r === 'perm') errs3.push(`bash: kill: (${pid}) - Operation not permitted`) }
        return { stdout: '', stderr: errs3.join('\n'), exitCode: errs3.length ? 1 : 0 } }
      case 'ss': case 'netstat': { const head = 'Netid State  Recv-Q Send-Q Local Address:Port Peer Address:Port Process'; const rows = ['tcp   LISTEN 0      128          0.0.0.0:22        0.0.0.0:*']
        for (const p of this.procs()) if (p.port) rows.push(`tcp   LISTEN 0      128          0.0.0.0:${p.port}${' '.repeat(Math.max(1, 10 - String(p.port).length))}0.0.0.0:*     users:(("${p.cmd.split(' ')[0].split('/').pop()}",pid=${p.pid},fd=5))`)
        const portF = (args.join(' ').match(/:(\d+)/) || [])[1]; const r2 = portF ? rows.filter(r => r.includes(':' + portF + ' ')) : rows
        return ok([head, ...r2].join('\n')) }
      case 'lsof': { const port = +((args.find(a => /^(-i)?:\d+$/.test(a) || /^:\d+$/.test(a)) || '').replace(/^-i/, '').slice(1)); const p = port ? this.portOwner(port) : null
        if (!port) return ok('COMMAND PID      USER   FD   TYPE DEVICE SIZE/OFF NODE NAME')
        if (!p) return { stdout: '', stderr: '', exitCode: 1 }
        const name = p.cmd.split(' ')[0].split('/').pop(); return ok(`COMMAND  PID      USER   FD   TYPE DEVICE SIZE/OFF NODE NAME\n${name.padEnd(8)} ${String(p.pid).padStart(4)} ${p.user.padEnd(9)}  5u  IPv4  31337      0t0  TCP *:${port} (LISTEN)`) }
      case 'nohup': case 'timeout': { const a = cmd === 'timeout' ? args.slice(1) : args; return this.dispatchCommand(a, stdin) }
      case 'python3': case 'python': { if (args.join(' ').includes('app.server')) { if (this.portOwner(8080)) return err('OSError: [Errno 98] Address already in use', 1); return this.background(['python3', ...args], true) } return err(`${cmd}: interactive interpreter not available in this terminal`, 1) }
      case 'sleep': return ok()
      case 'jobs': return ok((this._bg || []).map((p, i) => `[${i + 1}]+  Running                 ${p.cmd} &`).join('\n'))
      case 'wait': return ok()
      case 'curl': {
        let url = '', silent = false, showErr = false, fail = false, inc = false, head = false, outF = null, wfmt = null, method = 'GET', data = null
        for (let i = 0; i < args.length; i++) { const a = args[i]
          if (a === '-o') outF = args[++i]; else if (a === '-w' || a === '--write-out') wfmt = args[++i]; else if (a === '-X' || a === '--request') method = args[++i]; else if (a === '-d' || a === '--data' || a === '--data-raw') { data = args[++i]; if (method === 'GET') method = 'POST' }
          else if (a === '-H' || a === '--header' || a === '--max-time' || a === '-m' || a === '--connect-timeout' || a === '-u' || a === '--retry') i++
          else if (/^-[a-zA-Z]+$/.test(a)) { for (const ch of a.slice(1)) { if (ch === 's') silent = true; if (ch === 'S') showErr = true; if (ch === 'f') fail = true; if (ch === 'i') inc = true; if (ch === 'I') head = true } }
          else if (a.startsWith('--')) { if (a === '--silent') silent = true; if (a === '--fail') fail = true; if (a === '--include') inc = true; if (a === '--head') head = true }
          else if (!url) url = a }
        if (!url) return err('curl: try \'curl --help\' for more information', 2)
        const full = /^https?:\/\//.test(url) ? url : 'http://' + url
        const m = full.match(/^https?:\/\/([^/:]+)(?::(\d+))?(\/[^?#]*)?/) || []; const host = m[1] || '', port = +(m[2] || (full.startsWith('https') ? 443 : 80)), path = m[3] || '/'
        const local = /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/.test(host)
        const wout = code => wfmt ? fmtPrintf(wfmt.replace(/%\{http_code\}/g, String(code)).replace(/%\{time_total\}/g, '0.004211').replace(/%\{size_download\}/g, '36'), []) : ''
        if (local && !this.portOwner(port)) { const msg = `curl: (7) Failed to connect to ${host} port ${port} after 0 ms: Couldn't connect to server`; return { stdout: wout('000').replace(/\n$/, ''), stderr: silent && !showErr ? '' : msg, exitCode: 7 } }
        let code = 200, body, ctype = 'application/json'
        if (local) { if (path === '/health') body = '{"status": "UP", "version": "1.4.2"}'; else if (path.startsWith('/api/v1/orders')) body = method === 'POST' ? '{"id": 5002, "status": "CREATED"}' : '{"orders": [{"id": 5001, "status": "PENDING"}]}'; else if (path === '/api/v1/login' && method === 'POST') body = /"password"\s*:\s*"[^"]+"/.test(data || '') ? '{"token": "eyJhbGciOiJIUzI1NiJ9.demo"}' : (code = 401, '{"error": "Invalid credentials"}'); else if (path === '/' ) { ctype = 'text/html'; body = '<h1>QA E-commerce API</h1>' } else { code = 404; body = '{"error": "Not Found"}' } if (method === 'POST' && path.startsWith('/api/v1/orders')) code = 201 }
        else { const r = baseDispatch.call(this, ['curl', full], stdin); if (r.exitCode) return r; body = r.stdout.replace(/^HTTP\/1\.1[\s\S]*?\n\n/, ''); }
        if (fail && code >= 400) return { stdout: wout(code).replace(/\n$/, ''), stderr: silent && !showErr ? '' : `curl: (22) The requested URL returned error: ${code}`, exitCode: 22 }
        const reason = { 200: 'OK', 201: 'Created', 401: 'Unauthorized', 404: 'Not Found' }[code] || 'OK'
        const hdr = `HTTP/1.1 ${code} ${reason}\nContent-Type: ${ctype}\nContent-Length: ${body.length}\n`
        let o = head ? hdr : (inc ? hdr + '\n' + body : body)
        if (outF) { if (outF !== '/dev/null') { const p = this.resolvePath(outF); this.fs[p] = { type: 'file', permissions: '644', content: body + '\n' } } o = '' }
        o += wout(code)
        return ok(o.replace(/\n$/, '')) }
      default: return baseDispatch.call(this, argv, typeof stdin === 'string' ? stdin.replace(/\n$/, '') : stdin)
    }
  }
  P.background = function (argv, server) {
    const pt = this.procs(); this._nextPid = (this._nextPid || 2047) + 1; const pid = this._nextPid
    const cmdS = argv.join(' ')
    const pr = { pid, user: this.user, cpu: '0.0', mem: '0.4', vsz: 880100, rss: 41200, tty: 'pts/0', stat: 'Sl', start: '10:05', time: '0:00', cmd: cmdS }
    if (server || /app\.server/.test(cmdS)) { if (this.portOwner(8080)) return err('OSError: [Errno 98] Address already in use', 1); pr.port = 8080 }
    else if (argv[0] === 'sleep') { pr.cmd = cmdS; pr.vsz = 8300; pr.rss = 900 }
    else { const r = this.dispatchCommand(argv, ''); return { ...r, stdout: r.stdout } }
    pt.push(pr); this._bg = (this._bg || []).concat([pr]); this.env['!'] = String(pid)
    return ok()
  }
  const baseGetVar = P.getVar
  P.getVar = function (n) { if (n === '!') return this.env['!'] || ''; return baseGetVar.call(this, n) }
  return Sim
}

// Checker with the extra test types (stdout_contains/regex/exact, exit_code, file_exists, file_contains + stderr_contains, file_not_exists, file_mode, file_regex, file_lines)
export function checkChallenge(SimClass, code, tests = []) {
  const sim = new SimClass(), res = sim.execute(code), out = []; let passed = 0
  tests.forEach((t, i) => {
    let ok = false, actual = null, error = null
    try {
      const node = t.expectedPath ? sim.fs[sim.resolvePath(t.expectedPath)] : null
      switch (t.type) {
        case 'stdout_contains': actual = res.stdout; ok = res.stdout.includes(t.expected); break
        case 'stdout_regex': actual = res.stdout; ok = new RegExp(t.expected).test(res.stdout); break
        case 'stdout_exact': actual = res.stdout.trim(); ok = actual === String(t.expected).trim(); break
        case 'stderr_contains': actual = res.stderr; ok = res.stderr.includes(t.expected); break
        case 'exit_code': actual = res.exitCode; ok = res.exitCode === t.expected; break
        case 'file_exists': ok = !!node; actual = ok ? 'Exists' : 'Missing'; break
        case 'file_not_exists': ok = !node; actual = ok ? 'Missing' : 'Exists'; break
        case 'file_contains': if (node && node.type === 'file') { actual = node.content; ok = node.content.includes(t.expected) } else actual = 'File missing'; break
        case 'file_regex': if (node && node.type === 'file') { actual = node.content; ok = new RegExp(t.expected).test(node.content) } else actual = 'File missing'; break
        case 'file_mode': if (node) { actual = String(node.permissions); ok = actual === String(t.expected) } else actual = 'File missing'; break
        default: error = 'Unknown test type ' + t.type
      }
    } catch (e) { ok = false; error = e.message }
    if (ok) passed++
    out.push({ id: i + 1, name: t.name, passed: ok, expected: t.expected !== undefined ? t.expected : t.expectedPath, actual, error })
  })
  return { success: out.length > 0 && passed === out.length, passed_count: passed, total_count: out.length, stdout: res.stdout, stderr: res.stderr, exitCode: res.exitCode, tests: out }
}

// Extra test-case types for the existing checker: stderr_contains, file_not_exists, file_mode, file_regex.
// Returns true/false for these types, null for the 6 original types (let the original checker handle them).
export function extraCheck(sim, result, t) {
  const node = t.expectedPath ? sim.fs[sim.resolvePath(t.expectedPath)] : null
  if (t.type === 'stderr_contains') return (result.stderr || '').includes(t.expected)
  if (t.type === 'file_not_exists') return !node
  if (t.type === 'file_mode') return !!node && String(node.permissions) === String(t.expected)
  if (t.type === 'file_regex') return !!node && node.type === 'file' && new RegExp(t.expected).test(node.content || '')
  return null
}
