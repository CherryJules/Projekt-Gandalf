@echo off
rem Sucht Druckmodelle auf Thingiverse (vom eigenen PC aus) und stellt das Ergebnis in die Druckwerk-App.
rem Thingiverse sperrt Anfragen von GitHub-Servern, deshalb laeuft dieser Teil hier lokal.
chcp 65001 >nul
cd /d "%~dp0.."
echo.
echo === Druckwerk: Druckmodelle mit Verkaufslizenz suchen ===
echo.
set "BEGRIFFE="
set /p BEGRIFFE=Suchbegriffe, mit Komma getrennt (englisch findet mehr, z. B. keychain, name sign):
if "%BEGRIFFE%"=="" (
  echo Keine Suchbegriffe eingegeben.
  goto ende
)
set "ANZAHL="
set /p ANZAHL=Wie viele Modelle pro Begriff? [Enter = 40]:
if "%ANZAHL%"=="" set "ANZAHL=40"

echo.
echo Hole den neuesten Stand von GitHub ...
git pull --rebase -q
if errorlevel 1 (
  echo Konnte den Stand von GitHub nicht holen. Bitte Internetverbindung pruefen.
  goto ende
)

py marktforschung\marktforschung.py modelle "%BEGRIFFE%" --anzahl %ANZAHL% --json data
if errorlevel 1 goto ende

git add data\modelle.json
git commit -q -m "Druckmodelle aktualisiert"
git push -q
if errorlevel 1 (
  echo Hochladen zu GitHub hat nicht geklappt.
  goto ende
)
echo.
echo Fertig! In 1-2 Minuten stehen die Modelle in der App unter "Markt".
echo Die ausfuehrliche Excel-Datei liegt in marktforschung\ergebnisse\
:ende
echo.
pause
