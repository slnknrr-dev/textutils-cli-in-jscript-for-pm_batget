# textutils

cat, grep, sed, cut, tr, sort, uniq, wc, head, tail и tee для Windows, с опциями и сообщениями GNU, на JScript.

| field | value |
|---|---|
| kind | cli |
| version | 0.3.0 |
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

Всё работает на Windows Script Host, который есть в любой Windows: ни PowerShell, ни .NET не нужны. Все одиннадцать команд — в `src/textutils.js`, на [jslib][]. batget ставит исходники вместе с jslib; CI ещё упаковывает каждую команду [batpak][] в один `.bat` для работы без banix; паки делят общий кэш в `%LOCALAPPDATA%\batpak\textutils\<версия>`.

Пакет [banix](https://github.com/slnknrr-dev/banix-system-in-batchfile-for-sysadmin) — Unix-подобного окружения для Windows на batch.

## Команды

| команда | опции |
|---|---|
| `cat` | `-A -b -e -E -n -s -t -T -v` |
| `grep` | `-E -F -G -e -f -i -v -w -x -c -l -L -n -h -H -o -q -s -m -A -B -C -r`, `--include`, `--exclude`, `--exclude-dir`; коды выхода 0, 1, 2 |
| `sed` | `-n -e -f -E -r -s -i[СУФФИКС]`; команды `s y d D p P n N g G h H x z a i c = l q Q r w b t T : { } !`; адреса `N`, `$`, `/re/`, `\cREc`, `first~step`, `a,b`, `a,+N`, `a,~N`, `0,/re/`; флаги `s`: `g p N I w`, `\U \L \u \l \E` в замене |
| `cut` | `-b -c -f -d -s`, `--complement`, `--output-delimiter` |
| `tr` | `-c -d -s -t`; диапазоны, `\NNN`, `[:class:]`, `[c*n]` |
| `sort` | `-b -d -f -g -h -M -n -r -V -k -t -o -s -u -c` |
| `uniq` | `-c -d -D -u -i -f -s -w` |
| `wc` | `-l -w -c -m -L` |
| `head`, `tail` | `-n [+-]ЧИСЛО`, `-c [+-]ЧИСЛО`, `-ЧИСЛО`, `-q -v` |
| `tee` | `-a` |

У каждой команды есть `--help` и `--version`.

## Текст

- Текст — это байты, как при `LC_ALL=C`: файлы сохраняют кодировку и концы строк, и UTF-8, и ANSI, а `-i` сравнивает без регистра только латиницу ASCII. `wc -m` считает символы UTF-8, если текст в UTF-8.
- Шаблоны, замены и наборы из командной строки превращаются в байты UTF-8; для файлов в другой кодировке задайте `BANIX_CHARSET` (например, `windows-1251`).
- Кавычки доходят до команды как набраны: `grep "\"id\": 7" data.json`.
- Строка без конца строки остаётся без него; новые строки получают тот конец, что во входе.

## Ограничения

- Вывод пишется, когда команда закончила, а не построчно; `tail -f` нет.
- `sort` сравнивает байты, а не правила языка. Если `.babin` стоит первой в `PATH`, `sort` заслоняет `sort` из Windows.
- Каждый запуск стартует Windows Script Host и занимает около полусекунды.

## Установка

```bat
batget install textutils
```

Без banix скачайте `.bat` из [последнего релиза](https://github.com/slnknrr-dev/textutils-cli-in-jscript-for-pm_batget/releases/latest) и положите в `PATH`.

## Состояние

Работает. Тест из `test/` гоняется в CI на исходниках и на паках.

## Лицензия

MIT, см. [LICENSE.md](LICENSE.md). English: [README.md](README.md).

[batpak]: https://github.com/slnknrr-dev/batpak-cli-in-batchfile-for-pm_batget
[jslib]: https://github.com/slnknrr-dev/jslib-lib-in-jscript-for-pm_batget
