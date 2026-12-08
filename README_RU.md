# textutils

cat, grep, sed, cut, tr, sort, uniq, wc, head, tail и tee для Windows, с опциями и сообщениями GNU, на JScript.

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

![textutils в cmd.exe: журнал веб-сервера посчитан cut, sort и uniq, неудачные запросы найдены grep, настройка изменена sed](demo/textutils.svg)

<sub>Настоящий вывод. CI ставит релиз через batget, выполняет [demo/textutils.txt](demo/textutils.txt) и рисует то, что напечатала консоль; строка, которая не сработала, останавливает сборку.</sub>

Всё работает на Windows Script Host, который есть в любой Windows: ни PowerShell, ни .NET, ни установщик не нужны. Все одиннадцать команд — в `src/textutils.js`, на [jslib][]. batget ставит исходники вместе с jslib; CI ещё упаковывает каждую команду [batpak][] в один `.bat` для работы без banix; паки делят общий кэш в `%LOCALAPPDATA%\batpak\textutils\<версия>`.

Пакет [banix](https://github.com/slnknrr-dev/banix-system-in-batchfile-for-sysadmin) — Unix-подобного окружения для Windows на batch.

## Кому это нужно

- **Администраторам, которые думают в Linux.** Конвейеры, которые вы набираете на сервере, так же работают на Windows: те же опции, те же сообщения, те же коды выхода.
- **На закрытых машинах.** Нет прав администратора, нет WSL, PowerShell ограничен политикой — а Windows Script Host есть, и больше textutils ничего не нужно.
- **На старых и урезанных Windows.** Server Core и старые выпуски, где Git for Windows или MSYS2 не поставить.
- **Для скриптов, которые носят с собой.** Каждая команда есть и одним `.bat`: положите рядом со скриптом, и она работает.

## Рецепты

Посчитать запросы в журнале веб-сервера по кодам ответа:

```bat
cut -d " " -f 9 access.log | sort | uniq -c | sort -rn
```

Найти все неудачные запросы с номерами строк:

```bat
grep -nE " [45][0-9]{2} [0-9]+$" access.log
```

Поменять настройку на месте и сохранить копию; для нескольких файлов шаблон раскрывает `for` (`%%f` в batch-файле):

```bat
sed -i.bak "s/^debug = true/debug = false/" app.ini
for %f in (*.ini) do sed -i.bak "s/^debug = true/debug = false/" "%f"
```

Поиск по дереву исходников:

```bat
grep -rn --include=*.cmd "goto :eof" .
```

Столбец CSV-файла с подсчётом:

```bat
cut -d , -f 3 users.csv | tail -n +2 | sort | uniq -c
```

Отфильтровать вывод команд Windows:

```bat
ipconfig | grep -i "IPv4" | cut -d : -f 2
tasklist /fo csv /nh | cut -d , -f 1 | sort | uniq -c | sort -rn | head -n 5
netstat -an | grep LISTENING
```

В batch-файле начинайте каждую команду с `call` (`call grep ...`): команды — это `.bat`-файлы, и без `call` скрипт из них не вернётся. Внутри конвейера `call` не нужен.

## Почему не что-то другое

| | textutils | `findstr`, `sort`, `more` | PowerShell | Git Bash, MSYS2, Cygwin | WSL |
|---|---|---|---|---|---|
| опции и сообщения GNU | да | нет | нет | да | да |
| нужна установка | нет | нет | нет | да | да, и права администратора |
| работает там, где разрешён только `cmd.exe` | да | да | нет | нет | нет |
| одна команда — один файл | да | да | нет | нет | нет |
| скорость на больших файлах | медленно | быстро | средне | быстро | быстро |

Если на машине уже есть Git Bash или WSL — берите их. textutils для машин, где их нет и не будет.

## Команды

| команда | опции | справка |
|---|---|---|
| `cat` | `-A -b -e -E -n -s -t -T -v` | [man][cat] |
| `grep` | `-E -F -G -e -f -i -v -w -x -c -l -L -n -h -H -o -q -s -m -A -B -C -r`, `--include`, `--exclude`, `--exclude-dir`; коды выхода 0, 1, 2 | [man][grep] |
| `sed` | `-n -e -f -E -r -s -i[СУФФИКС]`; команды `s y d D p P n N g G h H x z a i c = l q Q r w b t T : { } !`; адреса `N`, `$`, `/re/`, `\cREc`, `first~step`, `a,b`, `a,+N`, `a,~N`, `0,/re/`; флаги `s`: `g p N I w`, `\U \L \u \l \E` в замене | [man][sed] |
| `cut` | `-b -c -f -d -s`, `--complement`, `--output-delimiter` | [man][cut] |
| `tr` | `-c -d -s -t`; диапазоны, `\NNN`, `[:class:]`, `[c*n]` | [man][tr] |
| `sort` | `-b -d -f -g -h -M -n -r -V -k -t -o -s -u -c` | [man][sort] |
| `uniq` | `-c -d -D -u -i -f -s -w` | [man][uniq] |
| `wc` | `-l -w -c -m -L` | [man][wc] |
| `head`, `tail` | `-n [+-]ЧИСЛО`, `-c [+-]ЧИСЛО`, `-ЧИСЛО`, `-q -v` | [man][head], [man][tail] |
| `tee` | `-a` | [man][tee] |

У каждой команды есть `--help` и `--version`. Справка — страницы man на [OpenNet](https://www.opennet.ru/man.shtml); полные руководства GNU: [grep](https://www.gnu.org/software/grep/manual/grep.html), [sed](https://www.gnu.org/software/sed/manual/sed.html), [coreutils](https://www.gnu.org/software/coreutils/manual/coreutils.html). Чего в textutils нет, перечислено выше и в «Ограничениях».

## Текст

- Текст — это байты, как при `LC_ALL=C`: файлы сохраняют кодировку и концы строк, и UTF-8, и ANSI, а `-i` сравнивает без регистра только латиницу ASCII. `wc -m` считает символы UTF-8, если текст в UTF-8.
- Шаблоны, замены и наборы из командной строки превращаются в байты UTF-8; для файлов в другой кодировке задайте `BANIX_CHARSET` (например, `windows-1251`).
- Кавычки доходят до команды как набраны: `grep "\"id\": 7" data.json`.
- Строка без конца строки остаётся без него; новые строки получают тот конец, что во входе.

## Ограничения

- Вывод пишется, когда команда закончила, а не построчно; `tail -f` нет.
- Имена файлов берутся как написаны: `*.ini` не раскрывается. Используйте `for` или `grep -r --include=*.ini`.
- `sort` сравнивает байты, а не правила языка. Если `.babin` стоит первой в `PATH`, `sort` заслоняет `sort` из Windows.
- Каждый запуск стартует Windows Script Host и занимает около полусекунды.

## Установка

```bat
batget install textutils
```

Без banix скачайте `.bat` из [последнего релиза](https://github.com/slnknrr-dev/textutils-cli-in-jscript-for-pm_batget/releases/latest) и положите в `PATH`.

## Состояние

Работает. Тест из `test/` гоняется в CI на исходниках и на паках; демо — на релизе.

## Лицензия

MIT, см. [LICENSE.md](LICENSE.md). English: [README.md](README.md).

[batpak]: https://github.com/slnknrr-dev/batpak-cli-in-batchfile-for-pm_batget
[jslib]: https://github.com/slnknrr-dev/jslib-lib-in-jscript-for-pm_batget
[grep]: https://www.opennet.ru/man.shtml?topic=grep&category=1
[sed]: https://www.opennet.ru/man.shtml?topic=sed&category=1
[cat]: https://www.opennet.ru/man.shtml?topic=cat&category=1
[cut]: https://www.opennet.ru/man.shtml?topic=cut&category=1
[tr]: https://www.opennet.ru/man.shtml?topic=tr&category=1
[sort]: https://www.opennet.ru/man.shtml?topic=sort&category=1
[uniq]: https://www.opennet.ru/man.shtml?topic=uniq&category=1
[wc]: https://www.opennet.ru/man.shtml?topic=wc&category=1
[head]: https://www.opennet.ru/man.shtml?topic=head&category=1
[tail]: https://www.opennet.ru/man.shtml?topic=tail&category=1
[tee]: https://www.opennet.ru/man.shtml?topic=tee&category=1
