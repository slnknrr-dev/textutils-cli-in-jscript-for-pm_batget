@echo off
rem textutils on small files: words.txt (CRLF), nums.txt (CRLF), utf8.txt (UTF-8, LF).
rem TU is the folder with the commands and X their extension: src and .cmd, or the packs and .bat.
setlocal
set "T=%TEMP%\textutils-test.%RANDOM%"
echo == cat
call "%TU%\cat%X%" -n nums.txt
call "%TU%\cat%X%" -A nums.txt
call "%TU%\cat%X%" words.txt - nums.txt < utf8.txt
echo == grep
call "%TU%\grep%X%" -n alpha words.txt
echo rc %errorlevel%
call "%TU%\grep%X%" -ic "^b" words.txt
call "%TU%\grep%X%" -i "BETA" words.txt
call "%TU%\grep%X%" -i "^[a-c]ETA" words.txt
call "%TU%\sed%X%" "s/ALPHA/x/Ig" words.txt
call "%TU%\grep%X%" -E "o(ne|ur)$" words.txt
call "%TU%\grep%X%" -v -e alpha -e Beta words.txt
call "%TU%\grep%X%" -o "[[:alpha:]]*a\>" words.txt
call "%TU%\grep%X%" -w -c "one" words.txt
call "%TU%\grep%X%" -x "gamma three" words.txt
call "%TU%\grep%X%" -F "a.b" words.txt
echo rc %errorlevel%
call "%TU%\grep%X%" -l alpha words.txt nums.txt
call "%TU%\grep%X%" -H -A 1 Beta words.txt
call "%TU%\grep%X%" -q alpha words.txt
echo rc %errorlevel%
call "%TU%\grep%X%" x nosuch.txt
echo rc %errorlevel%
call "%TU%\grep%X%" "\"q\"" words.txt
echo rc %errorlevel%
call "%TU%\grep%X%" --bogus 2>&1
echo rc %errorlevel%
echo == sed
call "%TU%\sed%X%" -n "s/\(a[a-z]*\) \(.*\)/\2=\1/p" words.txt
call "%TU%\sed%X%" "2d;$a\end" words.txt
call "%TU%\sed%X%" -E "s/([a-z]+) ([a-z]+)/\U\2\E \1/" words.txt
call "%TU%\sed%X%" -n "/Beta/,/gamma/{=;p}" words.txt
call "%TU%\sed%X%" "1!G;h;$!d" words.txt
call "%TU%\sed%X%" "y/abc/xyz/" words.txt
call "%TU%\sed%X%" "s/x" words.txt 2>&1
echo rc %errorlevel%
copy /y words.txt "%T%.sed" >NUL
call "%TU%\sed%X%" -i.bak "s/alpha/ALPHA/g" "%T%.sed"
type "%T%.sed"
fc /b words.txt "%T%.sed.bak" >NUL && echo ok backup
echo == cut
call "%TU%\cut%X%" -d " " -f 2 words.txt
call "%TU%\cut%X%" -c 1-3,5 words.txt
call "%TU%\cut%X%" -d " " -f 1 --complement words.txt
echo == tr
type words.txt | "%TU%\tr%X%" a-z A-Z
type words.txt | "%TU%\tr%X%" -d aeiou
type words.txt | "%TU%\tr%X%" -s "a-z" | "%TU%\tr%X%" -c "[:alpha:]\n\r" "_"
echo == sort uniq
call "%TU%\sort%X%" -k2 words.txt
call "%TU%\sort%X%" -r words.txt
call "%TU%\sort%X%" -n -k2 nums.txt
call "%TU%\sort%X%" -u nums.txt
call "%TU%\sort%X%" nums.txt | "%TU%\uniq%X%" -c
call "%TU%\sort%X%" nums.txt | "%TU%\uniq%X%" -d
echo == wc head tail tee
call "%TU%\wc%X%" words.txt
type words.txt | "%TU%\wc%X%" -l
call "%TU%\wc%X%" -l -m utf8.txt
call "%TU%\head%X%" -n 2 words.txt
call "%TU%\head%X%" -n -3 words.txt
call "%TU%\tail%X%" -1 words.txt
call "%TU%\tail%X%" -n +3 words.txt
call "%TU%\head%X%" -c 6 utf8.txt
echo.
type words.txt | "%TU%\tee%X%" "%T%.tee" | "%TU%\wc%X%" -c
fc /b words.txt "%T%.tee" >NUL && echo ok tee
echo == bytes
call "%TU%\sed%X%" "s/world/World/" utf8.txt >"%T%.u8"
call "%TU%\sed%X%" "s/World/world/" "%T%.u8" >"%T%.u8b"
fc /b utf8.txt "%T%.u8b" >NUL && echo ok utf-8 bytes kept
call "%TU%\grep%X%" -c "" utf8.txt
del "%T%.*" >NUL 2>&1
