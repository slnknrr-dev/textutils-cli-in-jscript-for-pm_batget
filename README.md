# textutils

cat, grep, sed, cut, tr, sort, uniq, wc, head, tail and tee for Windows, with GNU options and messages, written in JScript.

| field | value |
|---|---|
| kind | cli |
| version | 0.3.1 |
| category | system |
| bin | `cat` `cut` `grep` `head` `sed` `sort` `tail` `tee` `tr` `uniq` `wc` |
| src | `textutils.js` `textutils.wsf` |
| depends | `jslib` |
| license | MIT |

```bat
grep -rn --include=*.cmd "goto :eof" .
type access.log | grep -E " (4|5)[0-9][0-9] " | cut -d " " -f 1 | sort | uniq -c | sort -rn | head
sed -i.bak "s/\(version = \)[0-9.]*/\10.2.0/" setup.cfg
tr -s " " < report.txt | wc -w
```

Everything runs on Windows Script Host, which every Windows has: no PowerShell, no .NET. `src/textutils.js` holds all eleven commands, on [jslib][]. batget installs the sources together with jslib; CI also packs each command with [batpak][] into one `.bat` file for use without banix; the packs share one cache in `%LOCALAPPDATA%\batpak\textutils\<version>`.

A package of [banix](https://github.com/slnknrr-dev/banix-system-in-batchfile-for-sysadmin), a Unix-like userland for Windows written in batch.

## Commands

| command | options |
|---|---|
| `cat` | `-A -b -e -E -n -s -t -T -v` |
| `grep` | `-E -F -G -e -f -i -v -w -x -c -l -L -n -h -H -o -q -s -m -A -B -C -r`, `--include`, `--exclude`, `--exclude-dir`; exit codes 0, 1, 2 |
| `sed` | `-n -e -f -E -r -s -i[SUFFIX]`; commands `s y d D p P n N g G h H x z a i c = l q Q r w b t T : { } !`; addresses `N`, `$`, `/re/`, `\cREc`, `first~step`, `a,b`, `a,+N`, `a,~N`, `0,/re/`; `s` flags `g p N I w`, `\U \L \u \l \E` in the replacement |
| `cut` | `-b -c -f -d -s`, `--complement`, `--output-delimiter` |
| `tr` | `-c -d -s -t`; ranges, `\NNN`, `[:class:]`, `[c*n]` |
| `sort` | `-b -d -f -g -h -M -n -r -V -k -t -o -s -u -c` |
| `uniq` | `-c -d -D -u -i -f -s -w` |
| `wc` | `-l -w -c -m -L` |
| `head`, `tail` | `-n [+-]NUM`, `-c [+-]NUM`, `-NUM`, `-q -v` |
| `tee` | `-a` |

Every command has `--help` and `--version`.

## Text

- Text is bytes, as with `LC_ALL=C`: files keep their encoding and line ends, UTF-8 and ANSI alike, and `-i` folds only ASCII letters. `wc -m` counts UTF-8 characters when the text is UTF-8.
- Patterns, replacements and sets typed on the command line become UTF-8 bytes; set `BANIX_CHARSET` (for example `windows-1251`) for files in another encoding.
- Quotes reach the command as typed: `grep "\"id\": 7" data.json`.
- A line without an end keeps none; new lines get the end the input uses.

## Limitations

- Output is written when the command ends, not line by line, and `tail -f` is not there.
- `sort` compares bytes, not the rules of a language. With `.babin` first on `PATH`, `sort` hides the `sort` of Windows.
- Each run starts Windows Script Host and takes about half a second.

## Install

```bat
batget install textutils
```

Without banix, download the `.bat` files from the [latest release](https://github.com/slnknrr-dev/textutils-cli-in-jscript-for-pm_batget/releases/latest) and put them on `PATH`.

## Status

Works. The test in `test/` runs in CI against the sources and against the packs.

## License

MIT, see [LICENSE.md](LICENSE.md). По-русски: [README_RU.md](README_RU.md).

[batpak]: https://github.com/slnknrr-dev/batpak-cli-in-batchfile-for-pm_batget
[jslib]: https://github.com/slnknrr-dev/jslib-lib-in-jscript-for-pm_batget
