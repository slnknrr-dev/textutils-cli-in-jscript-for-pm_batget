# textutils

cat, grep, sed, cut, tr, sort, uniq, wc, head, tail and tee for Windows, with GNU options and messages, written in JScript.

[![release](https://img.shields.io/github/v/release/slnknrr-dev/textutils-cli-in-jscript-for-pm_batget?label=release&color=008b8b)](https://github.com/slnknrr-dev/textutils-cli-in-jscript-for-pm_batget/releases/latest)
[![CI](https://github.com/slnknrr-dev/textutils-cli-in-jscript-for-pm_batget/actions/workflows/release.yml/badge.svg)](https://github.com/slnknrr-dev/textutils-cli-in-jscript-for-pm_batget/actions/workflows/release.yml)
[![banix](https://img.shields.io/badge/part_of-banix-30d5c8)](https://github.com/slnknrr-dev/banix-system-in-batchfile-for-sysadmin)
[![license](https://img.shields.io/badge/license-MIT-008b8b)](LICENSE.md)

| field | value |
|---|---|
| kind | cli |
| version | 0.3.1 |
| category | system |
| bin | `cat` `cut` `grep` `head` `sed` `sort` `tail` `tee` `tr` `uniq` `wc` |
| src | `textutils.js` `textutils.wsf` |
| depends | `jslib` |
| license | MIT |

![textutils in cmd.exe: a web log counted with cut, sort and uniq, failed requests found with grep, a setting changed with sed](demo/textutils.svg)

<sub>Real output. CI installs the release with batget, runs [demo/textutils.txt](demo/textutils.txt) and draws what the console printed; a line that fails stops the build.</sub>

Everything runs on Windows Script Host, which every Windows has: no PowerShell, no .NET, no installer. `src/textutils.js` holds all eleven commands, on [jslib][]. batget installs the sources together with jslib; CI also packs each command with [batpak][] into one `.bat` file for use without banix; the packs share one cache in `%LOCALAPPDATA%\batpak\textutils\<version>`.

A package of [banix](https://github.com/slnknrr-dev/banix-system-in-batchfile-for-sysadmin), a Unix-like userland for Windows written in batch.

## Who it is for

- **Administrators who think in Linux.** The pipelines you type on a server work the same way on a Windows box: same options, same messages, same exit codes.
- **Locked-down machines.** No administrator rights, no WSL, PowerShell restricted by policy: Windows Script Host is still there, and textutils needs nothing else.
- **Old and minimal Windows.** Server Core and older releases, where installing Git for Windows or MSYS2 is not an option.
- **Scripts you carry around.** Each command also comes as one `.bat` file: copy it next to a script and it runs.

## Recipes

Count the requests of a web log by status code:

```bat
cut -d " " -f 9 access.log | sort | uniq -c | sort -rn
```

Find every failed request, with its line number:

```bat
grep -nE " [45][0-9]{2} [0-9]+$" access.log
```

Change a setting in place and keep a backup; for several files, let `for` expand the wildcard (`%%f` in a batch file):

```bat
sed -i.bak "s/^debug = true/debug = false/" app.ini
for %f in (*.ini) do sed -i.bak "s/^debug = true/debug = false/" "%f"
```

Search a source tree:

```bat
grep -rn --include=*.cmd "goto :eof" .
```

A column of a CSV file, counted:

```bat
cut -d , -f 3 users.csv | tail -n +2 | sort | uniq -c
```

Filter what Windows commands print:

```bat
ipconfig | grep -i "IPv4" | cut -d : -f 2
tasklist /fo csv /nh | cut -d , -f 1 | sort | uniq -c | sort -rn | head -n 5
netstat -an | grep LISTENING
```

In a batch file, start each command with `call` (`call grep ...`): the commands are `.bat` files, and without `call` the script would not come back from them. Inside a pipeline, `call` is not needed.

## Why not something else

| | textutils | `findstr`, `sort`, `more` | PowerShell | Git Bash, MSYS2, Cygwin | WSL |
|---|---|---|---|---|---|
| GNU options and messages | yes | no | no | yes | yes |
| needs an install | no | no | no | yes | yes, and admin rights |
| works where only `cmd.exe` is allowed | yes | yes | no | no | no |
| one file per command | yes | yes | no | no | no |
| speed on big files | slow | fast | middle | fast | fast |

When the machine already has Git Bash or WSL, use them. textutils is for the machines where you cannot.

## Commands

| command | options | manual |
|---|---|---|
| `cat` | `-A -b -e -E -n -s -t -T -v` | [GNU][cat] |
| `grep` | `-E -F -G -e -f -i -v -w -x -c -l -L -n -h -H -o -q -s -m -A -B -C -r`, `--include`, `--exclude`, `--exclude-dir`; exit codes 0, 1, 2 | [GNU][grep] |
| `sed` | `-n -e -f -E -r -s -i[SUFFIX]`; commands `s y d D p P n N g G h H x z a i c = l q Q r w b t T : { } !`; addresses `N`, `$`, `/re/`, `\cREc`, `first~step`, `a,b`, `a,+N`, `a,~N`, `0,/re/`; `s` flags `g p N I w`, `\U \L \u \l \E` in the replacement | [GNU][sed] |
| `cut` | `-b -c -f -d -s`, `--complement`, `--output-delimiter` | [GNU][cut] |
| `tr` | `-c -d -s -t`; ranges, `\NNN`, `[:class:]`, `[c*n]` | [GNU][tr] |
| `sort` | `-b -d -f -g -h -M -n -r -V -k -t -o -s -u -c` | [GNU][sort] |
| `uniq` | `-c -d -D -u -i -f -s -w` | [GNU][uniq] |
| `wc` | `-l -w -c -m -L` | [GNU][wc] |
| `head`, `tail` | `-n [+-]NUM`, `-c [+-]NUM`, `-NUM`, `-q -v` | [GNU][head], [GNU][tail] |
| `tee` | `-a` | [GNU][tee] |

Every command has `--help` and `--version`. The manuals are those of GNU grep, GNU sed and GNU coreutils; what textutils does not have is listed above and under Limitations.

## Text

- Text is bytes, as with `LC_ALL=C`: files keep their encoding and line ends, UTF-8 and ANSI alike, and `-i` folds only ASCII letters. `wc -m` counts UTF-8 characters when the text is UTF-8.
- Patterns, replacements and sets typed on the command line become UTF-8 bytes; set `BANIX_CHARSET` (for example `windows-1251`) for files in another encoding.
- Quotes reach the command as typed: `grep "\"id\": 7" data.json`.
- A line without an end keeps none; new lines get the end the input uses.

## Limitations

- Output is written when the command ends, not line by line, and `tail -f` is not there.
- File names are taken as written: `*.ini` is not expanded. Use `for`, or `grep -r --include=*.ini`.
- `sort` compares bytes, not the rules of a language. With `.babin` first on `PATH`, `sort` hides the `sort` of Windows.
- Each run starts Windows Script Host and takes about half a second.

## Install

```bat
batget install textutils
```

Without banix, download the `.bat` files from the [latest release](https://github.com/slnknrr-dev/textutils-cli-in-jscript-for-pm_batget/releases/latest) and put them on `PATH`.

## Status

Works. The test in `test/` runs in CI against the sources and against the packs; the demo runs against the release.

## License

MIT, see [LICENSE.md](LICENSE.md). По-русски: [README_RU.md](README_RU.md).

[batpak]: https://github.com/slnknrr-dev/batpak-cli-in-batchfile-for-pm_batget
[jslib]: https://github.com/slnknrr-dev/jslib-lib-in-jscript-for-pm_batget
[grep]: https://www.gnu.org/software/grep/manual/grep.html
[sed]: https://www.gnu.org/software/sed/manual/sed.html
[cat]: https://www.gnu.org/software/coreutils/manual/html_node/cat-invocation.html
[cut]: https://www.gnu.org/software/coreutils/manual/html_node/cut-invocation.html
[tr]: https://www.gnu.org/software/coreutils/manual/html_node/tr-invocation.html
[sort]: https://www.gnu.org/software/coreutils/manual/html_node/sort-invocation.html
[uniq]: https://www.gnu.org/software/coreutils/manual/html_node/uniq-invocation.html
[wc]: https://www.gnu.org/software/coreutils/manual/html_node/wc-invocation.html
[head]: https://www.gnu.org/software/coreutils/manual/html_node/head-invocation.html
[tail]: https://www.gnu.org/software/coreutils/manual/html_node/tail-invocation.html
[tee]: https://www.gnu.org/software/coreutils/manual/html_node/tee-invocation.html
