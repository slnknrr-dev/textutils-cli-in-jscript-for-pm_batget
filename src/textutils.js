// textutils: cat, grep, sed, cut, tr, sort, uniq, wc, head, tail and tee for Windows, in JScript, on jslib.
var PKG = "textutils", VERSION = "0.2.0";

// ---------- grep ----------
function grep(args) {
  var g = getopt(args, { short: "EFGivwxclLnhHoqsrRe:f:A:B:C:m:aIzZbUT", code: 2, num: true, long: {
    "extended-regexp": ["E", 0], "fixed-strings": ["F", 0], "basic-regexp": ["G", 0], "ignore-case": ["i", 0], "no-ignore-case": ["noi", 0],
    "invert-match": ["v", 0], "word-regexp": ["w", 0], "line-regexp": ["x", 0], "count": ["c", 0], "files-with-matches": ["l", 0],
    "files-without-match": ["L", 0], "line-number": ["n", 0], "no-filename": ["h", 0], "with-filename": ["H", 0], "only-matching": ["o", 0],
    "quiet": ["q", 0], "silent": ["q", 0], "no-messages": ["s", 0], "recursive": ["r", 0], "dereference-recursive": ["R", 0],
    "regexp": ["e", 1], "file": ["f", 1], "after-context": ["A", 1], "before-context": ["B", 1], "context": ["C", 1], "max-count": ["m", 1],
    "text": ["a", 0], "color": ["color", 2], "colour": ["color", 2], "include": ["include", 1], "exclude": ["exclude", 1],
    "exclude-dir": ["exclude-dir", 1], "label": ["label", 1], "null": ["Z", 0], "help": ["help", 0], "version": ["version", 0] } });
  var mode = "G", icase = false, inv = false, word = false, whole = false, count = false, lfiles = false, lnot = false, lnum = false,
      names = null, only = false, quiet = false, nomsg = false, recur = false, pats = [], after = 0, before = 0, maxc = -1,
      inc = [], exc = [], excd = [], label = "(standard input)", zero = false, i;
  for (i = 0; i < g.o.length; i++) {
    var k = g.o[i][0], v = g.o[i][1];
    if (k == "E" || k == "F" || k == "G") mode = k;
    else if (k == "i") icase = true; else if (k == "noi") icase = false; else if (k == "v") inv = true; else if (k == "w") word = true;
    else if (k == "x") whole = true; else if (k == "c") count = true; else if (k == "l") lfiles = true; else if (k == "L") lnot = true;
    else if (k == "n") lnum = true; else if (k == "h") names = false; else if (k == "H") names = true; else if (k == "o") only = true;
    else if (k == "q") quiet = true; else if (k == "s") nomsg = true; else if (k == "r" || k == "R") recur = true;
    else if (k == "e") pats = pats.concat(argBytes(v).split("\n"));
    else if (k == "f") { var fc = readInput(v); if (fc == null) Quit(2); var fl = splitLines(fc); for (var q = 0; q < fl.length; q++) pats.push(fl[q][0]); }
    else if (k == "A") after = num(v, "context length argument"); else if (k == "B") before = num(v, "context length argument");
    else if (k == "C" || k == "NUM") after = before = num(v, "context length argument");
    else if (k == "m") maxc = num(v, "max count");
    else if (k == "include") inc.push(v); else if (k == "exclude") exc.push(v); else if (k == "exclude-dir") excd.push(v);
    else if (k == "label") label = v; else if (k == "Z") zero = true;
    else if (k == "help") printHelp([
      "Usage: grep [OPTION]... PATTERNS [FILE]...",
      "Search for PATTERNS in each FILE.",
      "",
      "  -E, --extended-regexp     PATTERNS are extended regular expressions",
      "  -F, --fixed-strings       PATTERNS are strings",
      "  -G, --basic-regexp        PATTERNS are basic regular expressions",
      "  -e, --regexp=PATTERNS     use PATTERNS for matching",
      "  -f, --file=FILE           take PATTERNS from FILE",
      "  -i, --ignore-case         ignore case distinctions in patterns and data",
      "  -w, --word-regexp         match only whole words",
      "  -x, --line-regexp         match only whole lines",
      "  -v, --invert-match        select non-matching lines",
      "  -m, --max-count=NUM       stop after NUM selected lines",
      "  -n, --line-number         print line number with output lines",
      "  -H, --with-filename       print file name with output lines",
      "  -h, --no-filename         suppress the file name prefix on output",
      "  -o, --only-matching       show only nonempty parts of lines that match",
      "  -q, --quiet, --silent     suppress all normal output",
      "  -s, --no-messages         suppress error messages",
      "  -r, --recursive           search directories",
      "      --include=GLOB        search only files that match GLOB",
      "      --exclude=GLOB        skip files that match GLOB",
      "      --exclude-dir=GLOB    skip directories that match GLOB",
      "  -L, --files-without-match print only names of FILEs with no selected lines",
      "  -l, --files-with-matches  print only names of FILEs with selected lines",
      "  -c, --count               print only a count of selected lines per FILE",
      "  -B, --before-context=NUM  print NUM lines of leading context",
      "  -A, --after-context=NUM   print NUM lines of trailing context",
      "  -C, --context=NUM         print NUM lines of output context",
      "",
      "When FILE is '-', read standard input. With no FILE, read '.' if",
      "recursive, '-' otherwise. Exit status is 0 if any line is selected, 1 otherwise;",
      "if any error occurs and -q is not given, the exit status is 2."]);
    else if (k == "version") printVersion();
  }
  var files = g.rest;
  if (!pats.length) { if (!files.length) usageError("no pattern given", 2); pats = argBytes(files.shift()).split("\n"); }
  var parts = [];
  FOLD = icase;
  for (i = 0; i < pats.length; i++) {
    var p = pats[i];
    try { parts.push(mode == "F" ? escapeRe(p) : posixToJs(p, mode == "E")); }
    catch (e) { warn(typeof e == "string" ? e : "invalid regular expression"); Quit(2); }
  }
  var src = parts.length == 1 ? parts[0] : "(?:" + parts.join(")|(?:") + ")";
  if (whole) src = "^(?:" + src + ")$";
  FOLD = false;
  var re = compile(src, "g", "grep");
  var anyEmpty = false; for (i = 0; i < pats.length; i++) if (pats[i] == "") anyEmpty = true;

  function isWordChar(c) { return /[A-Za-z0-9_]/.test(c); }
  function matches(line) {
    var r = [], m;
    re.lastIndex = 0;
    while ((m = re.exec(line)) != null) {
      var s = m.index, e = s + m[0].length;
      if (m[0] == "") re.lastIndex = s + 1;
      if (word && ((s > 0 && isWordChar(line.charAt(s - 1))) || (e < line.length && isWordChar(line.charAt(e))) || (m[0] == "" && !anyEmpty))) { if (re.lastIndex > line.length) break; continue; }
      r.push([s, e]);
      if (!only) break;
      if (re.lastIndex > line.length) break;
    }
    return r;
  }

  if (!files.length) files = recur ? ["."] : ["-"];
  var list = [];
  function glob(pat, name) {
    var rx = "^" + pat.replace(/[\\^$.+()[\]{}|]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$";
    return new RegExp(rx, "i").test(name);
  }
  function anyGlob(gs, name) { for (var q = 0; q < gs.length; q++) if (glob(gs[q], name)) return true; return false; }
  function walk(dir, shown) {
    var f = fso.GetFolder(dir), e, sep = shown.indexOf("/") >= 0 ? "/" : "\\";
    var pre = shown == "." && files.length == 1 && g.rest.length == 0 ? "" : shown + (/[\\\/]$/.test(shown) ? "" : sep);
    for (e = new Enumerator(f.Files); !e.atEnd(); e.moveNext()) {
      var nm = e.item().Name;
      if (inc.length && !anyGlob(inc, nm)) continue;
      if (anyGlob(exc, nm)) continue;
      list.push([e.item().Path, pre + nm]);
    }
    for (e = new Enumerator(f.SubFolders); !e.atEnd(); e.moveNext()) {
      var dn = e.item().Name;
      if (anyGlob(excd, dn)) continue;
      walk(e.item().Path, pre + dn);
    }
  }
  var status = 1, err = false;
  for (i = 0; i < files.length; i++) {
    if (recur && files[i] != "-" && fso.FolderExists(files[i])) walk(files[i], files[i]);
    else list.push([files[i], files[i] == "-" ? label : files[i]]);
  }
  if (names == null) names = list.length > 1 || recur;
  for (var fi = 0; fi < list.length; fi++) {
    var text = readInput(list[fi][0], nomsg);
    if (text == null) { err = true; continue; }
    var shown = nameBytes(list[fi][1]), lines = splitLines(text), sel = 0, lastOut = -1, pendAfter = 0;
    for (var li = 0; li < lines.length; li++) {
      if (maxc >= 0 && sel >= maxc) {
        if (pendAfter > 0 && !count && !lfiles && !lnot && !quiet) { printLine(li, "-", null); pendAfter--; continue; }
        break;
      }
      var ms = matches(lines[li][0]), hit = (ms.length > 0) != inv;
      if (hit) {
        sel++; status = 0;
        if (quiet) { Quit(0); }
        if (lfiles || lnot) break;
        if (count) continue;
        if (before > 0 || after > 0) {
          var from = Math.max(li - before, lastOut + 1);
          if (lastOut >= 0 && from > lastOut + 1) out("--\r\n");
          else if (lastOut < 0 && fi > 0 && from > 0 && hadOutput) out("--\r\n");
          for (var b = from; b < li; b++) printLine(b, "-", null);
        }
        if (only && !inv) { for (var q = 0; q < ms.length; q++) if (ms[q][1] > ms[q][0]) printLine(li, ":", ms[q]); lastOut = li; }
        else if (!only) printLine(li, ":", null);
        else lastOut = li;
        pendAfter = after;
      } else if (pendAfter > 0 && !count && !lfiles && !lnot) { printLine(li, "-", null); pendAfter--; }
    }
    if (count) out((names ? shown + (zero ? "\0" : ":") : "") + sel + "\r\n");
    if (lfiles && sel > 0) out(shown + (zero ? "\0" : "\r\n"));
    if (lnot && sel == 0) out(shown + (zero ? "\0" : "\r\n"));
    if (lnot) status = sel == 0 ? 0 : (status == 0 ? 0 : 1);
  }
  var hadOutput;
  function printLine(idx, sep, m) {
    hadOutput = true;
    var pre = (names ? shown + (zero ? "\0" : sep) : "") + (lnum ? (idx + 1) + sep : "");
    var body = m ? lines[idx][0].substring(m[0], m[1]) : lines[idx][0];
    out(pre + body + (m ? eolOf(lines) : endOf(lines[idx], lines)));
    lastOut = idx;
  }
  if (err && !(quiet && status == 0)) return 2;
  return status;
}

// ---------- sed ----------
function sed(args) {
  var g = getopt(args, { short: "ne:f:i::Ersuz", code: 1, long: {
    "quiet": ["n", 0], "silent": ["n", 0], "expression": ["e", 1], "file": ["f", 1], "in-place": ["i", 2], "regexp-extended": ["E", 0],
    "separate": ["s", 0], "posix": ["posix", 0], "unbuffered": ["u", 0], "null-data": ["z", 0], "help": ["help", 0], "version": ["version", 0] } });
  var quiet = false, scripts = [], inplace = null, ere = false, separate = false, i;
  // -i takes an optional suffix glued to it: -i.bak
  for (i = 0; i < g.o.length; i++) {
    var k = g.o[i][0], v = g.o[i][1];
    if (k == "n") quiet = true; else if (k == "e") scripts.push(argBytes(v));
    else if (k == "f") { var fc = readInput(v); if (fc == null) Quit(1); scripts.push(fc.replace(/\r\n/g, "\n").replace(/\n$/, "")); }
    else if (k == "i") { inplace = v || ""; separate = true; }
    else if (k == "E" || k == "r") ere = true; else if (k == "s") separate = true;
    else if (k == "help") printHelp([
      "Usage: sed [OPTION]... {script-only-if-no-other-script} [input-file]...",
      "",
      "  -n, --quiet, --silent    suppress automatic printing of pattern space",
      "  -e script, --expression=script",
      "                           add the script to the commands to be executed",
      "  -f script-file, --file=script-file",
      "                           add the contents of script-file to the commands",
      "  -i[SUFFIX], --in-place[=SUFFIX]",
      "                           edit files in place (makes backup if SUFFIX supplied)",
      "  -E, -r, --regexp-extended",
      "                           use extended regular expressions in the script",
      "  -s, --separate           consider files as separate rather than as a single",
      "                           continuous long stream.",
      "      --help               display this help and exit",
      "      --version            output version information and exit",
      "",
      "Commands: s y d D p P n N g G h H x a i c = q Q b t T : { } !, addresses N, $,",
      "/regexp/, \\cregexpc, first~step, addr1,addr2, addr1,+N, 0,/regexp/."]);
    else if (k == "version") printVersion();
  }
  var files = g.rest;
  if (!scripts.length) { if (!files.length) usageError("no script specified"); scripts.push(argBytes(files.shift())); }
  var prog = sedParse(scripts.join("\n"), ere);
  if (!files.length) files = ["-"];
  var status = 0;
  var st = { hold: "", quit: false, qcode: 0, rangeOn: {}, last: false, lineNo: 0 };
  if (inplace != null || separate) {
    for (i = 0; i < files.length; i++) {
      var text = readInput(files[i]);
      if (text == null) { status = 2; continue; }
      st.lineNo = separate ? st.lineNo : 0;
      var res = sedRun(prog, splitLines(text), quiet, st);
      if (inplace != null && files[i] != "-") {
        if (inplace) writeBytes(files[i] + inplace.replace("*", ""), text, false);
        writeBytes(files[i], res, false);
      } else out(res);
      if (st.quit) break;
    }
  } else {
    var all = "";
    for (i = 0; i < files.length; i++) { var t = readInput(files[i]); if (t == null) { status = 2; continue; } if (all && !/\n$/.test(all)) all += "\n"; all += t; }
    out(sedRun(prog, splitLines(all), quiet, st));
  }
  return st.quit ? st.qcode : status;
}
function sedParse(s, ere) {
  var p = 0, cmds = [], blocks = [];
  function ws() { while (p < s.length && /[ \t]/.test(s.charAt(p))) p++; }
  function fail(m) { warn("-e expression #1, char " + (p + 1) + ": " + m); Quit(1); }
  function delim(d) {
    var r = "";
    while (p < s.length && s.charAt(p) != d) {
      var c = s.charAt(p);
      if (c == "\\") {
        var nx = s.charAt(p + 1);
        if (nx == d) { r += d == "/" ? "\\/" : (/[.*[\]^$]/.test(d) ? "\\" + d : d); p += 2; continue; }
        if (nx == "n") { r += "\\n"; p += 2; continue; }
        r += c + nx; p += 2; continue;
      }
      if (c == "\n") fail("unterminated `s' command");
      r += c; p++;
    }
    if (p >= s.length) return null;
    p++;
    return r;
  }
  function regex(src, flags) {
    if (src == "") return null;
    var js;
    FOLD = flags.indexOf("i") >= 0;
    try { js = posixToJs(src, ere); } catch (e) { FOLD = false; fail(typeof e == "string" ? e : "invalid regular expression"); }
    FOLD = false;
    try { return new RegExp(js, flags.replace("i", "")); } catch (e) { fail("invalid regular expression"); }
  }
  var lastRe = null;
  function addr() {
    var c = s.charAt(p), m;
    if (/[0-9]/.test(c)) {
      m = /^([0-9]+)(?:~([0-9]+))?/.exec(s.substr(p)); p += m[0].length;
      return m[2] != null ? { step: [parseInt(m[1], 10), parseInt(m[2], 10)] } : { line: parseInt(m[1], 10) };
    }
    if (c == "$") { p++; return { last: true }; }
    if (c == "/" || c == "\\") {
      var d = "/";
      if (c == "\\") { d = s.charAt(p + 1); p += 2; } else p++;
      var src = delim(d);
      if (src == null) fail("unterminated address regex");
      var fl = "";
      while (s.charAt(p) == "I" || s.charAt(p) == "M") { if (s.charAt(p) == "I") fl += "i"; else fl += "m"; p++; }
      var re = regex(src, fl);
      return { re: re };
    }
    return null;
  }
  while (p < s.length) {
    ws();
    var c = s.charAt(p);
    if (c == "\n" || c == ";") { p++; continue; }
    if (c == "#") { while (p < s.length && s.charAt(p) != "\n") p++; continue; }
    if (c == "}") { p++; if (!blocks.length) fail("unexpected `}'"); cmds[blocks.pop()].end = cmds.length; continue; }
    var cmd = { a1: null, a2: null, neg: false };
    cmd.a1 = addr();
    if (cmd.a1 && s.charAt(p) == ",") {
      p++; ws();
      if (s.charAt(p) == "+" || s.charAt(p) == "~") { var op = s.charAt(p); p++; var m2 = /^[0-9]+/.exec(s.substr(p)); if (!m2) fail("expected newer version of sed"); p += m2[0].length; cmd.a2 = op == "+" ? { plus: parseInt(m2[0], 10) } : { mult: parseInt(m2[0], 10) }; }
      else { cmd.a2 = addr(); if (!cmd.a2) fail("unexpected `,'"); }
    }
    ws();
    while (s.charAt(p) == "!") { cmd.neg = !cmd.neg; p++; ws(); }
    c = s.charAt(p); p++;
    cmd.c = c;
    if (c == "{") { blocks.push(cmds.length); cmds.push(cmd); continue; }
    if (c == "s") {
      var d = s.charAt(p); p++;
      if (d == "" || d == "\n" || d == "\\") fail("unterminated `s' command");
      var pat = delim(d); if (pat == null) fail("unterminated `s' command");
      var rep = "", q;
      while (p < s.length && s.charAt(p) != d) {
        q = s.charAt(p);
        if (q == "\\") { var nx = s.charAt(p + 1); if (nx == "\n") { rep += "\n"; p += 2; continue; } rep += q + nx; p += 2; continue; }
        if (q == "\n") fail("unterminated `s' command");
        rep += q; p++;
      }
      if (p >= s.length) fail("unterminated `s' command");
      p++;
      var flags = { g: false, p: false, n: 1, i: false, w: null };
      while (p < s.length && /[gpiImMe0-9w]/.test(s.charAt(p))) {
        var f = s.charAt(p);
        if (f == "g") flags.g = true; else if (f == "p") flags.p = true; else if (f == "i" || f == "I") flags.i = true;
        else if (/[0-9]/.test(f)) { var mn = /^[0-9]+/.exec(s.substr(p)); flags.n = parseInt(mn[0], 10); p += mn[0].length - 1; }
        else if (f == "w") { p++; ws(); var e = s.indexOf("\n", p); if (e < 0) e = s.length; flags.w = s.substring(p, e); p = e - 1; }
        p++;
      }
      cmd.re = pat == "" ? null : regex(pat, (flags.i ? "i" : "") + "g");
      cmd.rep = rep; cmd.flags = flags;
    } else if (c == "y") {
      var d2 = s.charAt(p); p++;
      var a = delim(d2), b = delim(d2);
      if (a == null || b == null) fail("unterminated `y' command");
      a = a.replace(/\\n/g, "\n").replace(/\\\\/g, "\\"); b = b.replace(/\\n/g, "\n").replace(/\\\\/g, "\\");
      if (a.length != b.length) fail("strings for `y' command are different lengths");
      cmd.from = a; cmd.to = b;
    } else if (c == "a" || c == "i" || c == "c") {
      ws();
      if (s.charAt(p) == "\\") { p++; if (s.charAt(p) == "\n") p++; }
      var t = "";
      while (p < s.length && s.charAt(p) != "\n") {
        if (s.charAt(p) == "\\" && p + 1 < s.length) { var nx2 = s.charAt(p + 1); t += nx2 == "n" ? "\n" : nx2 == "t" ? "\t" : nx2; p += 2; if (nx2 == "\n") continue; continue; }
        t += s.charAt(p); p++;
      }
      cmd.text = t;
    } else if (c == "b" || c == "t" || c == "T" || c == ":") {
      ws(); var e2 = p; while (e2 < s.length && !/[;\n}]/.test(s.charAt(e2))) e2++;
      cmd.label = s.substring(p, e2).replace(/\s+$/, ""); p = e2;
      if (c == ":" && !cmd.label) fail("\":\" lacks a label");
    } else if (c == "q" || c == "Q") {
      ws(); var mq = /^[0-9]+/.exec(s.substr(p)); cmd.code = mq ? parseInt(mq[0], 10) : 0; if (mq) p += mq[0].length;
    } else if (c == "r" || c == "w" || c == "R" || c == "W") {
      ws(); var e3 = s.indexOf("\n", p); if (e3 < 0) e3 = s.length; cmd.file = s.substring(p, e3); p = e3;
    } else if ("dDpPnNgGhHxz=l".indexOf(c) < 0 || c == "") {
      fail(c == "" ? "missing command" : "unknown command: `" + c + "'");
    }
    cmds.push(cmd);
  }
  if (blocks.length) fail("unmatched `{'");
  for (var i = 0; i < cmds.length; i++) if (cmds[i].c == "b" || cmds[i].c == "t" || cmds[i].c == "T") {
    cmds[i].to = cmds.length;
    if (cmds[i].label) {
      var found = false;
      for (var j = 0; j < cmds.length; j++) if (cmds[j].c == ":" && cmds[j].label == cmds[i].label) { cmds[i].to = j; found = true; }
      if (!found) { warn("-e expression #1, char 0: can't find label for jump to `" + cmds[i].label + "'"); Quit(1); }
    }
  }
  return cmds;
}
function sedRepl(rep, m) {
  var r = "", i = 0, cv = "", one = "";
  function put(t) {
    if (one) { t = (one == "u" ? t.charAt(0).toUpperCase() : t.charAt(0).toLowerCase()) + t.substr(1); if (t.length) one = ""; }
    r += cv == "U" ? t.toUpperCase() : cv == "L" ? t.toLowerCase() : t;
  }
  while (i < rep.length) {
    var c = rep.charAt(i);
    if (c == "\\") {
      var d = rep.charAt(i + 1); i += 2;
      if (/[0-9]/.test(d)) put(m[parseInt(d, 10)] || "");
      else if (d == "n") put("\n"); else if (d == "t") put("\t"); else if (d == "&") put("&");
      else if (d == "U" || d == "L") cv = d; else if (d == "E") cv = "";
      else if (d == "u" || d == "l") one = d;
      else put(d);
    } else if (c == "&") { put(m[0]); i++; }
    else { put(c); i++; }
  }
  return r;
}
function sedRun(cmds, lines, quiet, st) {
  var res = [], n = lines.length, li = 0, eol = eolOf(lines), lastRe = null;
  var ps, append, tflag, ln;
  function next() { if (li >= n) return null; var l = lines[li]; li++; st.lineNo++; return l[0]; }
  function isLast() { return li >= n; }
  function match(a) {
    if (a.line != null) return st.lineNo == a.line;
    if (a.last) return isLast();
    if (a.step) return a.step[1] > 0 ? st.lineNo >= a.step[0] && (st.lineNo - a.step[0]) % a.step[1] == 0 : st.lineNo == a.step[0];
    if (a.re !== undefined) { var re = a.re || lastRe; if (!re) { warn("no previous regular expression"); Quit(1); } lastRe = re; re.lastIndex = 0; return re.test(ps); }
    return false;
  }
  function selected(c, idx) {
    if (!c.a1) return true;
    if (!c.a2) return match(c.a1);
    var on = st.rangeOn[idx];
    if (on) {
      var end = false;
      if (c.a2.plus != null) end = st.lineNo >= on.start + c.a2.plus;
      else if (c.a2.mult != null) end = c.a2.mult <= 0 || st.lineNo % c.a2.mult == 0;
      else if (c.a2.line != null) end = st.lineNo >= c.a2.line;
      else end = match(c.a2);
      if (end) st.rangeOn[idx] = null;
      return true;
    }
    var start = c.a1.line === 0 ? st.lineNo == 1 : match(c.a1);
    if (!start) return false;
    if (c.a1.line === 0 && c.a2.re !== undefined) { if (match(c.a2)) return true; }
    else if (c.a2.line != null && c.a2.line <= st.lineNo) return true;
    else if (c.a2.plus === 0) return true;
    else if (c.a2.mult != null && (c.a2.mult <= 0 || st.lineNo % c.a2.mult == 0)) return true;
    st.rangeOn[idx] = { start: st.lineNo };
    return true;
  }
  function emit(t) { res.push(t + eol); }
  while (!st.quit && (ps = next()) != null) {
    append = []; tflag = false;
    var pc = 0, del = false, restart = false;
    while (pc < cmds.length) {
      var c = cmds[pc];
      var sel = selected(c, pc); if (c.neg) sel = !sel;
      if (c.c == "{") { pc = sel ? pc + 1 : c.end; continue; }
      if (!sel || c.c == ":") { pc++; continue; }
      var x = c.c;
      if (x == "s") {
        var re = c.re || lastRe; if (!re) { warn("no previous regular expression"); Quit(1); } lastRe = re;
        var count = 0, did = false, outS = "", pos = 0, mm;
        re.lastIndex = 0;
        while ((mm = re.exec(ps)) != null) {
          count++;
          if (count >= c.flags.n && (c.flags.g || count == c.flags.n)) { outS += ps.substring(pos, mm.index) + sedRepl(c.rep, mm); pos = mm.index + mm[0].length; did = true; }
          if (mm[0] == "") { if (mm.index >= ps.length) break; re.lastIndex = mm.index + 1; }
          if (!c.flags.g && count >= c.flags.n) break;
        }
        if (did) { ps = outS + ps.substring(pos); tflag = true; if (c.flags.p) emit(ps); if (c.flags.w) writeBytes(c.flags.w, ps + eol, true); }
      } else if (x == "y") { var t = ""; for (var k = 0; k < ps.length; k++) { var q = c.from.indexOf(ps.charAt(k)); t += q >= 0 ? c.to.charAt(q) : ps.charAt(k); } ps = t; }
      else if (x == "d") { del = true; break; }
      else if (x == "D") { var nl = ps.indexOf("\n"); if (nl < 0) { del = true; break; } ps = ps.substr(nl + 1); restart = true; break; }
      else if (x == "p") emit(ps);
      else if (x == "P") { var nl2 = ps.indexOf("\n"); emit(nl2 < 0 ? ps : ps.substr(0, nl2)); }
      else if (x == "n") { if (!quiet) emit(ps); flushAppend(); var nx = next(); if (nx == null) { del = true; st.quit = true; break; } ps = nx; }
      else if (x == "N") { var nx2 = next(); if (nx2 == null) { if (!quiet) emit(ps); flushAppend(); del = true; st.quit = true; break; } ps += "\n" + nx2; }
      else if (x == "g") ps = st.hold; else if (x == "G") ps += "\n" + st.hold;
      else if (x == "h") st.hold = ps; else if (x == "H") st.hold += "\n" + ps;
      else if (x == "x") { var tt = ps; ps = st.hold; st.hold = tt; }
      else if (x == "z") ps = "";
      else if (x == "=") res.push(st.lineNo + eol);
      else if (x == "l") emit(ps.replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\n/g, "\\n") + "$");
      else if (x == "a") append.push(c.text);
      else if (x == "i") emit(c.text);
      else if (x == "c") { if (!c.a2 || !st.rangeOn[pc]) emit(c.text); del = true; break; }
      else if (x == "r") { var rf = readInput(c.file, true); if (rf != null) append.push(rf.replace(/\r?\n$/, "")); }
      else if (x == "w") writeBytes(c.file, ps + eol, true);
      else if (x == "q") { if (!quiet) emit(ps); del = true; st.quit = true; st.qcode = c.code; break; }
      else if (x == "Q") { del = true; st.quit = true; st.qcode = c.code; append = []; break; }
      else if (x == "b") { pc = c.to; continue; }
      else if (x == "t") { if (tflag) { tflag = false; pc = c.to; continue; } }
      else if (x == "T") { if (!tflag) { pc = c.to; continue; } tflag = false; }
      pc++;
    }
    if (!del && !restart && !quiet) emit(ps);
    flushAppend();
    if (restart) { li--; st.lineNo--; lines[li] = [ps, eol]; }
  }
  function flushAppend() { for (var k = 0; k < append.length; k++) emit(append[k]); append = []; }
  var r = res.join("");
  if (n && !lines[n - 1][1] && /\r?\n$/.test(r) && !st.quit) r = r.replace(/\r?\n$/, "");
  return r;
}

// ---------- cut ----------
function cut(args) {
  var g = getopt(args, { short: "b:c:f:d:sn", long: { "bytes": ["b", 1], "characters": ["c", 1], "fields": ["f", 1], "delimiter": ["d", 1],
    "only-delimited": ["s", 0], "complement": ["comp", 0], "output-delimiter": ["od", 1], "help": ["help", 0], "version": ["version", 0] } });
  var mode = null, list = null, d = "\t", only = false, comp = false, od = null, i;
  for (i = 0; i < g.o.length; i++) {
    var k = g.o[i][0], v = g.o[i][1];
    if (k == "b" || k == "c" || k == "f") { if (mode) usageError("only one list may be specified"); mode = k; list = v; }
    else if (k == "d") { v = argBytes(v); if (v.length != 1) usageError("the delimiter must be a single character"); d = v; }
    else if (k == "s") only = true; else if (k == "comp") comp = true; else if (k == "od") od = argBytes(v);
    else if (k == "help") printHelp([
      "Usage: cut OPTION... [FILE]...",
      "Print selected parts of lines from each FILE to standard output.",
      "",
      "  -b, --bytes=LIST        select only these bytes",
      "  -c, --characters=LIST   select only these characters",
      "  -d, --delimiter=DELIM   use DELIM instead of TAB for field delimiter",
      "  -f, --fields=LIST       select only these fields",
      "      --complement        complement the set of selected bytes, characters or fields",
      "  -s, --only-delimited    do not print lines not containing delimiters",
      "      --output-delimiter=STRING  use STRING as the output delimiter",
      "",
      "LIST is ranges separated by commas: N, N-, N-M, -M."]);
    else if (k == "version") printVersion();
  }
  if (!mode) usageError("you must specify a list of bytes, characters, or fields");
  var ranges = [], parts = list.split(",");
  for (i = 0; i < parts.length; i++) {
    var m = /^([0-9]*)(-?)([0-9]*)$/.exec(parts[i]);
    if (!m || (m[1] == "" && m[3] == "") || m[1] === "0") usageError(m && m[1] === "0" ? "fields and positions are numbered from 1" : "invalid byte, character or field list");
    var a = m[1] == "" ? 1 : parseInt(m[1], 10), b = m[2] ? (m[3] == "" ? 1e9 : parseInt(m[3], 10)) : a;
    if (b < a) usageError("invalid decreasing range");
    ranges.push([a, b]);
  }
  function inList(x) { var r = false; for (var q = 0; q < ranges.length; q++) if (x >= ranges[q][0] && x <= ranges[q][1]) r = true; return r != comp; }
  var files = g.rest.length ? g.rest : ["-"], status = 0;
  for (var fi = 0; fi < files.length; fi++) {
    var t = readInput(files[fi]); if (t == null) { status = 1; continue; }
    var lines = splitLines(t);
    for (var li = 0; li < lines.length; li++) {
      var s = lines[li][0], e = endOf(lines[li], lines), r;
      if (mode == "f") {
        if (s.indexOf(d) < 0) { if (!only) out(s + e); continue; }
        var fs = s.split(d), sel = [];
        for (var q = 0; q < fs.length; q++) if (inList(q + 1)) sel.push(fs[q]);
        r = sel.join(od == null ? d : od);
      } else {
        r = ""; var prev = -2;
        for (var q2 = 0; q2 < s.length; q2++) if (inList(q2 + 1)) { if (od != null && prev >= 0 && q2 != prev + 1) r += od; r += s.charAt(q2); prev = q2; }
      }
      out(r + e);
    }
  }
  return status;
}

// ---------- tr ----------
function trSet(s, isSecond) {
  var r = [], i = 0, n = s.length;
  function ch() {
    var c = s.charAt(i);
    if (c == "\\" && i + 1 < n) {
      var d = s.charAt(i + 1), m = /^[0-7]{1,3}/.exec(s.substr(i + 1));
      if (m) { i += 1 + m[0].length; return charOf(parseInt(m[0], 8) & 255); }
      i += 2;
      var esc = { n: "\n", t: "\t", r: "\r", a: "\x07", b: "\b", f: "\f", v: "\v", "\\": "\\" };
      return esc[d] != null ? esc[d] : d;
    }
    i++; return c;
  }
  while (i < n) {
    if (s.charAt(i) == "[" && s.charAt(i + 1) == ":") {
      var e = s.indexOf(":]", i + 2);
      if (e > 0) {
        var nm = s.substring(i + 2, e), cls = { alpha: /[A-Za-z]/, digit: /[0-9]/, alnum: /[0-9A-Za-z]/, upper: /[A-Z]/, lower: /[a-z]/,
          space: /[ \t\n\r\f\v]/, blank: /[ \t]/, punct: /[!-\/:-@\[-`{-~]/, print: /[\x20-\x7e]/, graph: /[\x21-\x7e]/, cntrl: /[\x00-\x1f\x7f]/, xdigit: /[0-9A-Fa-f]/ }[nm];
        if (!cls) usageError("invalid character class '" + nm + "'");
        for (var k = 0; k < 128; k++) { var cc = String.fromCharCode(k); if (cls.test(cc)) r.push(cc); }
        i = e + 2; continue;
      }
    }
    if (isSecond && s.charAt(i) == "[") {
      var mr = /^\[(\\?.)\*([0-9]*)\]/.exec(s.substr(i));
      if (mr) { var save = i; i = 0; var str = s; s = mr[1]; n = s.length; var rc = ch(); s = str; n = s.length; i = save + mr[0].length;
        var cnt = mr[2] == "" ? -1 : parseInt(mr[2], 10); if (cnt < 0) r.push({ fill: rc }); else for (var q = 0; q < cnt; q++) r.push(rc); continue; }
    }
    var a = ch();
    if (s.charAt(i) == "-" && i + 1 < n) {
      i++; var b = ch();
      if (byteOf(b) < byteOf(a)) usageError("range-endpoints of '" + a + "-" + b + "' are in reverse collating sequence order");
      for (var c = byteOf(a); c <= byteOf(b); c++) r.push(charOf(c));
      continue;
    }
    r.push(a);
  }
  return r;
}
function tr(args) {
  var g = getopt(args, { short: "cCdst", long: { "complement": ["c", 0], "delete": ["d", 0], "squeeze-repeats": ["s", 0], "truncate-set1": ["t", 0],
    "help": ["help", 0], "version": ["version", 0] } });
  var comp = false, del = false, sq = false, trunc = false, i;
  for (i = 0; i < g.o.length; i++) {
    var k = g.o[i][0];
    if (k == "c" || k == "C") comp = true; else if (k == "d") del = true; else if (k == "s") sq = true; else if (k == "t") trunc = true;
    else if (k == "help") printHelp([
      "Usage: tr [OPTION]... STRING1 [STRING2]",
      "Translate, squeeze, and/or delete characters from standard input,",
      "writing to standard output.",
      "",
      "  -c, -C, --complement    use the complement of STRING1",
      "  -d, --delete            delete characters in STRING1, do not translate",
      "  -s, --squeeze-repeats   replace each sequence of a repeated character",
      "                          that is listed in the last specified STRING with",
      "                          a single occurrence of that character",
      "  -t, --truncate-set1     first truncate STRING1 to length of STRING2",
      "",
      "STRINGs use \\n \\t \\\\ \\NNN, CHAR1-CHAR2, [CHAR*REPEAT] and [:alpha:] and the other classes."]);
    else if (k == "version") printVersion();
  }
  var a = g.rest;
  var need = del && sq ? 2 : (del || (sq && a.length < 2)) ? 1 : 2;
  if (a.length < need) usageError(a.length == 0 ? "missing operand" : "missing operand after '" + a[a.length - 1] + "'");
  if (a.length > need) usageError("extra operand '" + a[need] + "'");
  var s1 = trSet(argBytes(a[0]), false), s2 = a.length > 1 ? trSet(argBytes(a[1]), true) : null;
  var in1 = {};
  for (i = 0; i < s1.length; i++) in1[s1[i]] = true;
  if (comp) { var c1 = []; for (i = 0; i < 256; i++) { var ch = charOf(i); if (!in1[ch]) c1.push(ch); } s1 = c1; in1 = {}; for (i = 0; i < s1.length; i++) in1[s1[i]] = true; }
  var map = null;
  if (s2 && !del) {
    var fixed = [], fill = null;
    for (i = 0; i < s2.length; i++) if (typeof s2[i] == "object") fill = s2[i].fill; else fixed.push(s2[i]);
    if (fill != null) { var need2 = s1.length - fixed.length, out2 = []; for (i = 0; i < s2.length; i++) if (typeof s2[i] == "object") { for (var q = 0; q < need2; q++) out2.push(fill); } else out2.push(s2[i]); s2 = out2; }
    if (trunc && s1.length > s2.length) s1 = s1.slice(0, s2.length);
    if (!s2.length) usageError("when not truncating set1, string2 must be non-empty");
    map = {};
    for (i = 0; i < s1.length; i++) map[s1[i]] = s2[Math.min(i, s2.length - 1)];
  }
  var sqSet = {};
  if (sq) { var last = s2 && !del || (s2 && del) ? s2 : s1; for (i = 0; i < last.length; i++) sqSet[typeof last[i] == "object" ? last[i].fill : last[i]] = true; }
  var t = readStdin(), r = [], prev = null;
  for (i = 0; i < t.length; i++) {
    var c = t.charAt(i);
    if (del && in1[c]) continue;
    if (map && map[c] != null) c = map[c];
    if (sq && sqSet[c] && prev === c) continue;
    r.push(c); prev = c;
  }
  out(r.join(""));
  return 0;
}

// ---------- sort ----------
function sort(args) {
  var g = getopt(args, { short: "bcCdfghiMnrRsk:t:o:uVz", long: { "ignore-leading-blanks": ["b", 0], "check": ["c", 2], "dictionary-order": ["d", 0],
    "ignore-case": ["f", 0], "general-numeric-sort": ["g", 0], "human-numeric-sort": ["h", 0], "ignore-nonprinting": ["i", 0], "numeric-sort": ["n", 0],
    "reverse": ["r", 0], "stable": ["s", 0], "key": ["k", 1], "field-separator": ["t", 1], "output": ["o", 1], "unique": ["u", 0],
    "version-sort": ["V", 0], "month-sort": ["M", 0], "help": ["help", 0], "version": ["version", 0] } });
  var gl = { b: false, d: false, f: false, n: false, g: false, h: false, r: false, V: false, M: false }, keys = [], sep = null, outf = null, uniq = false, stable = false, check = false, i;
  for (i = 0; i < g.o.length; i++) {
    var k = g.o[i][0], v = g.o[i][1];
    if (gl[k] != null) gl[k] = true; else if (k == "i") {}
    else if (k == "c" || k == "C") check = true; else if (k == "s") stable = true; else if (k == "u") uniq = true;
    else if (k == "t") { v = argBytes(v); if (v.length != 1) usageError("multi-character tab '" + v + "'", 2); sep = v; }
    else if (k == "o") outf = v;
    else if (k == "k") {
      var m = /^([0-9]+)(?:\.([0-9]+))?([bdfghnrMV]*)(?:,([0-9]+)(?:\.([0-9]+))?([bdfghnrMV]*))?$/.exec(v);
      if (!m || m[1] == "0") usageError("invalid number at field start: invalid count at start of '" + v + "'", 2);
      var kf = {}; var opts = (m[3] || "") + (m[6] || "");
      for (var q = 0; q < opts.length; q++) kf[opts.charAt(q)] = true;
      keys.push({ f1: parseInt(m[1], 10), c1: m[2] ? parseInt(m[2], 10) : 1, f2: m[4] ? parseInt(m[4], 10) : 0, c2: m[5] ? parseInt(m[5], 10) : 0, o: kf, own: opts.length > 0 });
    }
    else if (k == "help") printHelp([
      "Usage: sort [OPTION]... [FILE]...",
      "Write sorted concatenation of all FILE(s) to standard output.",
      "",
      "  -b, --ignore-leading-blanks  ignore leading blanks",
      "  -d, --dictionary-order      consider only blanks and alphanumeric characters",
      "  -f, --ignore-case           fold lower case to upper case characters",
      "  -g, --general-numeric-sort  compare according to general numerical value",
      "  -h, --human-numeric-sort    compare human readable numbers (e.g., 2K 1G)",
      "  -M, --month-sort            compare (unknown) < 'JAN' < ... < 'DEC'",
      "  -n, --numeric-sort          compare according to string numerical value",
      "  -r, --reverse               reverse the result of comparisons",
      "  -V, --version-sort          natural sort of (version) numbers within text",
      "  -c, --check                 check for sorted input; do not sort",
      "  -k, --key=KEYDEF            sort via a key; KEYDEF gives location and type",
      "  -o, --output=FILE           write result to FILE instead of standard output",
      "  -s, --stable                stabilize sort by disabling last-resort comparison",
      "  -t, --field-separator=SEP   use SEP instead of non-blank to blank transition",
      "  -u, --unique                output only the first of an equal run",
      "",
      "KEYDEF is F[.C][OPTS][,F[.C][OPTS]]. Lines compare byte by byte, as with LC_ALL=C."]);
    else if (k == "version") printVersion();
  }
  if (!keys.length) keys.push({ f1: 1, c1: 1, f2: 0, c2: 0, o: {}, own: false });
  for (i = 0; i < keys.length; i++) if (!keys[i].own) for (var gk in gl) if (gl[gk]) keys[i].o[gk] = true;
  var files = g.rest.length ? g.rest : ["-"], lines = [], status = 0;
  for (i = 0; i < files.length; i++) { var t = readInput(files[i]); if (t == null) { Quit(2); } var ls = splitLines(t); for (var q2 = 0; q2 < ls.length; q2++) lines.push(ls[q2]); }
  var eol = eolOf(lines);
  function fields(s) {
    var r = [], i2;
    if (sep != null) { var p = s.split(sep), pos = 0; for (i2 = 0; i2 < p.length; i2++) { r.push([pos, pos + p[i2].length]); pos += p[i2].length + 1; } return r; }
    var re = /[ \t]*[^ \t]+/g, m2; while ((m2 = re.exec(s)) != null) r.push([m2.index, m2.index + m2[0].length]);
    return r;
  }
  function keyText(s, k) {
    if (k.f1 == 1 && k.c1 == 1 && !k.f2) return k.o.b ? s.replace(/^[ \t]+/, "") : s;
    var f = fields(s);
    if (k.f1 > f.length) return "";
    var st0 = f[k.f1 - 1][0], seg = s.substring(st0, f[k.f1 - 1][1]);
    if (k.o.b || (sep == null && k.c1 > 1)) { var lead = /^[ \t]*/.exec(seg)[0].length; if (k.o.b) st0 += lead; else st0 += lead; }
    st0 += k.c1 - 1;
    var en = s.length;
    if (k.f2) { if (k.f2 <= f.length) en = k.c2 ? f[k.f2 - 1][0] + (sep == null ? /^[ \t]*/.exec(s.substring(f[k.f2 - 1][0]))[0].length : 0) + k.c2 : f[k.f2 - 1][1]; }
    if (en < st0) return "";
    return s.substring(st0, en);
  }
  var MON = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
  function numVal(t, human) {
    var m3 = /^[ \t]*(-?[0-9]*\.?[0-9]+)([KMGTPEZY]?)/i.exec(t);
    if (!m3) return 0;
    var v2 = parseFloat(m3[1]);
    if (human && m3[2]) v2 *= Math.pow(1024, " KMGTPEZY".indexOf(m3[2].toUpperCase()));
    return v2;
  }
  function verCmp(a, b) {
    var ra = a.match(/[0-9]+|[^0-9]+/g) || [], rb = b.match(/[0-9]+|[^0-9]+/g) || [];
    for (var j = 0; j < ra.length && j < rb.length; j++) {
      var x = ra[j], y = rb[j];
      if (/^[0-9]/.test(x) && /^[0-9]/.test(y)) { var d = parseInt(x, 10) - parseInt(y, 10); if (d) return d < 0 ? -1 : 1; }
      else if (x != y) return x < y ? -1 : 1;
    }
    return ra.length - rb.length;
  }
  function cmpKey(a, b, k) {
    var x = keyText(a, k), y = keyText(b, k), o = k.o, r;
    if (o.n || o.g || o.h) { var dx = numVal(x, o.h), dy = numVal(y, o.h); r = dx < dy ? -1 : dx > dy ? 1 : 0; }
    else if (o.M) { var mx = MON[x.replace(/^[ \t]+/, "").substr(0, 3).toUpperCase()] || 0, my = MON[y.replace(/^[ \t]+/, "").substr(0, 3).toUpperCase()] || 0; r = mx - my; }
    else if (o.V) r = verCmp(x, y);
    else {
      if (o.d) { x = x.replace(/[^ \tA-Za-z0-9]/g, ""); y = y.replace(/[^ \tA-Za-z0-9]/g, ""); }
      if (o.f) { x = x.toUpperCase(); y = y.toUpperCase(); }
      r = x < y ? -1 : x > y ? 1 : 0;
    }
    return o.r ? -r : r;
  }
  function cmpKeys(a, b) { for (var j = 0; j < keys.length; j++) { var r = cmpKey(a, b, keys[j]); if (r) return r; } return 0; }
  function cmp(a, b) {
    var r = cmpKeys(a[0], b[0]); if (r || stable || uniq) return r;
    r = a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; return gl.r ? -r : r;
  }
  if (check) {
    for (i = 1; i < lines.length; i++) { var c = cmp(lines[i - 1], lines[i]); if (c > 0 || (uniq && c == 0)) { warn((files[0] == "-" ? "-" : files[0]) + ":" + (i + 1) + ": disorder: " + lines[i][0]); return 1; } }
    return 0;
  }
  // merge sort: stable
  function msort(a) {
    if (a.length < 2) return a;
    var mid = a.length >> 1, l = msort(a.slice(0, mid)), r2 = msort(a.slice(mid)), res = [], x = 0, y = 0;
    while (x < l.length && y < r2.length) res.push(cmp(l[x], r2[y]) <= 0 ? l[x++] : r2[y++]);
    while (x < l.length) res.push(l[x++]); while (y < r2.length) res.push(r2[y++]);
    return res;
  }
  var sorted = msort(lines), buf = [];
  for (i = 0; i < sorted.length; i++) {
    if (uniq && i > 0 && cmpKeys(sorted[i - 1][0], sorted[i][0]) == 0) continue;
    buf.push(sorted[i][0] + eol);
  }
  if (outf) writeBytes(outf, buf.join(""), false); else out(buf.join(""));
  return status;
}

// ---------- uniq ----------
function uniq(args) {
  var g = getopt(args, { short: "cdDuif:s:w:z", num: false, long: { "count": ["c", 0], "repeated": ["d", 0], "all-repeated": ["D", 2], "unique": ["u", 0],
    "ignore-case": ["i", 0], "skip-fields": ["f", 1], "skip-chars": ["s", 1], "check-chars": ["w", 1], "help": ["help", 0], "version": ["version", 0] } });
  var cnt = false, dup = false, all = false, onlyU = false, ic = false, sf = 0, sc = 0, w = -1, i;
  for (i = 0; i < g.o.length; i++) {
    var k = g.o[i][0], v = g.o[i][1];
    if (k == "c") cnt = true; else if (k == "d") dup = true; else if (k == "D") all = true; else if (k == "u") onlyU = true; else if (k == "i") ic = true;
    else if (k == "f") sf = num(v, "number of fields to skip"); else if (k == "s") sc = num(v, "number of bytes to skip"); else if (k == "w") w = num(v, "number of bytes to compare");
    else if (k == "help") printHelp([
      "Usage: uniq [OPTION]... [INPUT [OUTPUT]]",
      "Filter adjacent matching lines from INPUT (or standard input),",
      "writing to OUTPUT (or standard output).",
      "",
      "  -c, --count           prefix lines by the number of occurrences",
      "  -d, --repeated        only print duplicate lines, one for each group",
      "  -D, --all-repeated    print all duplicate lines",
      "  -f, --skip-fields=N   avoid comparing the first N fields",
      "  -i, --ignore-case     ignore differences in case when comparing",
      "  -s, --skip-chars=N    avoid comparing the first N characters",
      "  -u, --unique          only print unique lines",
      "  -w, --check-chars=N   compare no more than N characters in lines"]);
    else if (k == "version") printVersion();
  }
  if (g.rest.length > 2) usageError("extra operand '" + g.rest[2] + "'");
  var t = readInput(g.rest.length ? g.rest[0] : "-"); if (t == null) return 1;
  var lines = splitLines(t), eol = eolOf(lines), res = [];
  function key(s) {
    for (var j = 0; j < sf; j++) s = s.replace(/^[ \t]*[^ \t]+/, "");
    s = s.substr(sc); if (w >= 0) s = s.substr(0, w);
    return ic ? s.toLowerCase() : s;
  }
  var gi = 0;
  while (gi < lines.length) {
    var gj = gi + 1, kk = key(lines[gi][0]);
    while (gj < lines.length && key(lines[gj][0]) == kk) gj++;
    var n = gj - gi;
    if (all) { if (n > 1) for (var q = gi; q < gj; q++) res.push(lines[q][0] + eol); }
    else if ((dup && n > 1) || (onlyU && n == 1) || (!dup && !onlyU)) {
      res.push((cnt ? padL(n, 7) + " " : "") + lines[gi][0] + eol);
    }
    gi = gj;
  }
  if (g.rest.length > 1) writeBytes(g.rest[1], res.join(""), false); else out(res.join(""));
  return 0;
}

// ---------- wc ----------
function wc(args) {
  var g = getopt(args, { short: "clmwL", long: { "bytes": ["c", 0], "lines": ["l", 0], "chars": ["m", 0], "words": ["w", 0], "max-line-length": ["L", 0],
    "help": ["help", 0], "version": ["version", 0] } });
  var want = {}, any = false, i;
  for (i = 0; i < g.o.length; i++) {
    var k = g.o[i][0];
    if ("clmwL".indexOf(k) >= 0) { want[k] = true; any = true; }
    else if (k == "help") printHelp([
      "Usage: wc [OPTION]... [FILE]...",
      "Print newline, word, and byte counts for each FILE, and a total line if",
      "more than one FILE is specified.",
      "",
      "  -c, --bytes            print the byte counts",
      "  -m, --chars            print the character counts (UTF-8 when the text is UTF-8)",
      "  -l, --lines            print the newline counts",
      "  -L, --max-line-length  print the maximum display width",
      "  -w, --words            print the word counts"]);
    else if (k == "version") printVersion();
  }
  if (!any) want = { l: true, w: true, c: true };
  var order = ["l", "w", "m", "c", "L"], files = g.rest.length ? g.rest : ["-"], rows = [], tot = { l: 0, w: 0, m: 0, c: 0, L: 0 }, status = 0;
  for (i = 0; i < files.length; i++) {
    var t = readInput(files[i]); if (t == null) { status = 1; continue; }
    var r = { name: files[i] == "-" && !g.rest.length ? "" : files[i], l: 0, w: 0, m: 0, c: t.length, L: 0 };
    for (var j = 0; j < t.length; j++) if (t.charCodeAt(j) == 10) r.l++;
    var ws = t.match(/[^ \t\r\n\f\v]+/g); r.w = ws ? ws.length : 0;
    var u8 = true, need = 0, lead = 0;
    for (var j1 = 0; j1 < t.length && u8; j1++) {
      var by = byteOf(t.charAt(j1));
      if (need) { if (by < 0x80 || by > 0xbf) u8 = false; need--; }
      else if (by >= 0xc2 && by <= 0xdf) need = 1; else if (by >= 0xe0 && by <= 0xef) need = 2; else if (by >= 0xf0 && by <= 0xf4) need = 3;
      else if (by >= 0x80) u8 = false;
    }
    if (need) u8 = false;
    r.m = 0; for (var j2 = 0; j2 < t.length; j2++) { var byte = byteOf(t.charAt(j2)); if (!u8 || byte < 0x80 || byte >= 0xc0) r.m++; }
    var ls = t.split("\n"); for (var j3 = 0; j3 < ls.length; j3++) { var ln = ls[j3].replace(/\r$/, "").replace(/\t/g, "        ").length; if (ln > r.L) r.L = ln; }
    rows.push(r);
    tot.l += r.l; tot.w += r.w; tot.m += r.m; tot.c += r.c; if (r.L > tot.L) tot.L = r.L;
  }
  if (rows.length > 1) { tot.name = "total"; rows.push(tot); }
  var cols = []; for (i = 0; i < order.length; i++) if (want[order[i]]) cols.push(order[i]);
  var width = 1;
  if (cols.length > 1 || rows.length > 1) { for (i = 0; i < rows.length; i++) for (var q = 0; q < cols.length; q++) width = Math.max(width, ("" + rows[i][cols[q]]).length); if (!g.rest.length) width = Math.max(width, 7); }
  for (i = 0; i < rows.length; i++) {
    var parts = []; for (var q2 = 0; q2 < cols.length; q2++) parts.push(padL(rows[i][cols[q2]], width));
    out(parts.join(" ") + (rows[i].name ? " " + nameBytes(rows[i].name) : "") + "\r\n");
  }
  return status;
}

// ---------- head and tail ----------
function headTail(args, isTail) {
  var g = getopt(args, { short: "n:c:qvf", num: true, long: { "lines": ["n", 1], "bytes": ["c", 1], "quiet": ["q", 0], "silent": ["q", 0],
    "verbose": ["v", 0], "follow": ["f", 0], "help": ["help", 0], "version": ["version", 0] } });
  var cnt = 10, bytes = false, fromStart = false, neg = false, hdr = null, i;
  function parseCount(v) {
    var m = /^([+-]?)([0-9]+)([bkKmMgG]?B?)?$/.exec(v);
    if (!m) usageError("invalid number of " + (bytes ? "bytes" : "lines") + ": '" + v + "'");
    var mult = { "": 1, b: 512, k: 1024, K: 1024, m: 1048576, M: 1048576, g: 1073741824, G: 1073741824 }[(m[3] || "").replace("B", "")] || 1;
    fromStart = m[1] == "+"; neg = m[1] == "-";
    return parseInt(m[2], 10) * mult;
  }
  for (i = 0; i < g.o.length; i++) {
    var k = g.o[i][0], v = g.o[i][1];
    if (k == "n") { bytes = false; cnt = parseCount(v); }
    else if (k == "c") { bytes = true; cnt = parseCount(v); }
    else if (k == "NUM") { bytes = false; cnt = parseInt(v, 10); fromStart = false; neg = false; }
    else if (k == "q") hdr = false; else if (k == "v") hdr = true;
    else if (k == "f") usageError("--follow is not supported");
    else if (k == "help") printHelp(isTail ? [
      "Usage: tail [OPTION]... [FILE]...",
      "Print the last 10 lines of each FILE to standard output.",
      "",
      "  -c, --bytes=[+]NUM       output the last NUM bytes; or use -c +NUM to",
      "                           output starting with byte NUM of each file",
      "  -n, --lines=[+]NUM       output the last NUM lines, instead of the last 10;",
      "                           or use -n +NUM to skip NUM-1 lines at the start",
      "  -q, --quiet, --silent    never output headers giving file names",
      "  -v, --verbose            always output headers giving file names"] : [
      "Usage: head [OPTION]... [FILE]...",
      "Print the first 10 lines of each FILE to standard output.",
      "",
      "  -c, --bytes=[-]NUM       print the first NUM bytes of each file;",
      "                           with the leading '-', print all but the last",
      "                           NUM bytes of each file",
      "  -n, --lines=[-]NUM       print the first NUM lines instead of the first 10;",
      "                           with the leading '-', print all but the last",
      "                           NUM lines of each file",
      "  -q, --quiet, --silent    never print headers giving file names",
      "  -v, --verbose            always print headers giving file names"]);
    else if (k == "version") printVersion();
  }
  var files = g.rest.length ? g.rest : ["-"], status = 0;
  if (hdr == null) hdr = files.length > 1;
  for (var fi = 0; fi < files.length; fi++) {
    var t = readInput(files[fi]);
    if (t == null) { status = 1; continue; }
    if (hdr) out((fi > 0 ? "\r\n" : "") + "==> " + (files[fi] == "-" ? "standard input" : nameBytes(files[fi])) + " <==\r\n");
    if (bytes) {
      if (isTail) out(fromStart ? t.substr(Math.max(cnt - 1, 0)) : t.substr(Math.max(t.length - cnt, 0)));
      else out(neg ? t.substr(0, Math.max(t.length - cnt, 0)) : t.substr(0, cnt));
      continue;
    }
    var lines = splitLines(t), from = 0, to = lines.length;
    if (isTail) from = fromStart ? Math.max(cnt - 1, 0) : Math.max(lines.length - cnt, 0);
    else to = neg ? Math.max(lines.length - cnt, 0) : Math.min(cnt, lines.length);
    for (var li = from; li < to; li++) out(lines[li][0] + lines[li][1]);
  }
  return status;
}

// ---------- tee ----------
function tee(args) {
  var g = getopt(args, { short: "aip", long: { "append": ["a", 0], "ignore-interrupts": ["i", 0], "output-error": ["p", 2], "help": ["help", 0], "version": ["version", 0] } });
  var app = false, i;
  for (i = 0; i < g.o.length; i++) {
    var k = g.o[i][0];
    if (k == "a") app = true;
    else if (k == "help") printHelp([
      "Usage: tee [OPTION]... [FILE]...",
      "Copy standard input to each FILE, and also to standard output.",
      "",
      "  -a, --append              append to the given FILEs, do not overwrite",
      "  -i, --ignore-interrupts   accepted; no effect"]);
    else if (k == "version") printVersion();
  }
  var t = readStdin(), status = 0;
  for (i = 0; i < g.rest.length; i++) {
    try { writeBytes(g.rest[i], t, app); } catch (e) { warn(g.rest[i] + ": Permission denied"); status = 1; }
  }
  out(t);
  return status;
}

// ---------- cat ----------
function cat(args) {
  var g = getopt(args, { short: "AbeEnstTuv", long: { "show-all": ["A", 0], "number-nonblank": ["b", 0], "show-ends": ["E", 0], "number": ["n", 0],
    "squeeze-blank": ["s", 0], "show-tabs": ["T", 0], "show-nonprinting": ["v", 0], "help": ["help", 0], "version": ["version", 0] } });
  var nb = false, nn = false, ends = false, tabs = false, np = false, sq = false, i;
  for (i = 0; i < g.o.length; i++) {
    var k = g.o[i][0];
    if (k == "A") { np = ends = tabs = true; } else if (k == "b") nb = true; else if (k == "e") { np = ends = true; } else if (k == "E") ends = true;
    else if (k == "n") nn = true; else if (k == "s") sq = true; else if (k == "t") { np = tabs = true; } else if (k == "T") tabs = true; else if (k == "v") np = true;
    else if (k == "help") printHelp([
      "Usage: cat [OPTION]... [FILE]...",
      "Concatenate FILE(s) to standard output.",
      "",
      "  -A, --show-all           equivalent to -vET",
      "  -b, --number-nonblank    number nonempty output lines, overrides -n",
      "  -e                       equivalent to -vE",
      "  -E, --show-ends          display $ at end of each line",
      "  -n, --number             number all output lines",
      "  -s, --squeeze-blank      suppress repeated empty output lines",
      "  -t                       equivalent to -vT",
      "  -T, --show-tabs          display TAB characters as ^I",
      "  -u                       (ignored)",
      "  -v, --show-nonprinting   use ^ and M- notation, except for LFD and TAB",
      "",
      "With no FILE, or when FILE is -, read standard input."]);
    else if (k == "version") printVersion();
  }
  var files = g.rest.length ? g.rest : ["-"], status = 0, plain = !nb && !nn && !ends && !tabs && !np && !sq, n = 0, lastBlank = false;
  function vis(s) {
    var r = "";
    for (var j = 0; j < s.length; j++) {
      var b = byteOf(s.charAt(j)), m = "";
      if (b == 9 && !tabs) { r += "\t"; continue; }
      if (b >= 128 && np) { m = "M-"; b -= 128; }
      if (np || (b == 9 && tabs)) {
        if (b < 32) { r += m + "^" + String.fromCharCode(b + 64); continue; }
        if (b == 127) { r += m + "^?"; continue; }
        r += m + String.fromCharCode(b); continue;
      }
      r += s.charAt(j);
    }
    return r;
  }
  for (var fi = 0; fi < files.length; fi++) {
    var t = readInput(files[fi]);
    if (t == null) { status = 1; continue; }
    if (plain) { out(t); continue; }
    var lines = splitLines(t);
    for (var li = 0; li < lines.length; li++) {
      var body = lines[li][0], e = lines[li][1], cr = e == "\r\n";
      var blank = body == "";
      if (sq && blank && lastBlank) continue;
      lastBlank = blank;
      var pre = "";
      if ((nb && !blank) || (nn && !nb)) pre = padL(++n, 6) + "\t";
      var shown = np || tabs ? vis(body) : body;
      if (np && cr) shown += "^M";
      out(pre + shown + (ends ? "$" : "") + (np && cr ? "\n" : e));
    }
  }
  return status;
}

// ---------- main ----------
function main(cmd) {
  jsMain(cmd, { cat: cat, grep: grep, sed: sed, cut: cut, tr: tr, sort: sort, uniq: uniq, wc: wc,
    head: function (a) { return headTail(a, false); }, tail: function (a) { return headTail(a, true); }, tee: tee }, cmd == "grep" ? 2 : 1);
}
